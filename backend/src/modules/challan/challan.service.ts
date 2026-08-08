import { Prisma, ChallanStatus, MovementType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError } from '../../utils/errors';

export interface ChallanItemInput {
  productId: string;
  quantity: number;
}

export interface CreateChallanInput {
  customerId: string;
  items: ChallanItemInput[];
}

export async function generateChallanNumber(): Promise<string> {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `CHALLAN-${dateStr}-`;

  const lastChallan = await prisma.salesChallan.findFirst({
    where: {
      challanNumber: { startsWith: prefix },
    },
    orderBy: { challanNumber: 'desc' },
  });

  let seq = 1;
  if (lastChallan) {
    const parts = lastChallan.challanNumber.split('-');
    const lastSeqStr = parts[parts.length - 1];
    const parsed = parseInt(lastSeqStr, 10);
    if (!isNaN(parsed)) {
      seq = parsed + 1;
    }
  }

  return `${prefix}${seq.toString().padStart(4, '0')}`;
}

export async function createChallanService(input: CreateChallanInput, createdById: string) {
  // 1. Validate customer existence
  const customer = await prisma.customer.findUnique({ where: { id: input.customerId } });
  if (!customer) {
    throw new NotFoundError(`Customer with ID ${input.customerId} not found`);
  }

  // 2. Fetch products and build snapshots
  const productIds = input.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  if (products.length !== productIds.length) {
    throw new BadRequestError('One or more selected products do not exist');
  }

  const productMap = new Map(products.map((p) => [p.id, p]));

  // Customer Snapshot
  const customerSnapshot = {
    id: customer.id,
    name: customer.name,
    mobile: customer.mobile,
    email: customer.email,
    businessName: customer.businessName,
    gstNumber: customer.gstNumber,
    address: customer.address,
    customerType: customer.customerType,
  };

  const challanNumber = await generateChallanNumber();

  let totalQuantity = 0;
  const itemCreations = input.items.map((item) => {
    const product = productMap.get(item.productId)!;
    const lineTotal = Number(product.unitPrice) * item.quantity;
    totalQuantity += item.quantity;

    const productSnapshot = {
      id: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      unitPrice: Number(product.unitPrice),
      location: product.location,
    };

    return {
      productId: item.productId,
      productSnapshot,
      quantity: item.quantity,
      unitPrice: product.unitPrice,
      lineTotal,
    };
  });

  return await prisma.salesChallan.create({
    data: {
      challanNumber,
      customerId: input.customerId,
      customerSnapshot,
      totalQuantity,
      status: ChallanStatus.DRAFT,
      createdById,
      items: {
        create: itemCreations,
      },
    },
    include: {
      customer: true,
      createdBy: { select: { id: true, name: true, role: true } },
      items: { include: { product: true } },
    },
  });
}

