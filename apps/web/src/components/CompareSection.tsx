'use client';

import React, { useState } from 'react';
import { X, Plus, ShoppingBag, ArrowLeftRight } from 'lucide-react';
import { Product, formatBDT } from '../data/catalog';
import { DeviceIllustration } from './DeviceIllustration';

interface CompareSectionProps {
  compareIds: string[];
  products: Product[];
  onSetCompareIds: React.Dispatch<React.SetStateAction<string[]>>;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const SPEC_ROWS: { key: keyof Product['specs']; label: string }[] = [
  { key: 'display', label: 'Display' },
  { key: 'chipset', label: 'Processor' },
  { key: 'camera', label: 'Camera' },
  { key: 'battery', label: 'Battery' },
  { key: 'connectivity', label: 'Connectivity' },
  { key: 'weight', label: 'Weight' },
];

export const CompareSection: React.FC<CompareSectionProps> = ({
  compareIds,
  products,
  onSetCompareIds,
  onInspectProduct,
  onQuickAdd,
}) => {
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const selectedProducts = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleReplaceAtSlot = (slotIndex: number, newId: string) => {
    onSetCompareIds((prev) => {
      const next = [...prev];
      if (!newId) {
        next.splice(slotIndex, 1);
      } else {
        next[slotIndex] = newId;
      }
      return Array.from(new Set(next));
    });
  };

  const handleAddSlot = () => {
    const candidate = products.find((p) => !compareIds.includes(p.id));
    if (candidate) {
      onSetCompareIds((prev) => [...prev, candidate.id].slice(0, 3));
    }
  };

  return (
    <section
      id="compare"
      className="scroll-mt-16 py-12 sm:py-16 border-t border-[#E5E7EB] dark:border-[#242934] bg-white dark:bg-[#0F1115] transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#C84B0F] dark:text-[#FB7D42] mb-2">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Side-by-Side Specification Workbench</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111318] dark:text-[#F3F4F6]">
              Compare Flagship Hardware
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1 max-w-xl">
              Evaluate display technology, silicon, camera optics, warranty terms, and BDT pricing side-by-side.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setDifferencesOnly((d) => !d)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                differencesOnly
                  ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318] border-[#111318] dark:border-[#F3F4F6]'
                  : 'bg-white dark:bg-[#13161C] text-[#374151] dark:text-[#D1D5DB] border-[#E5E7EB] dark:border-[#2A303D]'
              }`}
            >
              {differencesOnly ? 'Showing Differences' : 'Highlight Differences'}
            </button>
            {selectedProducts.length < 3 && (
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#F26522] text-white hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Device</span>
              </button>
            )}
          </div>
        </div>

        {/* Fully Responsive Grid Layout (No horizontal table scroll on mobile/tablet) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          {selectedProducts.map((product, idx) => (
            <div
              key={product.id}
              className="rounded-2xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#13161C] p-4 sm:p-5 flex flex-col justify-between shadow-xs transition-all hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <select
                    aria-label={`Select device ${idx + 1} to compare`}
                    value={product.id}
                    onChange={(e) => handleReplaceAtSlot(idx, e.target.value)}
                    className="w-full text-xs font-medium bg-white dark:bg-[#1A1E26] border border-[#E5E7EB] dark:border-[#2A303D] rounded-lg px-2.5 py-2 text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  >
                    {products.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        disabled={p.id !== product.id && compareIds.includes(p.id)}
                      >
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {selectedProducts.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleReplaceAtSlot(idx, '')}
                      aria-label={`Remove ${product.name}`}
                      className="p-2 rounded-lg text-[#6B7280] dark:text-[#9CA3AF] hover:text-red-500 hover:bg-white dark:hover:bg-[#1A1E26] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div
                  onClick={() => onInspectProduct(product)}
                  className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#EAEAE6] dark:border-[#242934] mb-3 bg-white dark:bg-[#0F1115] cursor-pointer flex items-center justify-center"
                >
                  <DeviceIllustration product={product} />
                </div>

                <div className="text-base font-bold text-[#111318] dark:text-white truncate">
                  {product.name}
                </div>
                <div className="text-lg font-mono tabular-nums font-extrabold text-[#C84B0F] dark:text-[#FB7D42] mt-0.5">
                  {formatBDT(product.variants[0].price)}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#242934] space-y-3 text-xs">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[#6B7280] dark:text-[#9CA3AF] shrink-0 font-medium">Warranty</span>
                    <span className="text-right text-[#111318] dark:text-[#E5E7EB] font-medium">{product.warrantySummary}</span>
                  </div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[#6B7280] dark:text-[#9CA3AF] shrink-0 font-medium">6-Mo 0% EMI</span>
                    <span className="font-mono tabular-nums text-[#111318] dark:text-[#E5E7EB]">
                      {product.emiZeroEligible ? `${formatBDT(Math.round(product.variants[0].price / 6))}/mo` : 'Standard Rate'}
                    </span>
                  </div>

                  {SPEC_ROWS.map((row) => {
                    const val = product.specs[row.key];
                    return (
                      <div key={row.key} className="flex justify-between items-start gap-3 pt-1.5 border-t border-[#F1F1EE] dark:border-[#202530]">
                        <span className="text-[#6B7280] dark:text-[#9CA3AF] shrink-0 font-medium">{row.label}</span>
                        <span className="text-right text-[#1F2937] dark:text-[#D1D5DB]">{val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5E7EB] dark:border-[#242934] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onQuickAdd(product)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522] cursor-pointer whitespace-nowrap"
                >
                  Specs
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
