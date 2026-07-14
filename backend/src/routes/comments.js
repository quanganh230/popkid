import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { list, create, remove } from '../controllers/commentController.js';

const router = Router();

router.get('/', list);
router.post('/', authRequired, create);
router.delete('/:id', authRequired, remove);

export default router;
