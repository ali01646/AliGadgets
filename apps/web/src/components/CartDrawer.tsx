'use client';

import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Truck,
  MapPin,
  CreditCard,
  ShoppingBag,
} from 'lucide-react';
import { formatBDT } from '../data/catalog';
import { createOrder } from '../services/ordersApi';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: string;
  variantLabel: string;
  colorName: string;
  extendedWarranty: boolean;
  unitPrice: number;
  quantity: number;
}

export interface OrderItemSummary {
  name: string;
  brand: string;
  variantLabel: string;
  colorName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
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
  stageIndex?: number;
  courierTrackingCode?: string;
  items?: OrderItemSummary[];
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onOrderComplete: (order: OrderRecord) => void;
  recentOrders: OrderRecord[];
  onTrackOrder: (orderId?: string) => void;
}

type DeliveryZone = 'dhaka' | 'outside' | 'pickup';
type PaymentMethod = 'cod' | 'bkash' | 'emi';

const DELIVERY_FEES: Record<DeliveryZone, { label: string; fee: number; eta: string }> = {
  dhaka: { label: 'Inside Dhaka Express', fee: 80, eta: 'Same-day / Next-day' },
  outside: { label: 'Outside Dhaka Courier', fee: 150, eta: '2–3 Working Days' },
  pickup: { label: 'Showroom Pickup (JFP / Bashundhara)', fee: 0, eta: 'Ready in 2 Hours' },
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderComplete,
  recentOrders,
  onTrackOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(
    null
  );
  const [couponError, setCouponError] = useState('');

  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('dhaka');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = items.length > 0 ? DELIVERY_FEES[deliveryZone].fee : 0;
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'ALI1000' || code === 'APEX1000') {
      setAppliedCoupon({ code, discount: 1000 });
      setCouponError('');
    } else if (code === 'EBL2500') {
      setAppliedCoupon({ code: 'EBL2500', discount: 2500 });
      setCouponError('');
    } else {
      setCouponError('Try ALI1000 (৳1,000 off) or EBL2500 (৳2,500 off)');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!customerName.trim() || phone.trim().length < 11 || !address.trim()) {
      setFormError('Please enter your full name, valid 11-digit BD mobile number, and address.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        deliveryMethod: DELIVERY_FEES[deliveryZone].label,
        paymentMethod:
          paymentMethod === 'cod'
            ? 'Cash on Delivery'
            : paymentMethod === 'bkash'
              ? 'bKash / Nagad Instant Pay'
              : 'Credit Card 0% EMI',
        total: grandTotal,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          brand: i.brand,
          variantLabel: i.variantLabel,
          colorName: i.colorName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      });

      setConfirmedOrder(order);
      onOrderComplete(order);
      onClearCart();
      setAppliedCoupon(null);
      setCouponInput('');
      setStep('confirmed');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to place your order right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseReset = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      onClick={handleCloseReset}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] h-full flex flex-col shadow-2xl border-l border-[#E5E7EB] dark:border-[#242934]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934]">
          <div>
            <h2 className="text-lg font-bold text-[#111318] dark:text-white">
              {step === 'cart'
                ? 'Your Shopping Bag'
                : step === 'checkout'
                  ? 'Express Checkout'
                  : 'Order Confirmed'}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              {step === 'cart' && `${items.reduce((s, i) => s + i.quantity, 0)} items selected`}
              {step === 'checkout' && 'Dhaka Same-Day Dispatch & Verified Warranty'}
              {step === 'confirmed' && confirmedOrder?.orderId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseReset}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="space-y-6 py-4">
              <div className="p-5 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800/60">
                <div className="flex items-center gap-2.5 text-[#15803D] dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{confirmedOrder.status}</span>
                </div>
                <p className="text-xs text-[#166534] dark:text-emerald-200/90 mt-2">
                  Thank you, {confirmedOrder.customerName}. Your order{' '}
                  <span className="font-mono font-bold">{confirmedOrder.orderId}</span> has been queued for IMEI verification and packaging.
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] dark:border-[#242934] p-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">Order ID</span>
                  <span className="font-mono font-semibold text-[#111318] dark:text-white">
                    {confirmedOrder.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">Phone</span>
                  <span className="font-mono text-[#111318] dark:text-white">{confirmedOrder.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">Delivery</span>
                  <span className="text-[#111318] dark:text-white text-right">{confirmedOrder.deliveryMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">Payment</span>
                  <span className="text-[#111318] dark:text-white">{confirmedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E5E7EB] dark:border-[#242934] font-bold">
                  <span>Total Amount</span>
                  <span className="font-mono tabular-nums text-[#C84B0F] dark:text-[#FB7D42]">
                    {formatBDT(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.orderId;
                    handleCloseReset();
                    onTrackOrder(id);
                  }}
                  className="flex-1 py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95414] transition-colors cursor-pointer"
                >
                  Track Live Status →
                </button>
                <button
                  type="button"
                  onClick={handleCloseReset}
                  className="flex-1 py-3 rounded-lg bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318] text-sm font-semibold hover:bg-[#232730] dark:hover:bg-white cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F3F4F6] dark:bg-[#1A1E26] text-[#6B7280] dark:text-[#9CA3AF] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-base font-semibold text-[#111318] dark:text-white">Your bag is empty</p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Explore flagship phones, MacBooks, and audio gear to add items.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onTrackOrder();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold text-[#111318] dark:text-white hover:border-[#F26522] transition-colors cursor-pointer"
              >
                <Truck className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Track Order or Verify IMEI</span>
              </button>

              {recentOrders.length > 0 && (
                <div className="mt-8 text-left border-t border-[#E5E7EB] dark:border-[#242934] pt-6">
                  <h3 className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-3">
                    Recent Orders on This Device
                  </h3>
                  <div className="space-y-2.5">
                    {recentOrders.slice(0, 3).map((ord) => (
                      <button
                        key={ord.orderId}
                        type="button"
                        onClick={() => {
                          onClose();
                          onTrackOrder(ord.orderId);
                        }}
                        className="w-full text-left p-3 rounded-lg border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#1A1E26] hover:border-[#F26522] transition-colors text-xs cursor-pointer"
                      >
                        <div className="flex items-center justify-between font-semibold text-[#111318] dark:text-white">
                          <span className="font-mono">{ord.orderId}</span>
                          <span className="font-mono tabular-nums text-[#C84B0F] dark:text-[#FB7D42]">
                            {formatBDT(ord.total)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                          <span>{ord.status} · {ord.createdAt}</span>
                          <span className="font-semibold text-[#C84B0F] dark:text-[#FB7D42]">Track →</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              <div className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
                {items.map((item) => (
                  <div key={item.key} className="py-4 first:pt-0 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{item.brand}</div>
                      <div className="text-sm font-semibold text-[#111318] dark:text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#4B5563] dark:text-[#B4BAC6] mt-0.5">
                        {item.variantLabel} · {item.colorName}
                        {item.extendedWarranty ? ' · +AG Care 24M' : ''}
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="inline-flex items-center border border-[#E5E7EB] dark:border-[#2A303D] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono tabular-nums font-bold text-[#111318] dark:text-white">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
                        {formatBDT(item.unitPrice)} ea
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="pt-4 border-t border-[#E5E7EB] dark:border-[#242934]">
                <label htmlFor="promo-code" className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5">
                  Promo / Bank Voucher Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    placeholder="Try ALI1000 or EBL2500"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-xs text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318] text-xs font-medium hover:bg-[#232730] dark:hover:bg-white cursor-pointer whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-[#C84B0F] dark:text-[#FB7D42] mt-1">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-[#16A34A] dark:text-[#4ADE80] mt-1 font-medium">
                    Applied {appliedCoupon.code}: -{formatBDT(appliedCoupon.discount)}
                  </p>
                )}
              </form>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-5">
              <div>
                <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Delivery Method
                </span>
                <div className="space-y-2">
                  {(Object.keys(DELIVERY_FEES) as DeliveryZone[]).map((zone) => {
                    const info = DELIVERY_FEES[zone];
                    const active = deliveryZone === zone;
                    return (
                      <button
                        key={zone}
                        type="button"
                        onClick={() => setDeliveryZone(zone)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15'
                            : 'border-[#E5E7EB] dark:border-[#242934] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {zone === 'pickup' ? (
                            <MapPin className="w-4 h-4 text-[#F26522]" />
                          ) : (
                            <Truck className="w-4 h-4 text-[#F26522]" />
                          )}
                          <div>
                            <div className="text-xs font-semibold text-[#111318] dark:text-white">
                              {info.label}
                            </div>
                            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{info.eta}</div>
                          </div>
                        </div>
                        <span className="text-xs font-mono tabular-nums font-semibold text-[#111318] dark:text-white">
                          {info.fee === 0 ? 'Free' : formatBDT(info.fee)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Payment Method
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cod' as PaymentMethod, label: 'Cash on Delivery' },
                    { id: 'bkash' as PaymentMethod, label: 'bKash / Nagad' },
                    { id: 'emi' as PaymentMethod, label: '0% Bank EMI' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-2.5 rounded-lg border text-xs font-medium text-center transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white'
                          : 'border-[#E5E7EB] dark:border-[#242934] text-[#374151] dark:text-[#D1D5DB] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label htmlFor="cust-name" className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    placeholder="e.g. Tanvir Ahmed"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  />
                </div>
                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                    Mobile Number (Bangladesh)
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm font-mono text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  />
                </div>
                <div>
                  <label htmlFor="cust-address" className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                    Delivery Address or Preferred Pickup Branch
                  </label>
                  <textarea
                    id="cust-address"
                    rows={2}
                    required
                    placeholder="House, Road, Area (e.g. Banani, Dhaka)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  />
                </div>
                {formError && <p className="text-xs text-[#DC2626] dark:text-red-400">{formError}</p>}
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-[#E5E7EB] dark:border-[#242934] px-6 py-4 bg-[#FAFAFA] dark:bg-[#0F1115] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#4B5563] dark:text-[#9CA3AF]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatBDT(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#16A34A] dark:text-[#4ADE80]">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">-{formatBDT(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B5563] dark:text-[#9CA3AF]">
                <span>Delivery ({DELIVERY_FEES[deliveryZone].label})</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? 'Free' : formatBDT(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#111318] dark:text-white pt-2 border-t border-[#E5E7EB] dark:border-[#242934]">
                <span>Payable Total</span>
                <span className="font-mono tabular-nums text-[#C84B0F] dark:text-[#FB7D42]">
                  {formatBDT(grandTotal)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95414] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#242934] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95414] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Placing Order...'
                      : `Confirm Order (${formatBDT(grandTotal)})`}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
