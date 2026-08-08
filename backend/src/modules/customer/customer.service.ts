import { Prisma, CustomerType, CustomerStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

export interface CreateCustomerInput {
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string | null;
  customerType: CustomerType;
  address: string;
  status?: CustomerStatus;
  followUpDate?: string | null;
  notes?: string | null;
}

export interface UpdateCustomerInput {
  name?: string;
  mobile?: string;
  email?: string;
  businessName?: string;
  gstNumber?: string | null;
  customerType?: CustomerType;
  address?: string;
  status?: CustomerStatus;
  followUpDate?: string | null;
  notes?: string | null;
}

export async function createCustomerService(input: CreateCustomerInput, createdById: string) {
  return await prisma.customer.create({
    data: {
      ...input,
      followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
      createdById,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });
}

export async function getCustomersService(options: {
  search?: string;
  status?: CustomerStatus;
  type?: CustomerType;
  page?: number;
  limit?: number;
}) {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.CustomerWhereInput = {};

  if (options.status) {
    where.status = options.status;
  }

  if (options.type) {
    where.customerType = options.type;
  }

  if (options.search) {
    const search = options.search.trim();
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { businessName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { mobile: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        _count: {
          select: { followUpNotes: true, salesChallans: true },
        },
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return {
    customers,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getCustomerByIdService(id: string) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      followUpNotes: {
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true, role: true },
          },
        },
      },
      salesChallans: {
        orderBy: { createdAt: 'desc' },
        take: 5, // latest 5 challans for quick detail view
        select: {
          id: true,
          challanNumber: true,
          totalQuantity: true,
          status: true,
          createdAt: true,
        },
      },
    },
  });

  if (!customer) {
    throw new NotFoundError(`Customer with ID ${id} not found`);
  }

  return customer;
}

export async function updateCustomerService(id: string, input: UpdateCustomerInput) {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Customer with ID ${id} not found`);
  }

  const dataToUpdate: Prisma.CustomerUpdateInput = {
    ...input,
    followUpDate: input.followUpDate !== undefined ? (input.followUpDate ? new Date(input.followUpDate) : null) : undefined,
  };

  return await prisma.customer.update({
    where: { id },
    data: dataToUpdate,
    include: {
      createdBy: {
        select: { id: true, name: true },
      },
    },
  });
}

export async function addCustomerNoteService(customerId: string, note: string, createdById: string) {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) {
    throw new NotFoundError(`Customer with ID ${customerId} not found`);
  }

  return await prisma.customerNote.create({
    data: {
      customerId,
      note,
      createdById,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });
}
