'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  CreditCard,
  ArrowLeftRight,
  Heart,
  Check,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { Product, formatBDT } from '../data/catalog';
import { DeviceIllustration } from './DeviceIllustration';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variantIndex: number,
    colorName: string,
    extendedWarranty: boolean,
    openDrawer?: boolean
  ) => void;
  onToggleCompare: (productId: string) => void;
  isCompared: boolean;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onJumpToExchange: (productId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onToggleCompare,
  isCompared,
  isWishlisted,
  onToggleWishlist,
  onJumpToExchange,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [extendedWarranty, setExtendedWarranty] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setSelectedColorIdx(0);
    setExtendedWarranty(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];
  const warrantyAddon = extendedWarranty ? 4500 : 0;
  const finalPrice = activeVariant.price + warrantyAddon;
  const monthlyEmi36 = Math.round(finalPrice / 36);
  const monthlyEmi6Zero = Math.round(finalPrice / 6);
  const savings =
    activeVariant.regularPrice && activeVariant.regularPrice > activeVariant.price
      ? activeVariant.regularPrice - activeVariant.price
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#13161C] rounded-2xl shadow-2xl border border-[#E5E7EB] dark:border-[#242934]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="sticky top-4 float-right mr-4 mt-4 z-10 w-10 h-10 rounded-full bg-white/90 dark:bg-[#1A1E26]/90 border border-[#E5E7EB] dark:border-[#2D3340] flex items-center justify-center text-[#111318] dark:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#242934] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 md:p-8">
          {/* Left Column: Visual Showcase & Quick Highlights */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#EAEAE6] dark:border-[#242934] bg-[#F3F2EE] dark:bg-[#181C24]">
              <DeviceIllustration
                product={product}
                activeColorHex={activeColor?.hex}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-[#4B5563] dark:text-[#B4BAC6]">
              <div className="p-3.5 rounded-xl bg-[#F8F8F6] dark:bg-[#1A1E26] border border-[#EAEAE6] dark:border-[#242934]">
                <div className="flex items-center gap-2 font-semibold text-[#111318] dark:text-white mb-1">
                  <ShieldCheck className="w-4 h-4 text-[#F26522]" />
                  <span>Verified Warranty</span>
                </div>
                <p>{product.warrantySummary}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F8F6] dark:bg-[#1A1E26] border border-[#EAEAE6] dark:border-[#242934]">
                <div className="flex items-center gap-2 font-semibold text-[#111318] dark:text-white mb-1">
                  <CreditCard className="w-4 h-4 text-[#F26522]" />
                  <span>Flexible EMI</span>
                </div>
                <p>
                  From <span className="font-mono tabular-nums font-semibold text-[#111318] dark:text-white">{formatBDT(monthlyEmi36)}/mo</span> (36 mos)
                </p>
              </div>
            </div>

            {/* Technical Specifications */}
            <div className="border-t border-[#E5E7EB] dark:border-[#242934] pt-5">
              <h3 className="text-sm font-semibold text-[#111318] dark:text-white mb-3">
                Hardware Specifications
              </h3>
              <dl className="divide-y divide-[#F1F1EE] dark:divide-[#242934] text-sm">
                {[
                  ['Display', product.specs.display],
                  ['Processor', product.specs.chipset],
                  ['Camera / Audio', product.specs.camera],
                  ['Battery', product.specs.battery],
                  ['Connectivity', product.specs.connectivity],
                  ['Build & Weight', product.specs.weight],
                ].map(([label, val]) => (
                  <div key={label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#6B7280] dark:text-[#9CA3AF] shrink-0">{label}</dt>
                    <dd className="text-[#111318] dark:text-[#F3F4F6] font-medium text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              <span className="font-semibold text-[#111318] dark:text-white">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  product.condition === 'Certified Pre-Owned'
                    ? 'font-semibold text-[#16A34A] dark:text-[#4ADE80]'
                    : ''
                }
              >
                {product.condition === 'Certified Pre-Owned' ? 'AliGadgets ReNew (Pre-Owned)' : product.condition}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  product.status === 'Pre-Order'
                    ? 'font-semibold text-[#C84B0F] dark:text-[#FB7D42]'
                    : ''
                }
              >
                {product.status}
              </span>
              {product.emiZeroEligible && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C84B0F] dark:text-[#FB7D42] font-medium">0% EMI Eligible</span>
                </>
              )}
            </div>

            <h2
              id="pdp-title"
              className="text-2xl md:text-3xl font-bold tracking-tight text-[#111318] dark:text-white"
            >
              {product.name}
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">{product.tagline}</p>

            {product.condition === 'Certified Pre-Owned' && product.batteryHealthNote && (
              <div className="mt-3.5 p-3 rounded-xl bg-[#16A34A]/8 dark:bg-[#4ADE80]/10 border border-[#16A34A]/25 dark:border-[#4ADE80]/25 text-xs text-[#111318] dark:text-[#E5E7EB]">
                <span className="font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                  ReNew 42-Point Lab Verified:
                </span>{' '}
                {product.batteryHealthNote}
              </div>
            )}

            {/* Price Block */}
            <div className="mt-5 pb-5 border-b border-[#E5E7EB] dark:border-[#242934]">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#111318] dark:text-white">
                  {formatBDT(finalPrice)}
                </span>
                {activeVariant.regularPrice && (
                  <span className="text-base font-mono tabular-nums text-[#9CA3AF] dark:text-[#6B7280] line-through">
                    {formatBDT(activeVariant.regularPrice + warrantyAddon)}
                  </span>
                )}
                {savings > 0 && (
                  <span className="text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                    Save {formatBDT(savings)}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1.5">
                {product.emiZeroEligible
                  ? `0% Interest for 6 months at ${formatBDT(monthlyEmi6Zero)}/mo · Up to 36 months across 31 partner banks or Cardless EMI`
                  : `Bank & Cardless EMI available from ${formatBDT(monthlyEmi36)}/mo`}
              </p>
            </div>

            {/* Color Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm mb-2.5">
                <span className="font-medium text-[#111318] dark:text-white">Finish</span>
                <span className="text-[#6B7280] dark:text-[#9CA3AF]">{activeColor?.name}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c, idx) => {
                  const selected = idx === selectedColorIdx;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selected
                          ? 'border-[#111318] dark:border-[#FB7D42] bg-[#F8F8F6] dark:bg-[#1A1E26] text-[#111318] dark:text-white'
                          : 'border-[#E5E7EB] dark:border-[#242934] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variant / Storage Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm mb-2.5">
                <span className="font-medium text-[#111318] dark:text-white">Storage & Region Variant</span>
                <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {product.condition === 'Certified Pre-Owned'
                    ? '42-Point Certified ReNew'
                    : 'Sealed Authentic Unit'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((v, idx) => {
                  const selected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15 text-[#111318] dark:text-white'
                          : 'border-[#E5E7EB] dark:border-[#242934] text-[#374151] dark:text-[#D1D5DB] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                      }`}
                    >
                      <span className="text-xs font-medium truncate pr-2">{v.label}</span>
                      <span className="text-xs font-mono tabular-nums font-semibold shrink-0">
                        {formatBDT(v.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AG Care Protection Add-on */}
            <div className="mt-5">
              <span className="block text-sm font-medium text-[#111318] dark:text-white mb-2">
                Warranty & AG Care Coverage
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setExtendedWarranty(false)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    !extendedWarranty
                      ? 'border-[#111318] dark:border-[#F3F4F6] bg-[#F8F8F6] dark:bg-[#1A1E26]'
                      : 'border-[#E5E7EB] dark:border-[#242934] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#111318] dark:text-white">
                    <span>Standard Coverage</span>
                    <span>Included</span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">{product.warrantySummary}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setExtendedWarranty(true)}
                  className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                    extendedWarranty
                      ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15'
                      : 'border-[#E5E7EB] dark:border-[#242934] hover:border-[#9CA3AF] dark:hover:border-[#3E4656]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#111318] dark:text-white">
                    <span>AG Care+ 24 Months</span>
                    <span className="font-mono tabular-nums text-[#C84B0F] dark:text-[#FB7D42]">+৳4,500</span>
                  </div>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    Priority screen & battery care at Jamuna / Bashundhara
                  </p>
                </button>
              </div>
            </div>

            <p className="text-sm text-[#4B5563] dark:text-[#B4BAC6] leading-relaxed mt-5">
              {product.description}
            </p>

            {/* Primary Actions */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariantIdx, activeColor.name, extendedWarranty, false);
                }}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318] text-sm font-semibold hover:bg-[#232730] dark:hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariantIdx, activeColor.name, extendedWarranty, true);
                  onClose();
                }}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4" />
                <span>{product.status === 'Pre-Order' ? 'Reserve Pre-Order' : 'Buy Now'}</span>
              </button>
            </div>

            {/* Secondary Utility Actions */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1F1EE] dark:border-[#242934]">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#F26522] text-[#F26522]' : ''
                    }`}
                  />
                  <span>{isWishlisted ? 'Saved' : 'Save to Wishlist'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCompare(product.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  {isCompared ? (
                    <Check className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                  ) : (
                    <ArrowLeftRight className="w-4 h-4" />
                  )}
                  <span>{isCompared ? 'In Compare List' : 'Compare Specs'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToExchange(product.id);
                }}
                className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer"
              >
                Calculate Trade-In Discount →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
