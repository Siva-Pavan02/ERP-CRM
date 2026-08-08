import { Request, Response, NextFunction } from 'express';
import { loginService, getCurrentUserService } from './auth.service';
import { sendSuccess } from '../../utils/response';
import { UnauthorizedError } from '../../utils/errors';

export async function loginController(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const result = await loginService(email, password);
    return sendSuccess(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
}

export async function meController(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated');
    }
    const user = await getCurrentUserService(req.user.userId);
    return sendSuccess(res, user, 'User profile fetched successfully');
  } catch (error) {
    next(error);
  }
}
