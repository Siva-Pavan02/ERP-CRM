import { z } from 'zod';
import { ChallanStatus } from '@prisma/client';

export const createChallanSchema = z.object({
  body: z.object({
    customerId: z.string().uuid('Invalid customer ID'),
    items: z
      .array(
        z.object({
          productId: z.string().uuid('Invalid product ID'),
          quantity: z.number().int().positive('Quantity must be greater than 0'),
        })
      )
      .min(1, 'At least one product item is required'),
  }),
});

export const updateChallanSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid challan ID'),
  }),
  body: z.object({
    customerId: z.string().uuid('Invalid customer ID').optional(),
    items: z
      .array(
        z.object({
          productId: z.string().uuid('Invalid product ID'),
          quantity: z.number().int().positive('Quantity must be greater than 0'),
        })
      )
      .min(1, 'At least one product item is required')
      .optional(),
  }),
});

export const challanParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid challan ID'),
  }),
});

export const getChallansQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.nativeEnum(ChallanStatus).optional(),
    customerId: z.string().uuid().optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
  }),
});
