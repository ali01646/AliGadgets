'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  Tag,
  Sun,
  Moon,
  Heart,
} from 'lucide-react';
import {
  CategoryId,
  BrandName,
  Product,
  CategoryNode,
  BrandDirectoryEntry,
  formatBDT,
} from '../data/catalog';
import { AliGadgetsLogo } from './AliGadgetsLogo';
import { DeviceIllustration } from './DeviceIllustration';

interface EnterpriseHeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  totalBagCount: number;
  wishlistCount?: number;
  compareCount: number;
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  products: Product[];
  onOpenAdmin?: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenTracking: () => void;
  onSelectFilter: (opts: {
    category?: CategoryId;
    subCategoryId?: string;
    brand?: BrandName | 'All';
    hotDealsOnly?: boolean;
    searchQuery?: string;
  }) => void;
  onInspectProduct: (product: Product) => void;
}

type ActiveMenu = 'categories' | 'brands' | null;

export const EnterpriseHeader: React.FC<EnterpriseHeaderProps> = ({
  theme,
  onToggleTheme,
  totalBagCount,
  wishlistCount = 0,
  compareCount,
  categories,
  brands,
  products,
  onOpenAdmin,
  onOpenWishlist,
  onOpenCart,
  onOpenTracking,
  onSelectFilter,
  onInspectProduct,
}) => {
  const [showPromoBar, setShowPromoBar] = useState(true);
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<Exclude<CategoryId, 'all'>>(
    categories[0]?.id || 'phones-tablets'
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileExpandedCat, setMobileExpandedCat] = useState<string | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [predictiveQuery, setPredictiveQuery] = useState('');
  const [mobileSearchFocused, setMobileSearchFocused] = useState(false);

  const headerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const openMenu = (menu: ActiveMenu) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setActiveMenu(menu);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 140);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setSearchModalOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchModalOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchModalOpen]);

  useEffect(() => {
    if (!mobileDrawerOpen && !searchModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileDrawerOpen, searchModalOpen]);

  const activeCategoryNode =
    categories.find((c) => c.id === hoveredCategoryId) || categories[0] || null;
  const spotlightProduct = activeCategoryNode
    ? products.find((p) => p.id === activeCategoryNode.featuredProductId) ||
      products[0] ||
      null
    : null;

  // Predictive search matching across Brands, Sub-Categories, and Products
  const q = predictiveQuery.trim().toLowerCase();
  const matchedBrands = q
    ? brands.filter(
        (b) =>
          b.name.toLowerCase().includes(q) || b.specialty.toLowerCase().includes(q)
      ).slice(0, 4)
    : brands.slice(0, 5);

  const matchedSubCats = q
    ? categories.flatMap((c) =>
        c.subCategories
          .filter(
            (s) =>
              s.label.toLowerCase().includes(q) ||
              s.description.toLowerCase().includes(q)
          )
          .map((s) => ({ ...s, categoryId: c.id, categoryLabel: c.label }))
      ).slice(0, 4)
    : [];

  const matchedProducts = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subCategoryLabel.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
      ).slice(0, 6)
    : products.filter((p) => p.featured).slice(0, 4);

  const jumpToCatalog = (opts: {
    category?: CategoryId;
    subCategoryId?: string;
    brand?: BrandName | 'All';
    hotDealsOnly?: boolean;
    searchQuery?: string;
  }) => {
    onSelectFilter(opts);
    setActiveMenu(null);
    setMobileDrawerOpen(false);
    setSearchModalOpen(false);
    setMobileSearchFocused(false);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    jumpToCatalog({
      category: 'all',
      brand: 'All',
      searchQuery: predictiveQuery.trim(),
    });
  };

  return (
    <>
      {/* Slim Dismissible Utility & Announcement Bar (non-sticky) */}
      {showPromoBar && (
        <div className="bg-[#F4F3EF] dark:bg-[#161922] text-[#4B5563] dark:text-[#D1D5DB] text-xs border-b border-[#E5E7EB] dark:border-white/10 transition-colors">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <p className="truncate">
              0% Bank EMI up to 36 Months · Sealed IMEI Check · Promo Code{' '}
              <span className="font-mono font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                ALI1000
              </span>
            </p>
            <div className="flex items-center gap-3.5 shrink-0">
              <span className="hidden md:inline font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                Hotline: 16789
              </span>
              <button
                type="button"
                onClick={onOpenTracking}
                className="hidden sm:inline font-medium text-[#111318] dark:text-white hover:text-[#F26522] transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Order
              </button>
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline transition-colors cursor-pointer whitespace-nowrap"
                >
                  Admin Panel
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPromoBar(false)}
                aria-label="Dismiss announcement"
                className="p-1 text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Sticky Navigation Header */}
      <div
        ref={headerRef}
        className="sticky top-0 z-40 bg-white/95 dark:bg-[#0F1115]/95 backdrop-blur-md text-[#111318] dark:text-white border-b border-[#E5E7EB] dark:border-white/10 transition-colors"
        onMouseLeave={scheduleClose}
      >
        <header className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-6">
            {/* Left: Mobile Trigger + Custom AliGadgets Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 rounded-lg text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111318] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-white/10 cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <a href="#top" aria-label="AliGadgets Home" className="shrink-0">
                <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
              </a>
            </div>

          {/* Center: Enterprise Mega-Menu Triggers & Priority Navigation */}
          <nav
            aria-label="Enterprise Navigation"
            className="hidden lg:flex items-center gap-1 text-sm font-medium text-[#4B5563] dark:text-[#D1D5DB]"
          >
            <button
              type="button"
              onMouseEnter={() => openMenu('categories')}
              onClick={() =>
                setActiveMenu((prev) => (prev === 'categories' ? null : 'categories'))
              }
              aria-expanded={activeMenu === 'categories'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeMenu === 'categories'
                  ? 'bg-[#F3F2EE] dark:bg-white/10 text-[#111318] dark:text-white'
                  : 'hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-white/5'
              }`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  activeMenu === 'categories' ? 'rotate-180 text-[#F26522]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openMenu('brands')}
              onClick={() => setActiveMenu((prev) => (prev === 'brands' ? null : 'brands'))}
              aria-expanded={activeMenu === 'brands'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeMenu === 'brands'
                  ? 'bg-[#F3F2EE] dark:bg-white/10 text-[#111318] dark:text-white'
                  : 'hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-white/5'
              }`}
            >
              <span>Brands</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  activeMenu === 'brands' ? 'rotate-180 text-[#F26522]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => setActiveMenu(null)}
              onClick={() => jumpToCatalog({ category: 'all', brand: 'All', hotDealsOnly: true })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[#C84B0F] dark:text-[#FB7D42] hover:bg-[#F4F3EF] dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Hot Deals</span>
            </button>

            <a
              href="#compare"
              onMouseEnter={() => setActiveMenu(null)}
              className="px-3 py-2 rounded-lg hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              Compare ({compareCount})
            </a>

            <a
              href="#emi-exchange"
              onMouseEnter={() => setActiveMenu(null)}
              className="px-3 py-2 rounded-lg hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              EMI &amp; Trade-In
            </a>

            <a
              href="#branches"
              onMouseEnter={() => setActiveMenu(null)}
              className="px-3 py-2 rounded-lg hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
            >
              Outlets
            </a>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                setSearchModalOpen(true);
              }}
              aria-label="Search devices, brands, and categories"
              className="hidden md:inline-flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1D24] border border-[#E5E7EB] dark:border-white/10 text-xs text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[#F26522]" />
              <span className="lg:hidden xl:inline">Search...</span>
              <span className="hidden lg:inline xl:hidden">Search</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className="w-8.5 h-8.5 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg bg-[#F4F3EF] dark:bg-[#1A1D24] border border-[#E5E7EB] dark:border-white/10 text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#FB7D42]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                onOpenWishlist();
              }}
              aria-label={`Open wishlist (${wishlistCount} saved)`}
              title={`Wishlist (${wishlistCount})`}
              className="h-8.5 sm:h-9 px-2 sm:px-2.5 inline-flex items-center justify-center gap-1 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1D24] border border-[#E5E7EB] dark:border-white/10 text-xs font-semibold text-[#111318] dark:text-[#F3F4F6] hover:border-[#F26522] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Heart
                className={`w-4 h-4 shrink-0 ${
                  wishlistCount > 0
                    ? 'fill-[#F26522] text-[#F26522]'
                    : 'text-[#4B5563] dark:text-[#D1D5DB]'
                }`}
              />
              <span className="font-mono tabular-nums text-[11px]">
                ({wishlistCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                onOpenCart();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Bag</span>
              <span className="font-mono tabular-nums">({totalBagCount})</span>
            </button>
          </div>
          </div>

          {/* Mobile Dedicated Full-Width Search Row (stacked cleanly inside expanded mobile header) */}
          <div className="md:hidden pb-3 pt-0.5 relative">
            <form onSubmit={handleMobileSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 text-[#F26522] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                aria-label="Search phones, MacBooks, brands, and gadgets"
                placeholder="Search phones, MacBooks, brands..."
                value={predictiveQuery}
                onFocus={() => setMobileSearchFocused(true)}
                onBlur={() => {
                  window.setTimeout(() => setMobileSearchFocused(false), 180);
                }}
                onChange={(e) => setPredictiveQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-20 rounded-xl bg-[#F4F3EF] dark:bg-[#1A1D24] border border-[#E5E7EB] dark:border-white/15 text-sm text-[#111318] dark:text-white placeholder:text-[#6B7280] dark:placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#F26522] [&::-webkit-search-cancel-button]:hidden"
              />
              {predictiveQuery && (
                <button
                  type="button"
                  onClick={() => setPredictiveQuery('')}
                  aria-label="Clear mobile search"
                  className="absolute right-14 p-1.5 text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="absolute right-1.5 px-2.5 py-1.5 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Go
              </button>
            </form>

            {/* Mobile Live Predictive Results Dropdown */}
            {mobileSearchFocused && q.length > 0 && (
              <div className="absolute left-0 right-0 top-full -mt-1 z-50 rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] shadow-2xl max-h-[60vh] overflow-y-auto p-3.5 space-y-3">
                {matchedBrands.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {matchedBrands.map((b) => (
                      <button
                        key={b.name}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => jumpToCatalog({ category: 'all', brand: b.name })}
                        className="px-2.5 py-1 rounded-md border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold text-[#111318] dark:text-white cursor-pointer"
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                )}

                {matchedProducts.length === 0 ? (
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] py-1">
                    No matching gadgets found. Tap &ldquo;Go&rdquo; to search full catalog.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
                    {matchedProducts.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setMobileSearchFocused(false);
                          onInspectProduct(p);
                        }}
                        className="w-full py-2 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111318] dark:text-white truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                            {p.brand} · {p.subCategoryLabel}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-bold text-[#C84B0F] dark:text-[#FB7D42] shrink-0">
                          {formatBDT(p.variants[0].price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Desktop Mega-Menu Overlay Panel */}
        {activeMenu && (
          <div
            onMouseEnter={() => openMenu(activeMenu)}
            onMouseLeave={scheduleClose}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] border-b border-[#E5E7EB] dark:border-[#242934] shadow-2xl"
          >
            <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-7">
              {activeMenu === 'categories' ? (
                <div className="grid grid-cols-12 gap-8">
                  {/* Column 1: Primary Categories */}
                  <div className="col-span-3 border-r border-[#F1F1EE] dark:border-[#242934] pr-4 space-y-1 max-h-[68vh] overflow-y-auto">
                    <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] px-3 pb-2">
                      Product Categories ({categories.length})
                    </div>
                    {categories.map((cat) => {
                      const active = cat.id === hoveredCategoryId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setHoveredCategoryId(cat.id)}
                          onClick={() => jumpToCatalog({ category: cat.id, brand: 'All' })}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-left ${
                            active
                              ? 'bg-[#0F1115] dark:bg-[#F26522] text-white'
                              : 'text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F4F3EF] dark:hover:bg-[#1A1E26]'
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          <ChevronRight
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#F26522] dark:text-white' : 'text-[#9CA3AF]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Column 2: Sub-Categories & Category Brands */}
                  {activeCategoryNode && (
                  <div className="col-span-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-base font-bold text-[#111318] dark:text-white">
                            {activeCategoryNode.label}
                          </h3>
                          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                            {activeCategoryNode.tagline}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            jumpToCatalog({ category: activeCategoryNode.id, brand: 'All' })
                          }
                          className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          View All →
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 mt-4">
                        {activeCategoryNode.subCategories.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() =>
                              jumpToCatalog({
                                category: activeCategoryNode.id,
                                subCategoryId: sub.id,
                                brand: 'All',
                              })
                            }
                            className="p-3 rounded-xl border border-[#E5E7EB] dark:border-[#242934] hover:border-[#F26522] hover:bg-[#F26522]/[0.04] dark:hover:bg-[#F26522]/10 text-left transition-colors cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-[#111318] dark:text-white">
                              {sub.label}
                            </div>
                            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 line-clamp-1">
                              {sub.description}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#F1F1EE] dark:border-[#242934]">
                      <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                        Top Brands in {activeCategoryNode.label}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeCategoryNode.featuredBrands.map((brand) => (
                          <button
                            key={brand}
                            type="button"
                            onClick={() =>
                              jumpToCatalog({
                                category: activeCategoryNode.id,
                                brand,
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1E26] hover:bg-[#111318] dark:hover:bg-[#F26522] hover:text-white text-xs font-semibold text-[#111318] dark:text-[#F3F4F6] transition-colors cursor-pointer"
                          >
                            {brand}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  )}

                  {/* Column 3: Flagship Spotlight Card */}
                  {activeCategoryNode && spotlightProduct && (
                  <div className="col-span-4 bg-[#F8F8F6] dark:bg-[#1A1E26] rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] p-4 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-[#C84B0F] dark:text-[#FB7D42] mb-2">
                        Category Spotlight
                      </div>
                      <div
                        onClick={() => {
                          setActiveMenu(null);
                          onInspectProduct(spotlightProduct);
                        }}
                        className="aspect-[16/10] w-full rounded-lg overflow-hidden border border-[#EAEAE6] dark:border-[#242934] cursor-pointer mb-3"
                      >
                        <DeviceIllustration product={spotlightProduct} />
                      </div>
                      <div className="text-sm font-bold text-[#111318] dark:text-white">
                        {spotlightProduct.name}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 truncate">
                        {spotlightProduct.tagline}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5E7EB] dark:border-[#2A303D] flex items-center justify-between">
                      <span className="font-mono tabular-nums text-sm font-bold text-[#111318] dark:text-white">
                        {formatBDT(spotlightProduct.variants[0].price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onInspectProduct(spotlightProduct);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer"
                      >
                        <span>Inspect Specs</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  )}
                </div>
              ) : (
                /* Enterprise Brands & Brand-Category Matrix */
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-[#111318] dark:text-white">
                        Authorized Global Brands &amp; Product Lines
                      </h3>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                        Select any brand or jump straight into a brand&apos;s sub-category inventory.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToCatalog({ category: 'all', brand: 'All' })}
                      className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer"
                    >
                      View All Brands →
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-3.5 max-h-[65vh] overflow-y-auto pr-1">
                    {brands.map((entry) => (
                      <div
                        key={entry.name}
                        className="p-3.5 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#1A1E26] hover:bg-white dark:hover:bg-[#1F242E] hover:border-[#D1D5DB] dark:hover:border-[#343B4B] transition-colors flex flex-col justify-between gap-3"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              jumpToCatalog({ category: 'all', brand: entry.name })
                            }
                            className="text-sm font-bold text-[#111318] dark:text-white hover:text-[#F26522] transition-colors cursor-pointer text-left"
                          >
                            {entry.name}
                          </button>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                            {entry.origin}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#EFEFED] dark:border-[#2A303D]">
                          {entry.categories.map((cat) => (
                            <button
                              key={`${entry.name}-${cat.label}`}
                              type="button"
                              onClick={() =>
                                jumpToCatalog({
                                  category: cat.categoryId,
                                  subCategoryId: cat.subCategoryId,
                                  brand: entry.name,
                                })
                              }
                              className="text-[11px] font-medium text-[#374151] dark:text-[#D1D5DB] hover:text-[#C84B0F] dark:hover:text-[#FB7D42] hover:underline cursor-pointer"
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Predictive Enterprise Search Command Modal (⌘K) */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-xs pt-14 sm:pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search AliGadgets Catalog"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#E5E7EB] dark:border-[#242934]">
              <Search className="w-4 h-4 text-[#F26522] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                placeholder="Search brands (Apple, Marshall), categories (Drones, GaN), or models..."
                value={predictiveQuery}
                onChange={(e) => setPredictiveQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-[#111318] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label="Close search"
                className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#9CA3AF] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5 space-y-5">
              {/* Brand Matches */}
              {matchedBrands.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    {q ? 'Matching Brands' : 'Popular Brands'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {matchedBrands.map((b) => (
                      <button
                        key={b.name}
                        type="button"
                        onClick={() => jumpToCatalog({ category: 'all', brand: b.name })}
                        className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] text-xs font-semibold text-[#111318] dark:text-[#F3F4F6] cursor-pointer"
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sub-Category Matches */}
              {matchedSubCats.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                    Matching Sub-Categories
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matchedSubCats.map((sub) => (
                      <button
                        key={`${sub.categoryId}-${sub.id}`}
                        type="button"
                        onClick={() =>
                          jumpToCatalog({
                            category: sub.categoryId,
                            subCategoryId: sub.id,
                            brand: 'All',
                          })
                        }
                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8F8F6] dark:bg-[#1A1E26] hover:bg-[#EFEFED] dark:hover:bg-[#222732] text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#111318] dark:text-white">
                            {sub.label}
                          </div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                            in {sub.categoryLabel}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C84B0F] dark:text-[#FB7D42]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Matches */}
              <div>
                <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                  {q ? `Devices (${matchedProducts.length})` : 'Featured Flagships'}
                </div>
                {matchedProducts.length === 0 ? (
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] py-4">
                    No matching products found. Try searching iPhone, MacBook, Marshall, DJI, or Anker.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
                    {matchedProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchModalOpen(false);
                          onInspectProduct(p);
                        }}
                        className="w-full py-2.5 flex items-center justify-between gap-4 hover:bg-[#FAFAFA] dark:hover:bg-[#1A1E26] px-2 rounded-lg text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111318] dark:text-white truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                            {p.brand} · {p.subCategoryLabel} · {p.status}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs font-bold text-[#C84B0F] dark:text-[#FB7D42] shrink-0">
                          {formatBDT(p.variants[0].price)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Enterprise Accordion Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 h-dvh z-50 lg:hidden flex bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-full max-w-xs h-full max-h-dvh bg-white dark:bg-[#0F1115] text-[#111318] dark:text-white flex flex-col overflow-hidden border-r border-[#E5E7EB] dark:border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#0F1115]">
              <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                  className="p-1.5 rounded-lg text-[#4B5563] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-white/10 cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-[#FB7D42]" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 pb-12 space-y-6">
              <div>
                <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
                  Browse Categories
                </div>
                <div className="space-y-1">
                  {categories.map((cat) => {
                    const expanded = mobileExpandedCat === cat.id;
                    return (
                      <div key={cat.id} className="border-b border-[#E5E7EB] dark:border-white/10 pb-1">
                        <button
                          type="button"
                          onClick={() =>
                            setMobileExpandedCat(expanded ? null : cat.id)
                          }
                          className="w-full flex items-center justify-between py-2.5 text-sm font-medium text-[#111318] dark:text-white cursor-pointer"
                        >
                          <span>{cat.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              expanded ? 'rotate-180 text-[#F26522]' : 'text-[#6B7280] dark:text-[#9CA3AF]'
                            }`}
                          />
                        </button>
                        {expanded && (
                          <div className="pl-3 pb-2 space-y-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                jumpToCatalog({ category: cat.id, brand: 'All' })
                              }
                              className="block text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] py-1 cursor-pointer"
                            >
                              All {cat.label} →
                            </button>
                            {cat.subCategories.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() =>
                                  jumpToCatalog({
                                    category: cat.id,
                                    subCategoryId: sub.id,
                                    brand: 'All',
                                  })
                                }
                                className="block text-xs text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111318] dark:hover:text-white py-1 cursor-pointer"
                              >
                                {sub.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2.5">
                  Top Brands
                </div>
                <div className="flex flex-wrap gap-2">
                  {brands.map((b) => (
                    <button
                      key={b.name}
                      type="button"
                      onClick={() => jumpToCatalog({ category: 'all', brand: b.name })}
                      className="px-2.5 py-1.5 rounded-md bg-[#F4F3EF] dark:bg-white/10 text-xs font-medium text-[#111318] dark:text-white hover:bg-[#F26522] hover:text-white cursor-pointer"
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E5E7EB] dark:border-white/10 text-sm">
                <button
                  type="button"
                  onClick={() =>
                    jumpToCatalog({ category: 'all', brand: 'All', hotDealsOnly: true })
                  }
                  className="block w-full text-left py-2 font-semibold text-[#C84B0F] dark:text-[#FB7D42] cursor-pointer"
                >
                  Hot Deals
                </button>
                <a
                  href="#compare"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block py-2 text-[#4B5563] dark:text-[#D1D5DB]"
                >
                  Compare Devices ({compareCount})
                </a>
                <a
                  href="#emi-exchange"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block py-2 text-[#4B5563] dark:text-[#D1D5DB]"
                >
                  EMI &amp; Trade-In Desk
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenWishlist();
                  }}
                  className="flex items-center justify-between w-full text-left py-2 font-medium text-[#111318] dark:text-white hover:text-[#F26522] cursor-pointer"
                >
                  <span>Saved Wishlist</span>
                  <span className="font-mono text-xs text-[#C84B0F] dark:text-[#FB7D42]">
                    ({wishlistCount})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenTracking();
                  }}
                  className="block w-full text-left py-2 font-medium text-[#111318] dark:text-white hover:text-[#F26522] cursor-pointer"
                >
                  Track Order &amp; IMEI
                </button>
                <a
                  href="#branches"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="block py-2 text-[#4B5563] dark:text-[#D1D5DB]"
                >
                  Showrooms &amp; AG Care
                </a>
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onOpenAdmin();
                    }}
                    className="block w-full text-left py-2 font-semibold text-[#C84B0F] dark:text-[#FB7D42] cursor-pointer"
                  >
                    Admin &amp; Staff Console
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
