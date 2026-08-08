import { z } from 'zod';
import { CustomerType, CustomerStatus } from '@prisma/client';

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Customer name must be at least 2 characters'),
    mobile: z.string().min(8, 'Mobile number must be at least 8 characters'),
    email: z.string().email('Invalid email address'),
    businessName: z.string().min(2, 'Business name must be at least 2 characters'),
    gstNumber: z.string().optional().nullable(),
    customerType: z.nativeEnum(CustomerType),
    address: z.string().min(5, 'Address must be at least 5 characters'),
    status: z.nativeEnum(CustomerStatus).optional().default(CustomerStatus.LEAD),
    followUpDate: z.string().datetime().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const updateCustomerSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID'),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    mobile: z.string().min(8).optional(),
    email: z.string().email().optional(),
    businessName: z.string().min(2).optional(),
    gstNumber: z.string().optional().nullable(),
    customerType: z.nativeEnum(CustomerType).optional(),
    address: z.string().min(5).optional(),
    status: z.nativeEnum(CustomerStatus).optional(),
    followUpDate: z.string().datetime().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const addNoteSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID'),
  }),
  body: z.object({
    note: z.string().min(1, 'Note content cannot be empty'),
  }),
});

export const customerParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID'),
  }),
});

export const getCustomersQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.nativeEnum(CustomerStatus).optional(),
    type: z.nativeEnum(CustomerType).optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
  }),
});
