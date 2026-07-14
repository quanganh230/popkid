import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import {
  list, myAchievements, checkAndAward,
} from '../controllers/achievementController.js';

const router = Router();

router.get('/', authRequired, list);
router.get('/my', authRequired, myAchievements);
router.post('/check', authRequired, checkAndAward);

export default router;
