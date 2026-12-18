import type { OrderRecord, OrderItemSummary } from '@/components/CartDrawer';
import { apiFetch } from '@/lib/api';
import type { OrderStage } from '@/types/rbac';

export interface CreateOrderItemInput extends OrderItemSummary {
  productId?: string;
}

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  address: string;
  deliveryMethod: string;
  paymentMethod: string;
  total: number;
  items: CreateOrderItemInput[];
}

interface ApiOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  deliveryMethod: string;
  paymentMethod: string;
  total: number;
  itemsCount: number;
  status: string;
  stage: OrderStage;
  stageIndex: number;
  courierTrackingCode: string;
  items: OrderItemSummary[];
}

function formatOrderDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-BD', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapOrder(raw: ApiOrder): OrderRecord & { stage?: OrderStage } {
  return {
    orderId: raw.orderId,
    createdAt: formatOrderDate(raw.createdAt),
    customerName: raw.customerName,
    phone: raw.phone,
    address: raw.address,
    deliveryMethod: raw.deliveryMethod,
    paymentMethod: raw.paymentMethod,
    total: raw.total,
    itemsCount: raw.itemsCount,
    status: raw.status,
    stage: raw.stage,
    stageIndex: raw.stageIndex,
    courierTrackingCode: raw.courierTrackingCode,
    items: raw.items ?? [],
  };
}

export async function createOrder(
  input: CreateOrderInput
): Promise<OrderRecord> {
  const raw = await apiFetch<ApiOrder>('/api/orders', {
    method: 'POST',
    json: input,
  });
  return mapOrder(raw);
}

export async function trackOrder(orderId: string): Promise<OrderRecord> {
  const raw = await apiFetch<ApiOrder>(
    `/api/orders/track/${encodeURIComponent(orderId.trim())}`
  );
  return mapOrder(raw);
}

export async function fetchOrders(): Promise<OrderRecord[]> {
  const rows = await apiFetch<ApiOrder[]>('/api/orders');
  return (rows ?? []).map(mapOrder);
}

export async function updateOrderStage(
  orderId: string,
  stage: OrderStage
): Promise<OrderRecord> {
  const raw = await apiFetch<ApiOrder>(
    `/api/orders/${encodeURIComponent(orderId)}/stage`,
    {
      method: 'PATCH',
      json: { stage },
    }
  );
  return mapOrder(raw);
}
