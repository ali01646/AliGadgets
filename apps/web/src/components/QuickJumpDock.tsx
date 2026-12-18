'use client';

import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, X, ArrowUp, ChevronRight, Tag, CreditCard, RefreshCw, Clock } from 'lucide-react';
import { CategoryId, BrandName, CategoryNode, Product } from '../data/catalog';

export type PriceRangeId = 'all' | 'under-20k' | '20k-80k' | '80k-150k' | '150k-plus';

export const PRICE_RANGES: { id: PriceRangeId; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'Any Budget', shortLabel: 'All Prices' },
  { id: 'under-20k', label: 'Under ৳20,000', shortLabel: '< ৳20k' },
  { id: '20k-80k', label: '৳20,000 – ৳80,000', shortLabel: '৳20k–৳80k' },
  { id: '80k-150k', label: '৳80,000 – ৳150,000', shortLabel: '৳80k–৳150k' },
  { id: '150k-plus', label: 'Above ৳150,000', shortLabel: '৳150k+' },
];

interface QuickJumpDockProps {
  activeCategory: CategoryId;
  activePriceRange: PriceRangeId;
  hotDealsOnly: boolean;
  emiZeroOnly: boolean;
  renewOnly: boolean;
  preOrderOnly: boolean;
  categories: CategoryNode[];
  products: Product[];
  onQuickSelectCategory: (categoryId: CategoryId) => void;
  onQuickSelectBudget: (range: PriceRangeId) => void;
  onQuickToggleDeals: () => void;
  onQuickToggleEmi: () => void;
  onQuickToggleRenew: () => void;
  onQuickTogglePreOrder: () => void;
  onQuickSelectBrand: (brand: BrandName) => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenTracking: () => void;
}

export const QuickJumpDock: React.FC<QuickJumpDockProps> = ({
  activeCategory,
  activePriceRange,
  hotDealsOnly,
  emiZeroOnly,
  renewOnly,
  preOrderOnly,
  categories,
  products,
  onQuickSelectCategory,
  onQuickSelectBudget,
  onQuickToggleDeals,
  onQuickToggleEmi,
  onQuickToggleRenew,
  onQuickTogglePreOrder,
  onQuickSelectBrand,
  onScrollToSection,
  onOpenTracking,
}) => {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-30">
      {open && (
        <div
          role="dialog"
          aria-label="Quick Category and Filter Navigator"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[360px] max-h-[76vh] overflow-y-auto rounded-2xl border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] shadow-2xl p-4 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#F1F1EE] dark:border-[#242934] pb-2.5">
            <div>
              <div className="text-xs font-bold text-[#111318] dark:text-white">
                Quick Finder &amp; Jump
              </div>
              <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                Filter products &amp; scroll straight to results
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quick navigator"
              className="p-1 rounded-lg text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1F242E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Categories */}
          <div>
            <div className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              Jump by Category ({categories.length})
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onQuickSelectCategory('all');
                  setOpen(false);
                }}
                className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  activeCategory === 'all'
                    ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white'
                    : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                }`}
              >
                <span className="truncate">All Devices</span>
                <span className="font-mono tabular-nums text-[10px] opacity-80">
                  {products.length}
                </span>
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.id).length;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onQuickSelectCategory(cat.id);
                      setOpen(false);
                    }}
                    className={`flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer text-left ${
                      active
                        ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white'
                        : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                    }`}
                  >
                    <span className="truncate">{cat.label}</span>
                    <span className="font-mono tabular-nums text-[10px] opacity-80 shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Budget Ranges */}
          <div>
            <div className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              Filter by Budget (BDT)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRICE_RANGES.filter((r) => r.id !== 'all').map((range) => {
                const active = activePriceRange === range.id;
                return (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => {
                      onQuickSelectBudget(active ? 'all' : range.id);
                      setOpen(false);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#F26522] bg-[#F26522] text-white'
                        : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                    }`}
                  >
                    {range.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fast Presets & Top Brands */}
          <div>
            <div className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
              Quick Filters &amp; Brands
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onQuickToggleDeals();
                  setOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  hotDealsOnly
                    ? 'border-[#F26522] bg-[#F26522] text-white'
                    : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#C84B0F] dark:text-[#FB7D42] hover:border-[#F26522]'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>Hot Deals</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onQuickToggleRenew();
                  setOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  renewOnly
                    ? 'border-[#16A34A] bg-[#16A34A] text-white'
                    : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#16A34A] dark:text-[#4ADE80] hover:border-[#16A34A]'
                }`}
              >
                <RefreshCw className="w-3 h-3" />
                <span>ReNew Used</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onQuickTogglePreOrder();
                  setOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  preOrderOnly
                    ? 'border-[#F26522] bg-[#F26522] text-white'
                    : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                }`}
              >
                <Clock className="w-3 h-3" />
                <span>Pre-Order</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onQuickToggleEmi();
                  setOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                  emiZeroOnly
                    ? 'border-[#F26522] bg-[#F26522] text-white'
                    : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                }`}
              >
                <CreditCard className="w-3 h-3" />
                <span>0% EMI</span>
              </button>
              {(['Apple', 'Samsung', 'Xiaomi', 'Asus', 'Sony', 'DJI'] as BrandName[]).map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => {
                    onQuickSelectBrand(brand);
                    setOpen(false);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-medium text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522] cursor-pointer"
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Section Shortcuts */}
          <div className="pt-2.5 border-t border-[#F1F1EE] dark:border-[#242934] flex items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'catalog', label: 'Catalog' },
                { id: 'compare', label: 'Compare' },
                { id: 'emi-exchange', label: 'EMI & Cardless' },
                { id: 'branches', label: 'Outlets & B2B' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    onScrollToSection(sec.id);
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-0.5 font-medium text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#C84B0F] dark:hover:text-[#FB7D42] cursor-pointer"
                >
                  <span>{sec.label}</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onOpenTracking();
                  setOpen(false);
                }}
                className="inline-flex items-center gap-0.5 font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer"
              >
                <span>Track Order</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setOpen(false);
              }}
              aria-label="Scroll to top"
              className="p-1.5 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-white hover:bg-[#F26522] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Quick Categories & Filters"
          title="Quick Categories & Filters"
          className={`group w-11 h-11 inline-flex items-center justify-center rounded-xl shadow-lg border transition-colors cursor-pointer ${
            open
              ? 'bg-[#F26522] border-[#F26522] text-white'
              : 'bg-white dark:bg-[#1F242E] border-[#E5E7EB] dark:border-[#343B4B] text-[#C84B0F] dark:text-[#FB7D42] hover:bg-[#F26522] hover:border-[#F26522] hover:text-white'
          }`}
        >
          {open ? (
            <X className="w-4.5 h-4.5" />
          ) : (
            <SlidersHorizontal className="w-4.5 h-4.5 transition-transform group-hover:scale-105" />
          )}
        </button>
      </div>
    </div>
  );
};
