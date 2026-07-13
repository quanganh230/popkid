import { Router } from 'express';
import {
  list, getOne, create, update, remove,
  participate, myParticipations,
  getWinners, setWinner
} from '../controllers/contestController.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/', list);
router.get('/my', authRequired, myParticipations);
router.get('/:id', getOne);
router.get('/:id/winners', getWinners);
router.post('/', authRequired, create);
router.post('/:id/participate', authRequired, participate);
router.put('/:id', authRequired, adminOnly, update);
router.put('/:id/winner', authRequired, adminOnly, setWinner);
router.delete('/:id', authRequired, adminOnly, remove);

export default router;
