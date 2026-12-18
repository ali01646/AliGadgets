'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Truck,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Package,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { formatBDT } from '../data/catalog';
import { trackOrder } from '../services/ordersApi';
import { OrderRecord } from './CartDrawer';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOrderId?: string;
  recentOrders: OrderRecord[];
}

interface TrackableOrder extends OrderRecord {
  stageIndex: number;
  courierPartner: string;
  courierTrackingCode: string;
  etaLabel: string;
  imeiCheckedNote: string;
  isSample?: boolean;
}

interface ImeiRegistryEntry {
  serial: string;
  model: string;
  edition: string;
  condition: string;
  warrantyStatus: string;
  expiresOn: string;
  outlet: string;
}

const TIMELINE_STEPS = [
  {
    title: 'Order Confirmed & Verified',
    detail: 'Invoice issued and inventory reserved at AliGadgets vault.',
  },
  {
    title: 'IMEI & Sealed Box Inspection',
    detail: 'Serial matched with retail box & logged for 1-Year / AG Care coverage.',
  },
  {
    title: 'Dispatched from Flagship Hub',
    detail: 'Handed over to insured courier desk with tamper-evident seal.',
  },
  {
    title: 'Out for Delivery / Ready for Pickup',
    detail: 'Rider en route inside Dhaka Metro or awaiting pickup at branch.',
  },
  {
    title: 'Delivered & Warranty Activated',
    detail: 'Handover completed and warranty protection active.',
  },
];

const SAMPLE_ORDERS: TrackableOrder[] = [
  {
    orderId: 'AG-842190',
    createdAt: 'Today, 11:20 AM',
    customerName: 'Mahmudul Hasan',
    phone: '01711842190',
    address: 'Road 11, Block F, Banani, Dhaka',
    deliveryMethod: 'Inside Dhaka Express',
    paymentMethod: 'Credit Card 0% EMI',
    total: 142999,
    itemsCount: 1,
    status: 'Out for Express Delivery',
    stageIndex: 3,
    courierPartner: 'AliGadgets Metro Rider (Arman · +880 1700-112233)',
    courierTrackingCode: 'AGX-90412BD',
    etaLabel: 'Arriving Today by 4:30 PM',
    imeiCheckedNote: 'IMEI 358914092817421 verified sealed ZP/A batch',
    isSample: true,
    items: [
      {
        name: 'iPhone 16 Pro Max',
        brand: 'Apple',
        variantLabel: '256GB · ZP/A Global',
        colorName: 'Desert Titanium',
        quantity: 1,
        unitPrice: 142999,
      },
    ],
  },
  {
    orderId: 'AG-719304',
    createdAt: 'Yesterday, 4:05 PM',
    customerName: 'Nusrat Jahan',
    phone: '01819719304',
    address: 'Kandirpar, Cumilla Sadar, Cumilla',
    deliveryMethod: 'Outside Dhaka Courier',
    paymentMethod: 'bKash / Nagad Instant Pay',
    total: 138499,
    itemsCount: 1,
    status: 'Dispatched via Steadfast Insured',
    stageIndex: 2,
    courierPartner: 'Steadfast Priority Insured Air',
    courierTrackingCode: 'SF-552819AG',
    etaLabel: 'Tomorrow, 12:00 PM – 5:00 PM',
    imeiCheckedNote: 'Serial C02M4AG91827 verified sealed Apple Silicon unit',
    isSample: true,
    items: [
      {
        name: 'MacBook Air 13" M4',
        brand: 'Apple',
        variantLabel: '16GB / 256GB SSD',
        colorName: 'Midnight',
        quantity: 1,
        unitPrice: 138499,
      },
    ],
  },
  {
    orderId: 'AG-605112',
    createdAt: 'Dec 11, 2:15 PM',
    customerName: 'Tahmidul Karim',
    phone: '01911605112',
    address: 'Jamuna Future Park Level 4 Pickup',
    deliveryMethod: 'Showroom Pickup (JFP / Bashundhara)',
    paymentMethod: 'Cash on Delivery',
    total: 118500,
    itemsCount: 1,
    status: 'Delivered & Warranty Activated',
    stageIndex: 4,
    courierPartner: 'Jamuna Future Park Flagship Desk',
    courierTrackingCode: 'JFP-PICK-605',
    etaLabel: 'Picked up & Warranty Active',
    imeiCheckedNote: '42-Point ReNew Lab Passed · Battery Health 94%',
    isSample: true,
    items: [
      {
        name: 'iPhone 15 Pro Max (ReNew)',
        brand: 'Apple',
        variantLabel: '256GB · Grade A+',
        colorName: 'Natural Titanium',
        quantity: 1,
        unitPrice: 118500,
      },
    ],
  },
];

