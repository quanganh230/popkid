import { get, run, all } from '../db/init.js';

// GET /api/notifications  — user's own notifications
export function list(req, res) {
  try {
    const notifs = all(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/notifications/unread-count
export function unreadCount(req, res) {
  try {
    const row = get(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
      [req.user.id]
    );
    res.json({ count: row?.count ?? 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/notifications/:id/read
export function markRead(req, res) {
  try {
    run(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/notifications/read-all
export function markAllRead(req, res) {
  try {
    run('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/notifications/:id
export function remove(req, res) {
  try {
    run('DELETE FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
