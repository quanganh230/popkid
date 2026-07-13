import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { get, run, all } from '../db/init.js';
import { JWT_SECRET } from '../middleware/auth.js';

export async function register(req, res) {
  try {
    const { email, password, full_name, role, student_staff_id, class_name, major, enrollment_date } = req.body;
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const existing = get('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'Email already in use' });
    }
    const hash = bcrypt.hashSync(password, 10);
    run(
      'INSERT INTO users (full_name, email, password_hash, role, student_staff_id, class_name, major, enrollment_date, status) VALUES (?,?,?,?,?,?,?,?,?)',
      [full_name, email, hash, role || 'student', student_staff_id, class_name, major, enrollment_date, 'approved']
    );
    const user = get('SELECT id, full_name, email, role, student_staff_id, class_name, major, enrollment_date, status, created_at FROM users WHERE email = ?', [email]);
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user, token });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password_hash, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function me(req, res) {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const user = get('SELECT id, full_name, email, role, student_staff_id, class_name, major, enrollment_date, total_points, status, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Me error:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function getUsers(req, res) {
  try {
    const users = all('SELECT id, full_name, email, role, student_staff_id, class_name, major, enrollment_date, total_points, status, created_at FROM users ORDER BY id');
    res.json(users);
  } catch (err) {
    console.error('GetUsers error:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { full_name, role, student_staff_id, class_name, major, enrollment_date, total_points, status } = req.body;
    run('UPDATE users SET full_name=?, role=?, student_staff_id=?, class_name=?, major=?, enrollment_date=?, total_points=?, status=? WHERE id=?',
      [full_name, role, student_staff_id, class_name, major, enrollment_date, total_points, status, id]);
    res.json({ success: true });
  } catch (err) {
    console.error('UpdateUser error:', err);
    res.status(500).json({ error: err.message });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    if (Number(id) === req.user?.id) return res.status(400).json({ error: 'Cannot delete your own account' });
    run('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error('DeleteUser error:', err);
    res.status(500).json({ error: err.message });
  }
}
