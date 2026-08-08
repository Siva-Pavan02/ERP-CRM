import { Request, Response, NextFunction } from 'express';
import {
  createCustomerService,
  getCustomersService,
  getCustomerByIdService,
  updateCustomerService,
  addCustomerNoteService,
} from './customer.service';
import { sendSuccess } from '../../utils/response';

export async function createCustomerController(req: Request, res: Response, next: NextFunction) {
  try {
    const customer = await createCustomerService(req.body, req.user!.userId);
    return sendSuccess(res, customer, 'Customer created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getCustomersController(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, status, type, page, limit } = req.query;
    const result = await getCustomersService({
      search: search as string,
      status: status as any,
      type: type as any,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 10,
    });
    return sendSuccess(res, result, 'Customers fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getCustomerByIdController(req: Request, res: Response, next: NextFunction) {
  try {
    const customer = await getCustomerByIdService(req.params.id);
    return sendSuccess(res, customer, 'Customer details fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateCustomerController(req: Request, res: Response, next: NextFunction) {
  try {
    const customer = await updateCustomerService(req.params.id, req.body);
    return sendSuccess(res, customer, 'Customer updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function addCustomerNoteController(req: Request, res: Response, next: NextFunction) {
  try {
    const note = await addCustomerNoteService(req.params.id, req.body.note, req.user!.userId);
    return sendSuccess(res, note, 'Follow-up note added successfully', 201);
  } catch (error) {
    next(error);
  }
}
