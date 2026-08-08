import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  createChallanController,
  getChallansController,
  getChallanByIdController,
  updateChallanController,
  confirmChallanController,
  cancelChallanController,
} from './challan.controller';
import {
  createChallanSchema,
  updateChallanSchema,
  challanParamsSchema,
  getChallansQuerySchema,
} from './challan.schema';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import { authenticateMiddleware } from '../../middlewares/authenticate.middleware';
import { rbacMiddleware } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateMiddleware);

// View list & details allowed for ALL authenticated roles
router.get('/', validateMiddleware(getChallansQuerySchema), getChallansController);
router.get('/:id', validateMiddleware(challanParamsSchema), getChallanByIdController);

// Create / Edit Draft Challan allowed for ADMIN, SALES
router.post(
  '/',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(createChallanSchema),
  createChallanController
);

router.put(
  '/:id',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(updateChallanSchema),
  updateChallanController
);

// Confirm Challan allowed for ADMIN, SALES, WAREHOUSE (triggers stock OUT)
router.post(
  '/:id/confirm',
  rbacMiddleware([Role.ADMIN, Role.SALES, Role.WAREHOUSE]),
  validateMiddleware(challanParamsSchema),
  confirmChallanController
);

// Cancel Challan allowed for ADMIN, SALES
router.post(
  '/:id/cancel',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(challanParamsSchema),
  cancelChallanController
);

export default router;
