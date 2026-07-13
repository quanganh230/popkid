import { Router } from 'express';
import { register, login, me, getUsers, updateUser, deleteUser } from '../controllers/authController.js';
import { authRequired, adminOnly } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authRequired, me);
router.get('/users', authRequired, adminOnly, getUsers);
router.put('/users/:id', authRequired, adminOnly, updateUser);
router.delete('/users/:id', authRequired, adminOnly, deleteUser);

export default router;
