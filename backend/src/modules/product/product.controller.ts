import { Request, Response, NextFunction } from 'express';
import {
  createProductService,
  getProductsService,
  getProductByIdService,
  updateProductService,
  createStockMovementService,
  getStockMovementsByProductService,
} from './product.service';
import { sendSuccess } from '../../utils/response';

export async function createProductController(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await createProductService(req.body, req.user!.userId);
    return sendSuccess(res, product, 'Product created successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getProductsController(req: Request, res: Response, next: NextFunction) {
  try {
    const { search, category, lowStock, page, limit } = req.query;
    const result = await getProductsService({
      search: search as string,
      category: category as string,
      lowStock: lowStock === 'true',
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 10,
    });
    return sendSuccess(res, result, 'Products fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function getProductByIdController(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await getProductByIdService(req.params.id);
    return sendSuccess(res, product, 'Product details fetched successfully');
  } catch (error) {
    next(error);
  }
}

export async function updateProductController(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await updateProductService(req.params.id, req.body);
    return sendSuccess(res, product, 'Product updated successfully');
  } catch (error) {
    next(error);
  }
}

export async function createStockMovementController(req: Request, res: Response, next: NextFunction) {
  try {
    const { quantity, movementType, reason } = req.body;
    const result = await createStockMovementService(
      req.params.id,
      quantity,
      movementType,
      reason,
      req.user!.userId
    );
    return sendSuccess(res, result, 'Stock movement recorded successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function getStockMovementsController(req: Request, res: Response, next: NextFunction) {
  try {
    const movements = await getStockMovementsByProductService(req.params.id);
    return sendSuccess(res, movements, 'Stock movement log fetched successfully');
  } catch (error) {
    next(error);
  }
}
