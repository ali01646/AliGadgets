'use client';

import React, { useEffect } from 'react';
import {
  X,
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { Product, formatBDT } from '../data/catalog';
import { DeviceIllustration } from './DeviceIllustration';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onAddToBag: (product: Product) => void;
  onAddAllToBag: (products: Product[]) => void;
  onInspectProduct: (product: Product) => void;
  onFilterCatalogByWishlist: () => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  onClose,
  products,
  onRemoveItem,
  onClearAll,
  onAddToBag,
  onAddAllToBag,
  onInspectProduct,
  onFilterCatalogByWishlist,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalEstimated = products.reduce(
    (sum, p) => sum + (p.variants[0]?.price ?? 0),
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] h-full flex flex-col shadow-2xl border-l border-[#E5E7EB] dark:border-[#242934]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFF3ED] dark:bg-[#2B1810] flex items-center justify-center text-[#F26522] shrink-0">
              <Heart className={`w-4.5 h-4.5 ${products.length > 0 ? 'fill-[#F26522]' : ''}`} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111318] dark:text-white leading-tight">
                Your Wishlist
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                {products.length === 0
                  ? 'Save devices to compare or order later'
                  : `${products.length} saved ${products.length === 1 ? 'device' : 'devices'}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {products.length === 0 ? (
            <div className="text-center py-14 space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F4F3EF] dark:bg-[#1E222B] flex items-center justify-center mx-auto text-[#6B7280] dark:text-[#9CA3AF]">
                <Heart className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#111318] dark:text-white">
                  Your wishlist is empty
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] max-w-xs mx-auto">
                  Tap the heart button on any product card or detail view to keep your favorite gadgets handy here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <span>Browse Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {products.map((product) => {
                const startVariant = product.variants[0];
                const statusColor =
                  product.status === 'In Stock'
                    ? 'text-[#15803D] dark:text-emerald-400 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/50'
                    : product.status === 'Limited Stock'
                      ? 'text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800/50'
                      : 'text-[#C84B0F] dark:text-[#FB7D42] bg-[#FFF3ED] dark:bg-[#2B1810] border-[#FED7AA] dark:border-[#9A3412]/50';

                return (
                  <div
                    key={product.id}
                    className="p-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#1A1E26] flex gap-3.5 items-start"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectProduct(product);
                      }}
                      aria-label={`Inspect ${product.name}`}
                      className="w-22 h-18 rounded-lg overflow-hidden border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] shrink-0 cursor-pointer"
                    >
                      <DeviceIllustration product={product} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                              {product.brand}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${statusColor}`}
                            >
                              {product.status}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectProduct(product);
                            }}
                            className="text-sm font-bold text-[#111318] dark:text-white hover:text-[#F26522] transition-colors truncate block text-left mt-0.5 cursor-pointer"
                          >
                            {product.name}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          title="Remove from Wishlist"
                          className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-[#DC2626] hover:bg-white dark:hover:bg-[#13161C] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono tabular-nums text-sm font-bold text-[#C84B0F] dark:text-[#FB7D42]">
                          {formatBDT(startVariant?.price ?? 0)}
                        </span>
                        {startVariant?.label && (
                          <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                            {startVariant.label}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddToBag(product)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onInspectProduct(product);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] hover:border-[#111318] dark:hover:border-white/40 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          View Specs
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {products.length > 0 && (
          <div className="border-t border-[#E5E7EB] dark:border-[#242934] px-6 py-4 bg-[#FAFAFA] dark:bg-[#0F1115] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4B5563] dark:text-[#9CA3AF]">
                Estimated Wishlist Total ({products.length}{' '}
                {products.length === 1 ? 'item' : 'items'})
              </span>
              <span className="font-mono tabular-nums text-sm font-bold text-[#111318] dark:text-white">
                {formatBDT(totalEstimated)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onClearAll}
                className="px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-xs font-semibold text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#DC2626] hover:border-[#FECACA] transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  onFilterCatalogByWishlist();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-xs font-semibold text-[#111318] dark:text-white hover:border-[#F26522] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Filter Grid</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddAllToBag(products);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F26522] text-white text-xs sm:text-sm font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add All to Bag</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
