import { Router } from 'express';
import { list, getOne, create, update, remove, respond, getResponses, stats } from '../controllers/surveyController.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', list);
router.get('/stats', authRequired, adminOnly, stats);
router.get('/:id', getOne);
router.get('/:id/responses', authRequired, adminOnly, getResponses);
router.post('/', authRequired, create);
router.put('/:id', authRequired, adminOnly, update);
router.delete('/:id', authRequired, adminOnly, remove);
router.post('/:id/respond', authRequired, respond);

export default router;
