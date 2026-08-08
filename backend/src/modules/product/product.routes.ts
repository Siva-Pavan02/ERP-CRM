import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  createProductController,
  getProductsController,
  getProductByIdController,
  updateProductController,
  createStockMovementController,
  getStockMovementsController,
} from './product.controller';
import {
  createProductSchema,
  updateProductSchema,
  createStockMovementSchema,
  productParamsSchema,
  getProductsQuerySchema,
} from './product.schema';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import { authenticateMiddleware } from '../../middlewares/authenticate.middleware';
import { rbacMiddleware } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateMiddleware);

// View catalog allowed for ALL authenticated roles
router.get('/', validateMiddleware(getProductsQuerySchema), getProductsController);
router.get('/:id', validateMiddleware(productParamsSchema), getProductByIdController);

// Stock movement history view allowed for ADMIN, WAREHOUSE, ACCOUNTS
router.get(
  '/:id/stock-movements',
  rbacMiddleware([Role.ADMIN, Role.WAREHOUSE, Role.ACCOUNTS]),
  validateMiddleware(productParamsSchema),
  getStockMovementsController
);

// Create / Edit Product & Manual Stock IN/OUT allowed for ADMIN, WAREHOUSE
router.post(
  '/',
  rbacMiddleware([Role.ADMIN, Role.WAREHOUSE]),
  validateMiddleware(createProductSchema),
  createProductController
);

router.put(
  '/:id',
  rbacMiddleware([Role.ADMIN, Role.WAREHOUSE]),
  validateMiddleware(updateProductSchema),
  updateProductController
);

router.post(
  '/:id/stock-movement',
  rbacMiddleware([Role.ADMIN, Role.WAREHOUSE]),
  validateMiddleware(createStockMovementSchema),
  createStockMovementController
);

export default router;
