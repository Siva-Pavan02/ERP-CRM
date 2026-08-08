export type Role = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';

export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';

export type MovementType = 'IN' | 'OUT';
export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface CustomerNote {
  id: string;
  customerId: string;
  note: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    role: Role;
  };
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber?: string | null;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string | null;
  notes?: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    email?: string;
  };
  followUpNotes?: CustomerNote[];
  salesChallans?: Array<{
    id: string;
    challanNumber: string;
    totalQuantity: number;
    status: ChallanStatus;
    createdAt: string;
  }>;
  _count?: {
    followUpNotes: number;
    salesChallans: number;
  };
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location: string;
  createdAt: string;
  updatedAt: string;
  stockMovements?: StockMovement[];
}

export interface StockMovement {
  id: string;
  productId: string;
  quantity: number;
  movementType: MovementType;
  reason: string;
  createdById: string;
  createdAt: string;
  createdBy?: {
    id: string;
    name: string;
    role: Role;
  };
}

export interface ChallanItem {
  id?: string;
  productId: string;
  productSnapshot?: {
    id: string;
    name: string;
    sku: string;
    category: string;
    unitPrice: number;
    location: string;
  };
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product?: Product;
}

export interface SalesChallan {
  id: string;
  challanNumber: string;
  customerId: string;
  customerSnapshot: {
    id: string;
    name: string;
    mobile: string;
    email: string;
    businessName: string;
    gstNumber?: string;
    address: string;
    customerType: CustomerType;
  };
  totalQuantity: number;
  status: ChallanStatus;
  createdById: string;
  confirmedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  createdBy?: {
    id: string;
    name: string;
    email?: string;
    role?: Role;
  };
  items?: ChallanItem[];
  _count?: {
    items: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: {
    statusCode: number;
    message: string;
    errors?: any;
  };
}

export interface PaginatedData<T> {
  customers?: T[];
  products?: T[];
  challans?: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
