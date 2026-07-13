import { get, run, all, runAndGetId } from '../db/init.js';

async function triggerAchievementCheck(userId, action) {
  try {
    const { checkAndAward } = await import('./achievementController.js');
    checkAndAward({ user: { id: userId }, body: { action } }, { json: () => {} }, () => {});
  } catch (e) { /* silent */ }
}

// GET /api/surveys
export function list(req, res) {
  try {
    const surveys = all(`
      SELECT s.*, u.full_name as creator_name,
        (SELECT COUNT(*) FROM questions WHERE survey_id = s.id) as question_count,
        (SELECT COUNT(*) FROM responses WHERE survey_id = s.id) as response_count
      FROM surveys s
      LEFT JOIN users u ON s.created_by = u.id
      ORDER BY s.created_at DESC
    `);
    res.json(surveys);
  } catch (err) {
    console.error('List surveys error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/surveys/:id
export function getOne(req, res) {
  try {
    const survey = get(`
      SELECT s.*, u.full_name as creator_name
      FROM surveys s LEFT JOIN users u ON s.created_by = u.id
      WHERE s.id = ?
    `, [req.params.id]);
    if (!survey) return res.status(404).json({ error: 'Survey not found' });
    const questions = all('SELECT * FROM questions WHERE survey_id = ? ORDER BY order_num', [req.params.id]);
    survey.questions = questions.map(q => ({ ...q, options: q.options ? JSON.parse(q.options) : [] }));
    res.json(survey);
  } catch (err) {
    console.error('GetOne survey error:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/surveys
export function create(req, res) {
  try {
    const { title, description, category, start_date, end_date, is_active, points, questions } = req.body;
    const id = runAndGetId(
      'INSERT INTO surveys (title, description, category, start_date, end_date, is_active, points, created_by) VALUES (?,?,?,?,?,?,?,?)',
      [title, description, category, start_date, end_date, is_active ? 1 : 0, points || 50, req.user.id]
    );
    if (questions && questions.length > 0) {
      questions.forEach((q, idx) => {
        run('INSERT INTO questions (survey_id, question_text, question_type, options, order_num) VALUES (?,?,?,?,?)',
          [id, q.question_text, q.question_type, JSON.stringify(q.options || []), idx]
        );
      });
    }
    res.json({ id });
  } catch (err) {
    console.error('Create survey error:', err);
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/surveys/:id
export function update(req, res) {
  try {
    const { title, description, category, start_date, end_date, is_active, points, questions } = req.body;
    run('UPDATE surveys SET title=?, description=?, category=?, start_date=?, end_date=?, is_active=?, points=? WHERE id=?',
      [title, description, category, start_date, end_date, is_active ? 1 : 0, points || 50, req.params.id]
    );
    if (questions) {
      run('DELETE FROM questions WHERE survey_id = ?', [req.params.id]);
      questions.forEach((q, idx) => {
        run('INSERT INTO questions (survey_id, question_text, question_type, options, order_num) VALUES (?,?,?,?,?)',
          [req.params.id, q.question_text, q.question_type, JSON.stringify(q.options || []), idx]
        );
      });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Update survey error:', err);
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/surveys/:id
export function remove(req, res) {
  try {
    run('DELETE FROM questions WHERE survey_id = ?', [req.params.id]);
    run('DELETE FROM surveys WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete survey error:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/surveys/:id/respond
export function respond(req, res) {
  try {
    const { answers } = req.body;
    const survey = get('SELECT id, points FROM surveys WHERE id = ?', [req.params.id]);
    if (!survey) return res.status(404).json({ error: 'Survey not found' });
    const existing = get('SELECT id FROM responses WHERE survey_id=? AND user_id=?', [req.params.id, req.user.id]);
    if (existing) return res.status(400).json({ error: 'You have already responded to this survey' });
    const responseId = runAndGetId('INSERT INTO responses (survey_id, user_id) VALUES (?,?)', [req.params.id, req.user.id]);
    if (answers && answers.length > 0) {
      for (const a of answers) {
        run('INSERT INTO answers (response_id, question_id, answer_text) VALUES (?,?,?)',
          [responseId, a.question_id, a.answer_text || '']);
      }
    }
    const points = survey.points || 50;
    run('UPDATE users SET total_points = total_points + ? WHERE id = ?', [points, req.user.id]);
    res.json({ success: true, responseId, pointsAwarded: points });

    // Award achievements
    triggerAchievementCheck(req.user.id, 'survey_response');
  } catch (err) {
    console.error('Respond survey error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/surveys/:id/responses (admin)
export function getResponses(req, res) {
  try {
    const responses = all(`
      SELECT r.*, u.full_name as user_name, u.email as user_email
      FROM responses r
      JOIN users u ON r.user_id = u.id
      WHERE r.survey_id = ?
      ORDER BY r.submitted_at DESC
    `, [req.params.id]);
    for (const r of responses) {
      r.answers = all('SELECT a.*, q.question_text, q.question_type FROM answers a JOIN questions q ON a.question_id = q.id WHERE a.response_id = ?', [r.id]);
    }
    res.json(responses);
  } catch (err) {
    console.error('Get responses error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/surveys/stats (admin)
export function stats(req, res) {
  try {
    const total = get('SELECT COUNT(*) as count FROM surveys');
    const totalResponses = get('SELECT COUNT(*) as count FROM responses');
    const totalUsers = get('SELECT COUNT(*) as count FROM users');
    const recentResponses = all(`
      SELECT r.submitted_at, s.title, u.full_name
      FROM responses r
      JOIN surveys s ON r.survey_id = s.id
      JOIN users u ON r.user_id = u.id
      ORDER BY r.submitted_at DESC LIMIT 10
    `);
    const byCategory = all(`
      SELECT category, COUNT(*) as count FROM surveys WHERE category IS NOT NULL GROUP BY category ORDER BY count DESC
    `);
    res.json({
      total: total?.count ?? 0,
      totalResponses: totalResponses?.count ?? 0,
      totalUsers: totalUsers?.count ?? 0,
      recentResponses,
      byCategory
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: err.message });
  }
}
