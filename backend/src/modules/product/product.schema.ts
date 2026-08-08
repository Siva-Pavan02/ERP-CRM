import { z } from 'zod';
import { MovementType } from '@prisma/client';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Product name is required'),
    sku: z.string().min(2, 'SKU is required'),
    category: z.string().min(2, 'Category is required'),
    unitPrice: z.number().positive('Unit price must be greater than 0'),
    currentStock: z.number().int().min(0, 'Current stock cannot be negative').default(0),
    minStockAlert: z.number().int().min(0, 'Minimum stock alert cannot be negative').default(5),
    location: z.string().min(2, 'Location is required'),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    sku: z.string().min(2).optional(),
    category: z.string().min(2).optional(),
    unitPrice: z.number().positive().optional(),
    minStockAlert: z.number().int().min(0).optional(),
    location: z.string().min(2).optional(),
  }),
});

export const createStockMovementSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
  body: z.object({
    quantity: z.number().int().positive('Quantity must be greater than 0'),
    movementType: z.nativeEnum(MovementType),
    reason: z.string().min(2, 'Reason is required'),
  }),
});

export const productParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
});

export const getProductsQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    lowStock: z.string().optional(), // 'true' or 'false'
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
  }),
});