export async function getChallansService(options: {
  search?: string;
  status?: ChallanStatus;
  customerId?: string;
  page?: number;
  limit?: number;
}) {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.SalesChallanWhereInput = {};

  if (options.status) {
    where.status = options.status;
  }

  if (options.customerId) {
    where.customerId = options.customerId;
  }

  if (options.search) {
    const search = options.search.trim();
    where.OR = [
      { challanNumber: { contains: search, mode: 'insensitive' } },
      { customer: { name: { contains: search, mode: 'insensitive' } } },
      { customer: { businessName: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [challans, total] = await Promise.all([
    prisma.salesChallan.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        createdBy: { select: { id: true, name: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.salesChallan.count({ where }),
  ]);

  return {
    challans,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getChallanByIdService(id: string) {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: {
      customer: true,
      createdBy: { select: { id: true, name: true, email: true, role: true } },
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!challan) {
    throw new NotFoundError(`Sales Challan with ID ${id} not found`);
  }

  return challan;
}

export async function updateChallanService(id: string, input: Partial<CreateChallanInput>) {
  const existing = await prisma.salesChallan.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!existing) {
    throw new NotFoundError(`Sales Challan with ID ${id} not found`);
  }

  if (existing.status !== ChallanStatus.DRAFT) {
    throw new BadRequestError(`Cannot edit a sales challan that is in '${existing.status}' status`);
  }

  return await prisma.$transaction(async (tx) => {
    let customerId = existing.customerId;
    let customerSnapshot = existing.customerSnapshot;

    if (input.customerId && input.customerId !== existing.customerId) {
      const customer = await tx.customer.findUnique({ where: { id: input.customerId } });
      if (!customer) {
        throw new NotFoundError(`Customer with ID ${input.customerId} not found`);
      }
      customerId = customer.id;
      customerSnapshot = {
        id: customer.id,
        name: customer.name,
        mobile: customer.mobile,
        email: customer.email,
        businessName: customer.businessName,
        gstNumber: customer.gstNumber,
        address: customer.address,
        customerType: customer.customerType,
      };
    }

    if (input.items && input.items.length > 0) {
      // Delete old items
      await tx.challanItem.deleteMany({ where: { challanId: id } });

      const productIds = input.items.map((i) => i.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds } } });
      if (products.length !== productIds.length) {
        throw new BadRequestError('One or more selected products do not exist');
      }
      const productMap = new Map(products.map((p) => [p.id, p]));

      let totalQuantity = 0;
      const newItems = input.items.map((item) => {
        const product = productMap.get(item.productId)!;
        const lineTotal = Number(product.unitPrice) * item.quantity;
        totalQuantity += item.quantity;

        const productSnapshot = {
          id: product.id,
          name: product.name,
          sku: product.sku,
          category: product.category,
          unitPrice: Number(product.unitPrice),
          location: product.location,
        };

        return {
          challanId: id,
          productId: item.productId,
          productSnapshot,
          quantity: item.quantity,
          unitPrice: product.unitPrice,
          lineTotal,
        };
      });

      await tx.challanItem.createMany({ data: newItems });

      return await tx.salesChallan.update({
        where: { id },
        data: {
          customerId,
          customerSnapshot: customerSnapshot as Prisma.InputJsonValue,
          totalQuantity,
        },
        include: {
          customer: true,
          items: { include: { product: true } },
        },
      });
    }

    return await tx.salesChallan.update({
      where: { id },
      data: { customerId, customerSnapshot: customerSnapshot as Prisma.InputJsonValue },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });
  });
}

export async function confirmChallanService(id: string, confirmedById: string) {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  });

  if (!challan) {
    throw new NotFoundError(`Sales Challan with ID ${id} not found`);
  }

  if (challan.status !== ChallanStatus.DRAFT) {
    throw new BadRequestError(`Only DRAFT challans can be confirmed. Current status: '${challan.status}'`);
  }

  return await prisma.$transaction(async (tx) => {
    // 1. Atomic Stock Decrement & Lock Verification for each item
    for (const item of challan.items) {
      const updatedCount = await tx.$executeRaw`
        UPDATE "products"
        SET "currentStock" = "currentStock" - ${item.quantity}
        WHERE "id" = ${item.productId} AND "currentStock" >= ${item.quantity}
      `;

      if (updatedCount === 0) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        throw new BadRequestError(
          `Insufficient stock for product '${product?.name || item.productId}' (SKU: ${product?.sku || 'N/A'}). Available: ${product?.currentStock || 0}, Required: ${item.quantity}`
        );
      }

      // 2. Create Stock Movement log entry (OUT)
      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantity: item.quantity,
          movementType: MovementType.OUT,
          reason: `Sales Challan Confirmation #${challan.challanNumber}`,
          createdById: confirmedById,
        },
      });
    }

    // 3. Mark Sales Challan as CONFIRMED
    return await tx.salesChallan.update({
      where: { id },
      data: {
        status: ChallanStatus.CONFIRMED,
        confirmedAt: new Date(),
      },
      include: {
        customer: true,
        createdBy: { select: { id: true, name: true, role: true } },
        items: { include: { product: true } },
      },
    });
  });
}

export async function cancelChallanService(id: string, cancelledById: string) {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!challan) {
    throw new NotFoundError(`Sales Challan with ID ${id} not found`);
  }

  if (challan.status === ChallanStatus.CANCELLED) {
    throw new BadRequestError('Challan is already CANCELLED');
  }

  return await prisma.$transaction(async (tx) => {
    // If it was previously CONFIRMED, restore product stock (IN)
    if (challan.status === ChallanStatus.CONFIRMED) {
      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { increment: item.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantity: item.quantity,
            movementType: MovementType.IN,
            reason: `Reversal for Cancelled Sales Challan #${challan.challanNumber}`,
            createdById: cancelledById,
          },
        });
      }
    }

    return await tx.salesChallan.update({
      where: { id },
      data: { status: ChallanStatus.CANCELLED },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });
  });
}
