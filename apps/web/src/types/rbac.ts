export type StaffRole =
  | 'admin'
  | 'catalog_specialist'
  | 'inventory_officer'
  | 'taxonomy_curator'
  | 'order_officer';

export type StaffPermission =
  | 'manage_products'
  | 'manage_inventory'
  | 'manage_taxonomy'
  | 'manage_orders'
  | 'manage_staff';

export interface StaffMemberDoc {
  email: string;
  name: string;
  department: string;
  designation?: string;
  phone?: string;
  branch?: string;
  notes?: string;
  role: StaffRole;
  permissions: StaffPermission[];
  active: boolean;
  assignedBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStage =
  | 'Placed'
  | 'IMEI Verified'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered';

export interface AdminSessionUser {
  uid: string;
  email: string;
  displayName?: string;
  emailVerified?: boolean;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'alihossen0646@gmail.com';

export interface RoleTemplateMeta {
  role: StaffRole;
  label: string;
  department: string;
  summary: string;
  defaultPermissions: StaffPermission[];
}

export const ROLE_TEMPLATES: RoleTemplateMeta[] = [
  {
    role: 'admin',
    label: 'Super Admin',
    department: 'Executive Operations',
    summary: 'Full access across team roles, products, pricing, brands, categories, and orders.',
    defaultPermissions: [
      'manage_products',
      'manage_inventory',
      'manage_taxonomy',
      'manage_orders',
      'manage_staff',
    ],
  },
  {
    role: 'catalog_specialist',
    label: 'Product & Catalog Specialist',
    department: 'Merchandising & Product Studio',
    summary: 'Uploads new gadgets, configures technical specs, colors, variants, and illustrations.',
    defaultPermissions: ['manage_products'],
  },
  {
    role: 'inventory_officer',
    label: 'Inventory & Pricing Officer',
    department: 'Stock & Commercial Desk',
    summary: 'Updates stock availability, BDT variant pricing, Hot Deals, Featured, and 0% EMI flags.',
    defaultPermissions: ['manage_inventory'],
  },
  {
    role: 'taxonomy_curator',
    label: 'Brand & Category Curator',
    department: 'Taxonomy & Partner Relations',
    summary: 'Creates and maintains dynamic categories, sub-categories, and authorized brands.',
    defaultPermissions: ['manage_taxonomy'],
  },
  {
    role: 'order_officer',
    label: 'Order & IMEI Care Officer',
    department: 'Fulfillment & Dispatch Care',
    summary: 'Verifies sealed IMEIs, assigns courier partners, and updates live order delivery stages.',
    defaultPermissions: ['manage_orders'],
  },
];

export const PERMISSION_LABELS: Record<StaffPermission, { label: string; fieldArea: string }> = {
  manage_products: {
    label: 'Products & Variants Upload',
    fieldArea: 'Product Studio',
  },
  manage_inventory: {
    label: 'Stock Status & BDT Pricing',
    fieldArea: 'Inventory Desk',
  },
  manage_taxonomy: {
    label: 'Dynamic Brands & Categories',
    fieldArea: 'Taxonomy & Brands',
  },
  manage_orders: {
    label: 'Orders & IMEI Fulfillment',
    fieldArea: 'Order Dispatch',
  },
  manage_staff: {
    label: 'Team & Role Management',
    fieldArea: 'Admin Governance',
  },
};
