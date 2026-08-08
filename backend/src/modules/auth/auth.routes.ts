import { Router } from 'express';
import { loginController, meController } from './auth.controller';
import { loginSchema } from './auth.schema';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import { authenticateMiddleware } from '../../middlewares/authenticate.middleware';

const router = Router();

router.post('/login', validateMiddleware(loginSchema), loginController);
router.get('/me', authenticateMiddleware, meController);

export default router;
