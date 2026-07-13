import { Router } from 'express';
import { list, create, update, remove } from '../controllers/faqController.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', list);
router.post('/', authRequired, adminOnly, create);
router.put('/:id', authRequired, adminOnly, update);
router.delete('/:id', authRequired, adminOnly, remove);

export default router;
