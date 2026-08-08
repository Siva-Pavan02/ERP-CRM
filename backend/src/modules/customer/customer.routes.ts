import { Router } from 'express';
import { Role } from '@prisma/client';
import {
  createCustomerController,
  getCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  addCustomerNoteController,
} from './customer.controller';
import {
  createCustomerSchema,
  updateCustomerSchema,
  addNoteSchema,
  customerParamsSchema,
  getCustomersQuerySchema,
} from './customer.schema';
import { validateMiddleware } from '../../middlewares/validate.middleware';
import { authenticateMiddleware } from '../../middlewares/authenticate.middleware';
import { rbacMiddleware } from '../../middlewares/rbac.middleware';

const router = Router();

router.use(authenticateMiddleware);

// View list & details allowed for ADMIN, SALES, ACCOUNTS
router.get(
  '/',
  rbacMiddleware([Role.ADMIN, Role.SALES, Role.ACCOUNTS]),
  validateMiddleware(getCustomersQuerySchema),
  getCustomersController
);

router.get(
  '/:id',
  rbacMiddleware([Role.ADMIN, Role.SALES, Role.ACCOUNTS]),
  validateMiddleware(customerParamsSchema),
  getCustomerByIdController
);

// Write operations (Create, Update, Add Note) allowed for ADMIN, SALES
router.post(
  '/',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(createCustomerSchema),
  createCustomerController
);

router.put(
  '/:id',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(updateCustomerSchema),
  updateCustomerController
);

router.post(
  '/:id/notes',
  rbacMiddleware([Role.ADMIN, Role.SALES]),
  validateMiddleware(addNoteSchema),
  addCustomerNoteController
);

export default router;
