import { Router } from 'express';
import {
  createRegistrationToken,
  createUser,
  deleteUser,
  listUsers,
  registerWithToken,
  validateRegistrationToken,
} from '../controllers/userController.js';

const router = Router();

router.post('/registration-tokens', createRegistrationToken);
router.get('/registration-tokens/:token', validateRegistrationToken);
router.post('/register', registerWithToken);

router.get('/', listUsers);
router.post('/', createUser);
router.delete('/:id', deleteUser);

export default router;
