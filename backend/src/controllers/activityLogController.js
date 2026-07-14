import { get, run, all } from '../db/init.js';

// POST /api/activity-logs  — auto-logged by middleware or manual
export function create(req, res) {
  try {
    const { action, entity_type, entity_id, metadata } = req.body;
    run(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata, ip_address, user_agent) VALUES (?,?,?,?,?,?,?)',
      [
        req.user?.id || null,
        action,
        entity_type || null,
        entity_id || null,
        typeof metadata === 'object' ? JSON.stringify(metadata) : metadata,
        req.ip || null,
        req.get('User-Agent') || null,
      ]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/activity-logs  (admin only)
export function list(req, res) {
  try {
    const { action, entity_type, user_id, limit = 50, offset = 0 } = req.query;
    let sql = `
      SELECT al.*, u.full_name as user_name, u.email as user_email
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (action) { sql += ' AND al.action = ?'; params.push(action); }
    if (entity_type) { sql += ' AND al.entity_type = ?'; params.push(entity_type); }
    if (user_id) { sql += ' AND al.user_id = ?'; params.push(Number(user_id)); }
    sql += ' ORDER BY al.created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    const logs = all(sql, params);

    // Parse metadata JSON
    const parsed = logs.map(l => ({ ...l, metadata: l.metadata ? JSON.parse(l.metadata) : null }));
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// GET /api/activity-logs/summary  (admin stats)
export function summary(req, res) {
  try {
    const total = get('SELECT COUNT(*) as count FROM activity_logs');
    const today = get(`SELECT COUNT(*) as count FROM activity_logs WHERE date(created_at) = date('now')`);
    const byAction = all(`
      SELECT action, COUNT(*) as count FROM activity_logs
      GROUP BY action ORDER BY count DESC LIMIT 10
    `);
    const byEntity = all(`
      SELECT entity_type, COUNT(*) as count FROM activity_logs
      WHERE entity_type IS NOT NULL
      GROUP BY entity_type ORDER BY count DESC
    `);
    const recent = all(`
      SELECT al.*, u.full_name as user_name
      FROM activity_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC LIMIT 10
    `);
    res.json({ total: total?.count ?? 0, today: today?.count ?? 0, byAction, byEntity, recent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
