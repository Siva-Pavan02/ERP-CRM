import { Request, Response, NextFunction } from 'express';
import {
  createChallanService,
  getChallansService,
  getChallanByIdService,
  updateChallanService,
  confirmChallanService,
  cancelChallanService,
} from './challan.service';
import { sendSuccess } from '../../utils/response';

export async function createChallanController(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await createChallanService(req.body, req.user!.userId);
    return sendSuccess(res, challan, 'Sales Challan created successfully as DRAFT', 201);
  } catch (error) {
    next(error);
  }
}

export async function getChallansController(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, status, customerId, page, limit } = req.query;
    const result = await getChallansService({
      search: search as string,
      status: status as any,
      customerId: customerId as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 10,
    });
    return sendSuccess(res, result, 'Sales Challans fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getChallanByIdController(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await getChallanByIdService(req.params.id);
    return sendSuccess(res, challan, 'Sales Challan details fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateChallanController(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await updateChallanService(req.params.id, req.body);
    return sendSuccess(res, challan, 'Sales Challan updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function confirmChallanController(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await confirmChallanService(req.params.id, req.user!.userId);
    return sendSuccess(res, challan, 'Sales Challan confirmed and stock reduced successfully');
  } catch (error) {
    next(error);
  }
}

export async function cancelChallanController(req: Request, res: Response, next: NextFunction) {
  try {
    const challan = await cancelChallanService(req.params.id, req.user!.userId);
    return sendSuccess(res, challan, 'Sales Challan cancelled successfully');
  } catch (error) {
    next(error);
  }
}
