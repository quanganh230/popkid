import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import {
  list, unreadCount, markRead, markAllRead, remove,
} from '../controllers/notificationController.js';

const router = Router();

router.use(authRequired);

router.get('/', list);
router.get('/unread-count', unreadCount);
router.put('/read-all', markAllRead);
router.put('/:id/read', markRead);
router.delete('/:id', remove);

export default router;
