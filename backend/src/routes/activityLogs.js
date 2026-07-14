import { Router } from 'express';
import { authRequired, adminOnly } from '../middleware/auth.js';
import {
  create, list, summary,
} from '../controllers/activityLogController.js';

const router = Router();

router.post('/', authRequired, create);
router.get('/', authRequired, adminOnly, list);
router.get('/summary', authRequired, adminOnly, summary);

export default router;
