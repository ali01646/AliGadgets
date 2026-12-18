import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Order,
  OrderItem,
  OrderStage,
  Prisma,
} from '@prisma/client';
import { randomInt } from 'node:crypto';
import { clampStr } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/order.dto';

const STAGE_META: Record<
  OrderStage,
  { label: string; index: number; status: string }
> = {
  PLACED: {
    label: 'Placed',
    index: 0,
    status: 'Confirmed — Preparing Dispatch',
  },
  IMEI_VERIFIED: {
    label: 'IMEI Verified',
    index: 1,
    status: 'IMEI & Sealed Box Verified',
  },
  DISPATCHED: {
    label: 'Dispatched',
    index: 2,
    status: 'Dispatched from Flagship Hub',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    index: 3,
    status: 'Out for Express Delivery',
  },
  DELIVERED: {
    label: 'Delivered',
    index: 4,
    status: 'Delivered & Warranty Activated',
  },
};

const LABEL_TO_STAGE: Record<string, OrderStage> = {
  Placed: 'PLACED',
  'IMEI Verified': 'IMEI_VERIFIED',
  Dispatched: 'DISPATCHED',
  'Out for Delivery': 'OUT_FOR_DELIVERY',
  Delivered: 'DELIVERED',
};

export interface OrderItemDtoResponse {
  productId?: string;
  name: string;
  brand: string;
  variantLabel: string;
  colorName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDtoResponse {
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
  stage: string;
  stageIndex: number;
  courierTrackingCode: string;
  items: OrderItemDtoResponse[];
}

type OrderWithItems = Order & { items: OrderItem[] };

export function serializeOrder(order: OrderWithItems): OrderDtoResponse {
  const meta = STAGE_META[order.stage];
  return {
    orderId: order.id,
    createdAt: order.createdAt.toISOString(),
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    deliveryMethod: order.deliveryMethod,
    paymentMethod: order.paymentMethod,
    total: order.total,
    itemsCount: order.itemsCount,
    status: meta.status,
    stage: meta.label,
    stageIndex: meta.index,
    courierTrackingCode: order.courierTrackingCode,
    items: order.items.map((item) => ({
      productId: item.productId ?? undefined,
      name: item.name,
      brand: item.brand,
      variantLabel: item.variantLabel,
      colorName: item.colorName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto): Promise<OrderDtoResponse> {
    const productIds = dto.items
      .map((item) => item.productId)
      .filter((id): id is string => Boolean(id));

    const existingProducts = productIds.length
      ? await this.prisma.product.findMany({
          where: { id: { in: productIds } },
          select: { id: true },
        })
      : [];
    const validProductIds = new Set(existingProducts.map((p) => p.id));

    const items = dto.items.map((item) => ({
      productId:
        item.productId && validProductIds.has(item.productId)
          ? item.productId
          : null,
      name: clampStr(item.name, 140),
      brand: clampStr(item.brand, 60),
      variantLabel: clampStr(item.variantLabel, 80),
      colorName: clampStr(item.colorName, 60),
      quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
      unitPrice: Math.max(0, Math.round(Number(item.unitPrice) || 0)),
    }));
    const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

    const orderId = await this.generateUniqueOrderId();
    const created = await this.prisma.order.create({
      data: {
        id: orderId,
        customerName: clampStr(dto.customerName, 120),
        phone: clampStr(dto.phone, 32),
        address: clampStr(dto.address, 300),
        deliveryMethod: clampStr(dto.deliveryMethod, 120),
        paymentMethod: clampStr(dto.paymentMethod, 120),
        total: Math.max(0, Math.round(Number(dto.total) || 0)),
        itemsCount,
        stage: OrderStage.PLACED,
        imeiSerial: '',
        courierTrackingCode: `AGX-${randomInt(10000, 99999)}BD`,
        items: { create: items },
      },
      include: { items: true },
    });
    return serializeOrder(created);
  }

  async findAll(): Promise<OrderDtoResponse[]> {
    const orders = await this.prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });
    return orders.map(serializeOrder);
  }

  async updateStage(
    orderIdParam: string,
    stageLabel: string,
  ): Promise<OrderDtoResponse> {
    const orderId = orderIdParam.trim().toUpperCase();
    const stage = LABEL_TO_STAGE[stageLabel];
    if (!stage) {
      throw new BadRequestException(`Unknown order stage "${stageLabel}".`);
    }
    const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
      throw new NotFoundException('Order not found.');
    }
    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { stage },
      include: { items: true },
    });
    return serializeOrder(updated);
  }

  async updateStageById(
    orderIdParam: string,
    stageLabel: string,
  ): Promise<OrderDtoResponse> {
    return this.updateStage(orderIdParam, stageLabel);
  }

  async track(orderIdParam: string): Promise<OrderDtoResponse> {
    const orderId = orderIdParam.trim().toUpperCase();
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) {
      throw new NotFoundException('No shipment found for this order ID.');
    }
    return serializeOrder(order);
  }

  private async generateUniqueOrderId(): Promise<string> {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const id = `AG-${randomInt(100000, 1000000)}`;
      const existing = await this.prisma.order.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existing) return id;
    }
    throw new Error('Unable to allocate a unique order ID. Please try again.');
  }
}

// Keep Prisma namespace referenced for generated type tooling.
export type OrderCreateInput = Prisma.OrderCreateInput;
