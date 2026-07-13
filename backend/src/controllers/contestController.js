import { get, run, all, runAndGetId } from '../db/init.js';

// GET /api/contests
export function list(req, res) {
  try {
    const contests = all(`
      SELECT c.*,
        u.full_name as creator_name,
        (SELECT COUNT(*) FROM contest_participations WHERE contest_id = c.id) as participant_count,
        w.full_name as winner_name
      FROM contests c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN users w ON c.winner_id = w.id
      ORDER BY c.created_at DESC
    `);
    res.json(contests);
  } catch (err) {
    console.error('List contests error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/contests/:id
export function getOne(req, res) {
  try {
    const contest = get(`
      SELECT c.*, u.full_name as creator_name
      FROM contests c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ?
    `, [req.params.id]);
    if (!contest) return res.status(404).json({ error: 'Contest not found' });

    const participants = all(`
      SELECT cp.*, u.full_name as user_name
      FROM contest_participations cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.contest_id = ?
      ORDER BY cp.submitted_at DESC
    `, [req.params.id]);
    contest.participants = participants;
    res.json(contest);
  } catch (err) {
    console.error('GetOne contest error:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/contests
export function create(req, res) {
  try {
    const { title, description, start_date, end_date, prize, status } = req.body;
    if (!title) return res.status(400).json({ error: 'Contest title is required' });
    const id = runAndGetId(
      'INSERT INTO contests (title, description, start_date, end_date, prize, status, created_by) VALUES (?,?,?,?,?,?,?)',
      [title, description, start_date, end_date, prize, status || 'upcoming', req.user.id]
    );
    res.json({ id });
  } catch (err) {
    console.error('Create contest error:', err);
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/contests/:id
export function update(req, res) {
  try {
    const { title, description, start_date, end_date, prize, status } = req.body;
    run('UPDATE contests SET title=?, description=?, start_date=?, end_date=?, prize=?, status=? WHERE id=?',
      [title, description, start_date, end_date, prize, status, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Update contest error:', err);
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/contests/:id
export function remove(req, res) {
  try {
    run('DELETE FROM contest_participations WHERE contest_id = ?', [req.params.id]);
    run('DELETE FROM contests WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete contest error:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/contests/:id/participate
export function participate(req, res) {
  try {
    const { submission_text } = req.body;
    if (!submission_text) return res.status(400).json({ error: 'Submission content is required' });
    const contest = get('SELECT * FROM contests WHERE id = ?', [req.params.id]);
    if (!contest) return res.status(404).json({ error: 'Contest not found' });
    if (contest.status === 'ended') return res.status(400).json({ error: 'This contest has ended' });
    const existing = get('SELECT id FROM contest_participations WHERE contest_id=? AND user_id=?',
      [req.params.id, req.user.id]);
    if (existing) return res.status(400).json({ error: 'You have already joined this contest' });
    const id = runAndGetId(
      'INSERT INTO contest_participations (contest_id, user_id, submission_text) VALUES (?,?,?)',
      [req.params.id, req.user.id, submission_text]
    );
    res.json({ success: true, id });
  } catch (err) {
    console.error('Participate contest error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/contests/my
export function myParticipations(req, res) {
  try {
    const participations = all(`
      SELECT cp.*, c.title as contest_title, c.status as contest_status,
        w.full_name as winner_name, c.winner_id
      FROM contest_participations cp
      JOIN contests c ON cp.contest_id = c.id
      LEFT JOIN users w ON c.winner_id = w.id
      WHERE cp.user_id = ?
      ORDER BY cp.submitted_at DESC
    `, [req.user.id]);
    res.json(participations);
  } catch (err) {
    console.error('My participations error:', err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/contests/:id/winners
export function getWinners(req, res) {
  try {
    const contest = get('SELECT winner_id, winner_announcement, prize FROM contests WHERE id = ?', [req.params.id]);
    if (!contest) return res.status(404).json({ error: 'Contest not found' });
    const winners = [];
    if (contest.winner_id) {
      const winner = get('SELECT id, full_name, email FROM users WHERE id = ?', [contest.winner_id]);
      if (winner) winners.push(winner);
    }
    res.json({ winner_id: contest.winner_id, winner_name: winners[0]?.full_name, winner_announcement: contest.winner_announcement, prize: contest.prize, winners });
  } catch (err) {
    console.error('Get winners error:', err);
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/contests/:id/winner  (admin picks winner)
export function setWinner(req, res) {
  try {
    const { winner_id, winner_announcement } = req.body;
    const contest = get('SELECT * FROM contests WHERE id = ?', [req.params.id]);
    if (!contest) return res.status(404).json({ error: 'Contest not found' });
    if (winner_id) {
      const participant = get('SELECT id FROM contest_participations WHERE contest_id=? AND user_id=?',
        [req.params.id, winner_id]);
      if (!participant) return res.status(400).json({ error: 'This user has not participated in this contest' });
    }
    run('UPDATE contests SET winner_id=?, winner_announcement=? WHERE id=?',
      [winner_id || null, winner_announcement || null, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Set winner error:', err);
    res.status(500).json({ error: err.message });
  }
}
