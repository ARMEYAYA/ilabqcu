import { Router } from 'express';
import { login, profLogin, signup } from '../controllers/authController.js';

const router = Router();

router.post('/login', login);
router.post('/prof-login', profLogin);
router.post('/signup', signup);

export default router;
