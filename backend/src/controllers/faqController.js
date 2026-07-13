import { get, run, all, runAndGetId } from '../db/init.js';

// GET /api/faqs
export function list(req, res) {
  try {
    const faqs = all('SELECT * FROM faqs ORDER BY order_num ASC');
    res.json(faqs);
  } catch (err) {
    console.error('List FAQs error:', err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/faqs (admin)
export function create(req, res) {
  try {
    const { question, answer, category, order_num } = req.body;
    const id = runAndGetId(
      'INSERT INTO faqs (question, answer, category, order_num) VALUES (?,?,?,?)',
      [question, answer, category, order_num || 0]
    );
    res.json({ id });
  } catch (err) {
    console.error('Create FAQ error:', err);
    res.status(500).json({ error: err.message });
  }
}

// PUT /api/faqs/:id (admin)
export function update(req, res) {
  try {
    const { question, answer, category, order_num } = req.body;
    run('UPDATE faqs SET question=?, answer=?, category=?, order_num=? WHERE id=?',
      [question, answer, category, order_num, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error('Update FAQ error:', err);
    res.status(500).json({ error: err.message });
  }
}

// DELETE /api/faqs/:id (admin)
export function remove(req, res) {
  try {
    run('DELETE FROM faqs WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Delete FAQ error:', err);
    res.status(500).json({ error: err.message });
  }
}