function toTrackableOrder(ord: OrderRecord): TrackableOrder {
  const stageIndex =
    typeof ord.stageIndex === 'number' ? Math.min(4, Math.max(0, ord.stageIndex)) : 1;
  return {
    ...ord,
    stageIndex,
    courierPartner: ord.deliveryMethod.includes('Pickup')
      ? 'AliGadgets Flagship Pickup Desk'
      : ord.deliveryMethod.includes('Dhaka')
        ? 'AliGadgets Metro Express Rider'
        : 'Steadfast Insured Priority Courier',
    courierTrackingCode: ord.courierTrackingCode || `AGX-${ord.orderId.replace('AG-', '')}`,
    etaLabel:
      stageIndex >= 4
        ? 'Delivered & Completed'
        : ord.deliveryMethod.includes('Pickup')
          ? 'Ready at Showroom Desk in 2 Hours'
          : ord.deliveryMethod.includes('Dhaka')
            ? 'Same-Day / Next-Day Dispatch'
            : '2–3 Working Days',
    imeiCheckedNote:
      stageIndex >= 1
        ? 'Invoice locked · Sealed IMEI / Serial queued for verification'
        : 'Awaiting dispatch scan',
    isSample: false,
  };
}

const IMEI_REGISTRY: ImeiRegistryEntry[] = [
  {
    serial: '358914092817421',
    model: 'iPhone 16 Pro Max (256GB Desert Titanium)',
    edition: 'ZP/A Global Dual eSIM + Physical SIM',
    condition: 'Brand New · Sealed Factory Box',
    warrantyStatus: '1-Year Apple International + AG Care Priority',
    expiresOn: 'Dec 12, 2027',
    outlet: 'Jamuna Future Park Flagship',
  },
  {
    serial: 'C02M4AG91827',
    model: 'MacBook Air 13" M4 (16GB / 256GB Midnight)',
    edition: 'LL/A Official Sealed Batch',
    condition: 'Brand New · 0 Battery Cycles',
    warrantyStatus: '1-Year Apple Hardware + AG Care Diagnostics',
    expiresOn: 'Dec 11, 2027',
    outlet: 'Bashundhara City Level 5',
  },
  {
    serial: '354120089142339',
    model: 'iPhone 15 Pro Max · AliGadgets ReNew',
    edition: '256GB Natural Titanium · Grade A+',
    condition: 'Certified Pre-Owned · 42-Point Passed (94% Battery)',
    warrantyStatus: '6-Month ReNew Replacement & AG Care Lab Coverage',
    expiresOn: 'Jun 11, 2027',
    outlet: 'Bashundhara City Basement 2 AG Care',
  },
];

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  onClose,
  initialOrderId,
  recentOrders,
}) => {
  const [activeTab, setActiveTab] = useState<'order' | 'imei'>('order');
  const [orderQuery, setOrderQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [orderNotFound, setOrderNotFound] = useState(false);
  const [lookupOrder, setLookupOrder] = useState<TrackableOrder | null>(null);
  const [searchingOrder, setSearchingOrder] = useState(false);

  const [imeiInput, setImeiInput] = useState(IMEI_REGISTRY[0].serial);
  const [imeiResult, setImeiResult] = useState<ImeiRegistryEntry | null>(IMEI_REGISTRY[0]);
  const [imeiNotFound, setImeiNotFound] = useState(false);

  const normalizedUserOrders: TrackableOrder[] = recentOrders.map(toTrackableOrder);

  const allOrders: TrackableOrder[] = [
    ...normalizedUserOrders,
    ...(lookupOrder &&
    !normalizedUserOrders.some((ord) => ord.orderId === lookupOrder.orderId) &&
    !SAMPLE_ORDERS.some((ord) => ord.orderId === lookupOrder.orderId)
      ? [lookupOrder]
      : []),
    ...SAMPLE_ORDERS,
  ];

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('order');
    setOrderNotFound(false);
    setLookupOrder(null);
    setSearchingOrder(false);
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
      setOrderQuery(initialOrderId);
    } else if (normalizedUserOrders.length > 0) {
      setSelectedOrderId(normalizedUserOrders[0].orderId);
      setOrderQuery(normalizedUserOrders[0].orderId);
    } else {
      setSelectedOrderId(SAMPLE_ORDERS[0].orderId);
      setOrderQuery(SAMPLE_ORDERS[0].orderId);
    }
  }, [isOpen, initialOrderId, recentOrders.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeOrder =
    allOrders.find((o) => o.orderId === selectedOrderId) || allOrders[0];

  const handleOrderSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = orderQuery.trim().toUpperCase();
    if (!q || searchingOrder) return;
    const found = allOrders.find(
      (o) =>
        o.orderId.toUpperCase() === q ||
        o.phone.replace(/[-\s]/g, '').includes(q.replace(/[-\s]/g, '')) ||
        o.courierTrackingCode.toUpperCase() === q
    );
    if (found) {
      setSelectedOrderId(found.orderId);
      setOrderNotFound(false);
      return;
    }
    // Live lookup against the public tracking API for cross-device order IDs
    if (/^AG-\d{6}$/.test(q)) {
      setSearchingOrder(true);
      try {
        const fresh = await trackOrder(q);
        const trackable = toTrackableOrder(fresh);
        setLookupOrder(trackable);
        setSelectedOrderId(trackable.orderId);
        setOrderNotFound(false);
      } catch {
        setOrderNotFound(true);
      } finally {
        setSearchingOrder(false);
      }
      return;
    }
    setOrderNotFound(true);
  };

  const handleImeiSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = imeiInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = IMEI_REGISTRY.find((entry) => entry.serial.toUpperCase() === cleaned);
    if (found) {
      setImeiResult(found);
      setImeiNotFound(false);
    } else {
      setImeiResult(null);
      setImeiNotFound(true);
    }
  };

  const currentStage = Math.min(4, Math.max(0, activeOrder.stageIndex));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 dark:bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Product and Order Tracking"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
              AliGadgets Dispatch &amp; Authenticity Tracker
            </p>
            <h2 className="text-lg font-bold text-[#111318] dark:text-white">
              Track Order Delivery &amp; Verify IMEI
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <div
              role="tablist"
              aria-label="Tracking Mode"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1E26] border border-[#E5E7EB] dark:border-[#2A303D]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'order'}
                onClick={() => setActiveTab('order')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'order'
                    ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Order Tracking</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'imei'}
                onClick={() => setActiveTab('imei')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'imei'
                    ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                    : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>IMEI &amp; Warranty</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close tracking window"
              className="p-2 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#1F242E] text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'order' ? (
            <>
              {/* Search Bar */}
              <form onSubmit={handleOrderSearch} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      aria-label="Order ID, AWB code, or phone number"
                      placeholder="Enter Order ID (e.g. AG-842190) or Phone (017...)"
                      value={orderQuery}
                      onChange={(e) => {
                        setOrderQuery(e.target.value);
                        if (orderNotFound) setOrderNotFound(false);
                      }}
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm font-mono text-[#111318] dark:text-white placeholder:font-sans placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={searchingOrder}
                    className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {searchingOrder ? 'Searching...' : 'Track Shipment'}
                  </button>
                </div>

                {orderNotFound && (
                  <div className="flex items-center gap-2 text-xs text-[#C84B0F] dark:text-[#FB7D42]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      No shipment found for &ldquo;{orderQuery}&rdquo;. Select one of your placed orders or a sample ID below.
                    </span>
                  </div>
                )}

                {/* Quick Switcher for Placed & Sample Orders */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                    {normalizedUserOrders.length > 0 ? 'Your & Recent Shipments:' : 'Sample Shipments:'}
                  </span>
                  {allOrders.slice(0, 5).map((ord) => {
                    const active = ord.orderId === activeOrder.orderId && !orderNotFound;
                    return (
                      <button
                        key={ord.orderId}
                        type="button"
                        onClick={() => {
                          setSelectedOrderId(ord.orderId);
                          setOrderQuery(ord.orderId);
                          setOrderNotFound(false);
                        }}
                        className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F26522] bg-[#F26522]/10 text-[#C84B0F] dark:text-[#FB7D42]'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                        }`}
                      >
                        {ord.orderId}
                        {!ord.isSample ? ' · Yours' : ''}
                      </button>
                    );
                  })}
                </div>
              </form>

              {/* Active Shipment Overview + 5-Stage Progress */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Summary & Line Items */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-5 rounded-xl bg-[#0F1115] dark:bg-[#1A1E26] border border-transparent dark:border-[#2D3340] text-white space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#9CA3AF]">Order Reference</div>
                        <div className="text-lg font-bold font-mono">{activeOrder.orderId}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-[#9CA3AF]">AWB / Hub Code</div>
                        <div className="text-xs font-mono font-semibold text-[#FB7D42]">
                          {activeOrder.courierTrackingCode}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-[#4ADE80] font-semibold">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{activeOrder.etaLabel}</span>
                      </div>
                      <div className="flex items-start gap-2 text-[#D1D5DB]">
                        <MapPin className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mt-0.5" />
                        <span>{activeOrder.address}</span>
                      </div>
                      <div className="flex items-start gap-2 text-[#D1D5DB]">
                        <Truck className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 mt-0.5" />
                        <span>{activeOrder.courierPartner}</span>
                      </div>
                    </div>

                    <dl className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-[#9CA3AF]">Recipient</dt>
                        <dd className="font-medium text-white">{activeOrder.customerName}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#9CA3AF]">Payment</dt>
                        <dd className="text-white">{activeOrder.paymentMethod}</dd>
                      </div>
                      <div className="flex justify-between pt-1">
                        <dt className="text-[#9CA3AF]">Order Total</dt>
                        <dd className="font-mono tabular-nums font-bold text-[#FB7D42]">
                          {formatBDT(activeOrder.total)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Ordered Products List */}
                  <div className="p-4 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#181C24] space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111318] dark:text-white">
                      <Package className="w-3.5 h-3.5 text-[#F26522]" />
                      <span>
                        Shipment Contents ({activeOrder.itemsCount}{' '}
                        {activeOrder.itemsCount === 1 ? 'Unit' : 'Units'})
                      </span>
                    </div>

                    {activeOrder.items && activeOrder.items.length > 0 ? (
                      <div className="divide-y divide-[#EAEAE6] dark:divide-[#242934] text-xs">
                        {activeOrder.items.map((item, i) => (
                          <div key={`${item.name}-${i}`} className="py-2 first:pt-0 last:pb-0 flex justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-semibold text-[#111318] dark:text-white truncate">
                                {item.quantity}x {item.name}
                              </div>
                              <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                                {item.variantLabel} · {item.colorName}
                              </div>
                            </div>
                            <span className="font-mono tabular-nums font-medium text-[#111318] dark:text-[#F3F4F6] shrink-0">
                              {formatBDT(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        {activeOrder.itemsCount} verified device unit(s) · {activeOrder.deliveryMethod}
                      </p>
                    )}

                    <div className="pt-2 border-t border-[#EAEAE6] dark:border-[#242934] text-[11px] text-[#16A34A] dark:text-[#4ADE80] font-medium">
                      {activeOrder.imeiCheckedNote}
                    </div>
                  </div>
                </div>

                {/* Right: 5-Stage Fulfillment Timeline */}
                <div className="lg:col-span-7 p-5 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-white dark:bg-[#13161C] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <h3 className="text-sm font-bold text-[#111318] dark:text-white">
                        Live Fulfillment Progress
                      </h3>
                      <span className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                        {TIMELINE_STEPS[currentStage].title}
                      </span>
                    </div>

                    <ol className="space-y-4">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const completed = idx <= currentStage;
                        const isCurrent = idx === currentStage;
                        return (
                          <li key={step.title} className="flex items-start gap-3.5">
                            <div className="flex flex-col items-center">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                                  isCurrent
                                    ? 'bg-[#F26522] border-[#F26522] text-white'
                                    : completed
                                      ? 'bg-[#16A34A]/15 border-[#16A34A] text-[#16A34A] dark:text-[#4ADE80]'
                                      : 'bg-[#F4F3EF] dark:bg-[#1A1E26] border-[#D1D5DB] dark:border-[#2D3340] text-[#9CA3AF]'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </div>
                              {idx < TIMELINE_STEPS.length - 1 && (
                                <div
                                  className={`w-px h-6 mt-1 ${
                                    idx < currentStage
                                      ? 'bg-[#16A34A]/50'
                                      : 'bg-[#E5E7EB] dark:bg-[#242934]'
                                  }`}
                                />
                              )}
                            </div>

                            <div className="pt-0.5 min-w-0">
                              <div
                                className={`text-xs font-semibold ${
                                  completed
                                    ? 'text-[#111318] dark:text-white'
                                    : 'text-[#9CA3AF] dark:text-[#6B7280]'
                                }`}
                              >
                                0{idx + 1}. {step.title}
                              </div>
                              <p
                                className={`text-[11px] mt-0.5 leading-snug ${
                                  completed
                                    ? 'text-[#4B5563] dark:text-[#B4BAC6]'
                                    : 'text-[#9CA3AF] dark:text-[#6B7280]'
                                }`}
                              >
                                {step.detail}
                              </p>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                </div>
              </div>
            </>
          ) : (
            /* Tab 2: IMEI & Warranty Authenticity Check */
            <div className="space-y-5">
              <form onSubmit={handleImeiSearch} className="space-y-3">
                <label
                  htmlFor="imei-verify-input"
                  className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB]"
                >
                  Verify AliGadgets Sealed IMEI, Serial Number &amp; Warranty Status
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="imei-verify-input"
                    type="text"
                    placeholder="Enter 15-digit IMEI or Mac Serial (e.g. 358914092817421)"
                    value={imeiInput}
                    onChange={(e) => {
                      setImeiInput(e.target.value);
                      if (imeiNotFound) setImeiNotFound(false);
                    }}
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm font-mono text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Verify Unit
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                    Sample Verified Units:
                  </span>
                  {IMEI_REGISTRY.map((entry) => (
                    <button
                      key={entry.serial}
                      type="button"
                      onClick={() => {
                        setImeiInput(entry.serial);
                        setImeiResult(entry);
                        setImeiNotFound(false);
                      }}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors cursor-pointer ${
                        imeiResult?.serial === entry.serial && !imeiNotFound
                          ? 'border-[#F26522] bg-[#F26522]/10 text-[#C84B0F] dark:text-[#FB7D42]'
                          : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                      }`}
                    >
                      {entry.serial}
                    </button>
                  ))}
                </div>
              </form>

              {imeiNotFound ? (
                <div className="p-6 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#181C24] text-center space-y-2">
                  <AlertCircle className="w-6 h-6 text-[#C84B0F] dark:text-[#FB7D42] mx-auto" />
                  <div className="text-sm font-semibold text-[#111318] dark:text-white">
                    No Dispatch Match Found
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] max-w-md mx-auto">
                    IMEI/Serial <span className="font-mono font-semibold">{imeiInput}</span> was not found in our sample registry. For purchases made at physical outlets, call Hotline 16789 with your invoice ID.
                  </p>
                </div>
              ) : (
                imeiResult && (
                  <div className="p-6 rounded-xl border border-[#16A34A]/30 bg-[#F0FDF4]/60 dark:bg-emerald-950/20 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authentic AliGadgets Dispatch Verified</span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#111318] dark:text-white">
                        SN/IMEI: {imeiResult.serial}
                      </span>
                    </div>

                    <div className="text-lg font-bold text-[#111318] dark:text-white">
                      {imeiResult.model}
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#16A34A]/20 text-xs">
                      <div>
                        <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Region / Batch</dt>
                        <dd className="font-medium text-[#111318] dark:text-[#F3F4F6] mt-0.5">
                          {imeiResult.edition}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Condition &amp; Inspection</dt>
                        <dd className="font-medium text-[#111318] dark:text-[#F3F4F6] mt-0.5">
                          {imeiResult.condition}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Warranty Coverage</dt>
                        <dd className="font-medium text-[#111318] dark:text-[#F3F4F6] mt-0.5">
                          {imeiResult.warrantyStatus}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#6B7280] dark:text-[#9CA3AF]">Coverage Valid Through</dt>
                        <dd className="font-mono font-semibold text-[#16A34A] dark:text-[#4ADE80] mt-0.5">
                          {imeiResult.expiresOn} · {imeiResult.outlet}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
