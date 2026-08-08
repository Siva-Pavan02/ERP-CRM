import { Prisma, MovementType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError, BadRequestError } from '../../utils/errors';

export interface CreateProductInput {
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location: string;
}

export interface UpdateProductInput {
  name?: string;
  sku?: string;
  category?: string;
  unitPrice?: number;
  minStockAlert?: number;
  location?: string;
}

export async function createProductService(input: CreateProductInput, createdById: string) {
  const existingSku = await prisma.product.findUnique({ where: { sku: input.sku.toUpperCase() } });
  if (existingSku) {
    throw new BadRequestError(`Product with SKU '${input.sku}' already exists`);
  }

  return await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        ...input,
        sku: input.sku.toUpperCase(),
      },
    });

    // If initial stock > 0, log an initial IN stock movement
    if (input.currentStock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          quantity: input.currentStock,
          movementType: MovementType.IN,
          reason: 'Initial stock intake on product creation',
          createdById,
        },
      });
    }

    return product;
  });
}

export async function getProductsService(options: {
  search?: string;
  category?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}) {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};

  if (options.category) {
    where.category = { equals: options.category, mode: 'insensitive' };
  }

  if (options.search) {
    const search = options.search.trim();
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
      { category: { contains: search, mode: 'insensitive' } },
      { location: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { name: 'asc' },
    }),
    prisma.product.count({ where }),
  ]);

  // Filter low stock if requested in memory or query
  const filteredProducts = options.lowStock
    ? products.filter((p) => p.currentStock <= p.minStockAlert)
    : products;

  return {
    products: filteredProducts,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductByIdService(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      stockMovements: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          createdBy: {
            select: { id: true, name: true, role: true },
          },
        },
      },
    },
  });

  if (!product) {
    throw new NotFoundError(`Product with ID ${id} not found`);
  }

  return product;
}

export async function updateProductService(id: string, input: UpdateProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError(`Product with ID ${id} not found`);
  }

  if (input.sku && input.sku.toUpperCase() !== existing.sku) {
    const skuConflict = await prisma.product.findUnique({ where: { sku: input.sku.toUpperCase() } });
    if (skuConflict) {
      throw new BadRequestError(`Product with SKU '${input.sku}' already exists`);
    }
  }

  return await prisma.product.update({
    where: { id },
    data: {
      ...input,
      sku: input.sku ? input.sku.toUpperCase() : undefined,
    },
  });
}

export async function createStockMovementService(
  productId: string,
  quantity: number,
  movementType: MovementType,
  reason: string,
  createdById: string
) {
  return await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });

    if (!product) {
      throw new NotFoundError(`Product with ID ${productId} not found`);
    }

    if (movementType === MovementType.OUT) {
      if (product.currentStock < quantity) {
        throw new BadRequestError(
          `Insufficient stock for product '${product.name}' (SKU: ${product.sku}). Available: ${product.currentStock}, Requested OUT: ${quantity}`
        );
      }
    }

    const newStock =
      movementType === MovementType.IN
        ? product.currentStock + quantity
        : product.currentStock - quantity;

    // 1. Update product stock count
    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: { currentStock: newStock },
    });

    // 2. Create audit log entry
    const movement = await tx.stockMovement.create({
      data: {
        productId,
        quantity,
        movementType,
        reason,
        createdById,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    return {
      product: updatedProduct,
      stockMovement: movement,
    };
  });
}

export async function getStockMovementsByProductService(productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new NotFoundError(`Product with ID ${productId} not found`);
  }

  return await prisma.stockMovement.findMany({
    where: { productId },
    orderBy: { createdAt: 'desc' },
    include: {
      createdBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });
}
