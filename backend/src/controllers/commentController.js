import { get, run, all, runAndGetId } from '../db/init.js';

// GET /api/comments?survey_id=1
export function list(req, res) {
  try {
    const { survey_id } = req.query;
    const comments = all(`
      SELECT c.*, u.full_name as user_name
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.survey_id = ?
      ORDER BY c.created_at ASC
    `, [survey_id]);

    // Build thread structure
    const roots = comments.filter(c => !c.parent_id);
    const children = comments.filter(c => c.parent_id);
    const threaded = roots.map(root => ({
      ...root,
      replies: children.filter(c => c.parent_id === root.id),
    }));

    res.json(threaded);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// POST /api/comments
export function create(req, res) {
  try {
    const { survey_id, content, parent_id } = req.body;
    if (!content?.trim()) return res.status(400).json({ error: 'Comment cannot be empty' });
    const id = runAndGetId(
      'INSERT INTO comments (survey_id, user_id, parent_id, content) VALUES (?,?,?,?)',
      [survey_id, req.user.id, parent_id || null, content.trim()]
    );
    const comment = get(`
      SELECT c.*, u.full_name as user_name
      FROM comments c JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [id]);
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/comments/:id
export function remove(req, res) {
  try {
    const comment = get('SELECT user_id FROM comments WHERE id = ?', [req.params.id]);
    if (!comment) return res.status(404).json({ error: 'Not found' });
    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    run('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
