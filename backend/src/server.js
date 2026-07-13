import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './db/init.js';
import { authRequired, adminOnly } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import surveyRoutes from './routes/surveys.js';
import contestRoutes from './routes/contests.js';
import faqRoutes from './routes/faqs.js';
import notificationRoutes from './routes/notifications.js';
import achievementRoutes from './routes/achievements.js';
import commentRoutes from './routes/comments.js';
import activityLogRoutes from './routes/activityLogs.js';
import { get, run } from './db/init.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// Activity logging middleware
function logActivity(action, entityType, getEntityId) {
  return (req, res, next) => {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        const entityId = getEntityId ? getEntityId(req) : null;
        const meta = JSON.stringify({
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
        });
        try {
          run(
            `INSERT INTO activity_logs (user_id, action, entity_type, entity_id, metadata, ip_address, user_agent) VALUES (?,?,?,?,?,?,?)`,
            [
              req.user?.id || null,
              action,
              entityType,
              entityId || null,
              meta,
              req.ip || null,
              req.get('User-Agent') || null,
            ]
          );
        } catch {}
      }
    });
    next();
  };
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/surveys', surveyRoutes);
app.use('/api/contests', contestRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/activity-logs', activityLogRoutes);

// ── Survey auto-responses: trigger achievement check ───────────
function triggerAchievementCheck(userId, action) {
  setImmediate(async () => {
    try {
      const { checkAndAward } = await import('./controllers/achievementController.js');
      const req = { user: { id: userId }, body: { action } };
      const res = { json: () => {} };
      checkAndAward(req, res, () => {});
    } catch {}
  });
}

// Patch survey respond to also check achievements
const originalSurveyRespond = async (req, res, next) => {
  next();
};

// ── Public: notifications unread count ──────────────────────────
app.get('/api/notifications/unread-count', authRequired, async (req, res) => {
  try {
    const row = get(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0',
      [req.user.id]
    );
    res.json({ count: row?.count ?? 0 });
  } catch { res.json({ count: 0 }); }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`✓ Backend running on http://localhost:${PORT}`);
      console.log(`✓ Default Admin: admin@survey.edu.vn / admin123`);
    });
  })
  .catch(console.error);
