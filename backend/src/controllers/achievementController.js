import { get, run, all } from '../db/init.js';

// GET /api/achievements
export function list(req, res) {
  try {
    const achievements = all('SELECT * FROM achievements ORDER BY criteria_value ASC');
    res.json(achievements);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/achievements/my  — user's unlocked achievements
export function myAchievements(req, res) {
  try {
    const unlocked = all(`
      SELECT ua.*, a.name, a.description, a.icon, a.category, a.points_bonus
      FROM user_achievements ua
      JOIN achievements a ON ua.achievement_id = a.id
      WHERE ua.user_id = ?
      ORDER BY ua.unlocked_at DESC
    `, [req.user.id]);

    // Calculate progress for each achievement
    const user = get('SELECT total_points FROM users WHERE id = ?', [req.user.id]);
    const surveysDone = get('SELECT COUNT(*) as count FROM responses WHERE user_id = ?', [req.user.id]);
    const contestsJoined = get('SELECT COUNT(*) as count FROM contest_participations WHERE user_id = ?', [req.user.id]);
    const contestsWon = get(
      'SELECT COUNT(*) as count FROM contests WHERE winner_id = ?',
      [req.user.id]
    );

    const achievements = all('SELECT * FROM achievements ORDER BY criteria_value ASC');
    const unlockedIds = new Set(unlocked.map(u => u.achievement_id));

    const enriched = achievements.map(a => {
      const earned = unlocked.find(u => u.achievement_id === a.id);
      let progress = 0;
      let current = 0;

      switch (a.criteria_type) {
        case 'surveys_completed': current = surveysDone?.count ?? 0; break;
        case 'contests_joined':  current = contestsJoined?.count ?? 0; break;
        case 'contests_won':     current = contestsWon?.count ?? 0; break;
        case 'points_earned':     current = user?.total_points ?? 0; break;
        case 'responses_count':   current = surveysDone?.count ?? 0; break;
      }
      progress = Math.min(100, Math.round((current / a.criteria_value) * 100));

      return {
        ...a,
        unlocked: unlockedIds.has(a.id),
        unlocked_at: earned?.unlocked_at || null,
        current,
        progress,
      };
    });

    res.json({
      achievements: enriched,
      unlocked_count: unlocked.length,
      total_count: achievements.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/achievements/check  — check and award achievements after an action
export function checkAndAward(req, res) {
  try {
    const { action } = req.body; // 'survey_response' | 'contest_participate' | 'contest_win'
    const newAchievements = [];

    const achievements = all('SELECT * FROM achievements');

    for (const a of achievements) {
      const already = get(
        'SELECT id FROM user_achievements WHERE user_id = ? AND achievement_id = ?',
        [req.user.id, a.id]
      );
      if (already) continue;

      let qualify = false;

      switch (a.criteria_type) {
        case 'surveys_completed': {
          const row = get('SELECT COUNT(*) as count FROM responses WHERE user_id = ?', [req.user.id]);
          qualify = row?.count >= a.criteria_value;
          break;
        }
        case 'contests_joined': {
          const row = get('SELECT COUNT(*) as count FROM contest_participations WHERE user_id = ?', [req.user.id]);
          qualify = row?.count >= a.criteria_value;
          break;
        }
        case 'contests_won': {
          const row = get('SELECT COUNT(*) as count FROM contests WHERE winner_id = ?', [req.user.id]);
          qualify = row?.count >= a.criteria_value;
          break;
        }
        case 'points_earned': {
          const row = get('SELECT total_points FROM users WHERE id = ?', [req.user.id]);
          qualify = (row?.total_points ?? 0) >= a.criteria_value;
          break;
        }
      }

      if (qualify) {
        run(
          'INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)',
          [req.user.id, a.id]
        );
        if (a.points_bonus > 0) {
          run('UPDATE users SET total_points = total_points + ? WHERE id = ?', [a.points_bonus, req.user.id]);
        }
        // Create notification
        run(
          'INSERT INTO notifications (user_id, title, message, type, link) VALUES (?, ?, ?, ?, ?)',
          [
            req.user.id,
            'Thành tựu mới!',
            `Bạn đã mở khóa "${a.name}" — ${a.description}`,
            'achievement',
            '/achievements',
          ]
        );
        newAchievements.push(a);
      }
    }

    res.json({ awarded: newAchievements });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
