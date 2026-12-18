'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  Heart,
  ArrowLeftRight,
  Check,
  ShieldCheck,
  CreditCard,
  Truck,
  RefreshCw,
  X,
  SlidersHorizontal,
  Sun,
  Moon,
  LayoutGrid,
  Layers,
  Tag,
  ArrowDown,
  ArrowUp,
  Clock,
} from 'lucide-react';
import {
  HERO_IMAGE,
  ALIGADGETS_PRIORITIES,
  CategoryId,
  BrandName,
  Product,
  CategoryNode,
  BrandDirectoryEntry,
  formatBDT,
} from './data/catalog';
import { EnterpriseHeader } from './components/EnterpriseHeader';
import { DeviceIllustration } from './components/DeviceIllustration';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CompareSection } from './components/CompareSection';
import { EmiExchangeTools } from './components/EmiExchangeTools';
import { CartDrawer, CartItem, OrderRecord } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { BranchesAndGuides } from './components/BranchesAndGuides';
import { QuickJumpDock, PriceRangeId, PRICE_RANGES } from './components/QuickJumpDock';
import { SiteFooter } from './components/SiteFooter';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { fetchCatalog, type CatalogSnapshot } from './services/catalogApi';
import { trackOrder } from './services/ordersApi';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

const STORAGE_KEYS = {
  CART: 'aligadgets_cart_v1',
  WISHLIST: 'aligadgets_wishlist_v1',
  COMPARE: 'aligadgets_compare_v1',
  ORDERS: 'aligadgets_orders_v1',
  THEME: 'aligadgets_theme_v1',
};

const DEFAULT_COMPARE_IDS = ['iphone-16-pro-max', 'galaxy-s25-ultra', 'pixel-9-pro-xl'];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App({
  initialCatalog = null,
}: {
  initialCatalog?: CatalogSnapshot | null;
}) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [hydrated, setHydrated] = useState(false);

  // Catalog filters & view mode
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeSubCategory, setActiveSubCategory] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<BrandName | 'All'>('All');
  const [priceRange, setPriceRange] = useState<PriceRangeId>('all');
  const [hotDealsOnly, setHotDealsOnly] = useState(false);
  const [emiZeroOnly, setEmiZeroOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [renewOnly, setRenewOnly] = useState(false);
  const [preOrderOnly, setPreOrderOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyWishlist, setOnlyWishlist] = useState(false);
  const [catalogViewMode, setCatalogViewMode] = useState<'grid' | 'grouped'>('grid');
  const catalogSearchRef = useRef<HTMLInputElement>(null);

  // Persistent state (hydrated from localStorage after mount to keep SSR markup stable)
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>(DEFAULT_COMPARE_IDS);
  const [recentOrders, setRecentOrders] = useState<OrderRecord[]>([]);

  // Active overlays & cross-section jumps
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | undefined>(undefined);
  const [exchangeTargetId, setExchangeTargetId] = useState<string | undefined>(undefined);
  const [requestedEmiTool, setRequestedEmiTool] = useState<
    { tab: 'emi' | 'cardless' | 'exchange'; seq: number } | undefined
  >(undefined);
  const [corporateTrigger, setCorporateTrigger] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activePolicyModal, setActivePolicyModal] = useState<{
    title: string;
    body: string;
  } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // API-backed live catalog
  const [liveCategories, setLiveCategories] = useState<CategoryNode[]>(
    () => initialCatalog?.categories ?? []
  );
  const [liveBrands, setLiveBrands] = useState<BrandDirectoryEntry[]>(
    () => initialCatalog?.brands ?? []
  );
  const [liveProducts, setLiveProducts] = useState<Product[]>(
    () => initialCatalog?.products ?? []
  );
  const [storedProductIds, setStoredProductIds] = useState<Set<string>>(
    () => new Set(initialCatalog?.storedProductIds ?? [])
  );

  const refreshLiveCatalog = useCallback(async () => {
    try {
      const snap = await fetchCatalog();
      setLiveCategories(snap.categories);
      setLiveBrands(snap.brands);
      setLiveProducts(snap.products);
      setStoredProductIds(new Set(snap.storedProductIds));
    } catch {
      // Keep the last loaded catalog if the API is briefly unreachable
    }
  }, []);

  useEffect(() => {
    try {
      const savedTheme = readStorage<string | null>(STORAGE_KEYS.THEME, null);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      } else if (
        document.documentElement.classList.contains('dark') ||
        window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ) {
        setTheme('dark');
      }
      setCart(readStorage(STORAGE_KEYS.CART, []));
      setWishlistIds(readStorage(STORAGE_KEYS.WISHLIST, []));
      setCompareIds(readStorage(STORAGE_KEYS.COMPARE, DEFAULT_COMPARE_IDS));
      setRecentOrders(readStorage<OrderRecord[]>(STORAGE_KEYS.ORDERS, []));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    void refreshLiveCatalog();
  }, [refreshLiveCatalog]);

  const openAdminWorkspace = () => {
    window.location.assign('/admin');
  };

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(compareIds));
    } catch {
      // ignore
    }
  }, [compareIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(recentOrders.slice(0, 25)));
    } catch {
      // ignore
    }
  }, [recentOrders, hydrated]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => catalogSearchRef.current?.focus(), 220);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const brands = useMemo(() => {
    const unique = Array.from(
      new Set([...liveBrands.map((b) => b.name), ...liveProducts.map((p) => p.brand)])
    );
    return ['All', ...unique] as (BrandName | 'All')[];
  }, [liveBrands, liveProducts]);

  const liveCategoryTabs = useMemo<{ id: CategoryId; label: string }[]>(
    () => [
      { id: 'all', label: 'All Devices' },
      ...liveCategories.map((cat) => ({ id: cat.id, label: cat.label })),
    ],
    [liveCategories]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: liveProducts.length };
    for (const cat of liveCategories) {
      counts[cat.id] = liveProducts.filter((p) => p.category === cat.id).length;
    }
    return counts;
  }, [liveCategories, liveProducts]);

  const currentCategoryNode = useMemo(
    () => liveCategories.find((c) => c.id === activeCategory),
    [liveCategories, activeCategory]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = liveProducts.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (activeSubCategory !== 'all' && p.subCategoryId !== activeSubCategory) return false;
      if (brandFilter !== 'All' && p.brand !== brandFilter) return false;
      const basePrice = p.variants[0]?.price ?? 0;
      if (priceRange === 'under-20k' && basePrice >= 20000) return false;
      if (priceRange === '20k-80k' && (basePrice < 20000 || basePrice > 80000)) return false;
      if (priceRange === '80k-150k' && (basePrice <= 80000 || basePrice > 150000)) return false;
      if (priceRange === '150k-plus' && basePrice <= 150000) return false;
      if (hotDealsOnly && !p.isHotDeal) return false;
      if (emiZeroOnly && !p.emiZeroEligible) return false;
      if (inStockOnly && p.status !== 'In Stock') return false;
      if (renewOnly && p.condition !== 'Certified Pre-Owned') return false;
      if (preOrderOnly && p.status !== 'Pre-Order') return false;
      if (onlyWishlist && !wishlistIds.includes(p.id)) return false;
      if (q) {
        const haystack =
          `${p.name} ${p.brand} ${p.subCategoryLabel} ${p.tagline} ${p.specs.chipset} ${p.condition}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.variants[0]?.price ?? 0) - (b.variants[0]?.price ?? 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.variants[0]?.price ?? 0) - (a.variants[0]?.price ?? 0));
    }
    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [
    liveProducts,
    activeCategory,
    activeSubCategory,
    brandFilter,
    priceRange,
    hotDealsOnly,
    emiZeroOnly,
    inStockOnly,
    renewOnly,
    preOrderOnly,
    onlyWishlist,
    wishlistIds,
    searchQuery,
    sortBy,
  ]);

  const wishlistProducts = useMemo(
    () => liveProducts.filter((p) => wishlistIds.includes(p.id)),
    [liveProducts, wishlistIds]
  );

  const groupedSections = useMemo(() => {
    return liveCategories.map((cat) => ({
      category: cat,
      items: filteredProducts.filter((p) => p.category === cat.id),
    })).filter((group) => group.items.length > 0);
  }, [liveCategories, filteredProducts]);

  const handleAddToCart = (
    product: Product,
    variantIndex = 0,
    colorName?: string,
    extendedWarranty = false,
    openDrawer = false
  ) => {
    const variant = product.variants[variantIndex] || product.variants[0];
    const resolvedColor = colorName || product.colors[0]?.name || 'Standard';
    const unitPrice = variant.price + (extendedWarranty ? 4500 : 0);
    const key = `${product.id}__${variant.label}__${resolvedColor}__${extendedWarranty ? 'ag' : 'std'}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          variantLabel: variant.label,
          colorName: resolvedColor,
          extendedWarranty,
          unitPrice,
          quantity: 1,
        },
      ];
    });

    if (openDrawer) {
      setIsCartOpen(true);
    } else {
      showToast(`Added ${product.name} to Bag`);
    }
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleToggleCompare = (productId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        if (prev.length <= 2) {
          showToast('Keep at least 2 devices in Compare');
          return prev;
        }
        return prev.filter((id) => id !== productId);
      }
      const next = [...prev.slice(-2), productId];
      showToast('Updated Compare Workbench');
      return next;
    });
  };

  const handleJumpToExchange = (productId: string) => {
    setExchangeTargetId(productId);
    const el = document.getElementById('emi-exchange');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTracking = (orderId?: string) => {
    setTrackingOrderId(orderId);
    setIsTrackingOpen(true);
    if (!orderId) return;
    void trackOrder(orderId)
      .then((fresh) => {
        setRecentOrders((prev) => {
          const exists = prev.some((ord) => ord.orderId === fresh.orderId);
          if (exists) {
            return prev.map((ord) => (ord.orderId === fresh.orderId ? fresh : ord));
          }
          return [fresh, ...prev];
        });
      })
      .catch(() => {
        // Order not found or API unavailable; the modal still shows cached/sample orders
      });
  };

  const handleHeaderFilter = (opts: {
    category?: CategoryId;
    subCategoryId?: string;
    brand?: BrandName | 'All';
    hotDealsOnly?: boolean;
    searchQuery?: string;
  }) => {
    setActiveCategory(opts.category ?? 'all');
    setActiveSubCategory(opts.subCategoryId ?? 'all');
    setBrandFilter(opts.brand ?? 'All');
    setHotDealsOnly(Boolean(opts.hotDealsOnly));
    setSearchQuery(opts.searchQuery ?? '');
    setRenewOnly(false);
    setPreOrderOnly(false);
    setOnlyWishlist(false);
  };

  const handleQuickJumpCategory = (categoryId: CategoryId, subCategoryId = 'all') => {
    setActiveCategory(categoryId);
    setActiveSubCategory(subCategoryId);
    setOnlyWishlist(false);
    window.setTimeout(() => scrollToSection('catalog-results'), 40);
  };

  const handleQuickJumpBudget = (range: PriceRangeId) => {
    setPriceRange(range);
    window.setTimeout(() => scrollToSection('catalog-results'), 40);
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveSubCategory('all');
    setBrandFilter('All');
    setPriceRange('all');
    setHotDealsOnly(false);
    setEmiZeroOnly(false);
    setInStockOnly(false);
    setRenewOnly(false);
    setPreOrderOnly(false);
    setSearchQuery('');
    setOnlyWishlist(false);
  };

  const hasAnyActiveFilter =
    activeCategory !== 'all' ||
    activeSubCategory !== 'all' ||
    brandFilter !== 'All' ||
    priceRange !== 'all' ||
    hotDealsOnly ||
    emiZeroOnly ||
    inStockOnly ||
    renewOnly ||
    preOrderOnly ||
    Boolean(searchQuery.trim()) ||
    onlyWishlist;

  const totalBagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const renderProductCard = (product: Product) => {
    const baseVariant = product.variants[0];
    const isWishlisted = wishlistIds.includes(product.id);
    const isCompared = compareIds.includes(product.id);

    return (
      <article
        key={product.id}
        className="group bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:shadow-black/40 dark:hover:border-[#343B4B]"
      >
        <div>
          {/* Image Container (65-75% visual emphasis, uniform 4:3) */}
          <div
            onClick={() => setSelectedProduct(product)}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F2EE] dark:bg-[#181C24] cursor-pointer"
          >
            <DeviceIllustration product={product} />
          </div>

          {/* Card Body */}
          <div className="p-5">
            {/* Clean Unboxed Metadata */}
            <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              <div className="flex items-center gap-1.5 truncate">
                <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">
                  {product.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{product.subCategoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.condition === 'Certified Pre-Owned'
                      ? 'font-semibold text-[#16A34A] dark:text-[#4ADE80]'
                      : product.status === 'Pre-Order'
                        ? 'font-semibold text-[#C84B0F] dark:text-[#FB7D42]'
                        : ''
                  }
                >
                  {product.condition === 'Certified Pre-Owned'
                    ? 'ReNew Pre-Owned'
                    : product.status}
                </span>
              </div>
              {product.emiZeroEligible && (
                <span className="font-medium text-[#C84B0F] dark:text-[#FB7D42] shrink-0">
                  0% EMI
                </span>
              )}
            </div>

            <h3
              onClick={() => setSelectedProduct(product)}
              className="text-base font-semibold text-[#111318] dark:text-[#F3F4F6] mt-1.5 cursor-pointer hover:text-[#C84B0F] dark:hover:text-[#FB7D42] transition-colors truncate"
            >
              {product.name}
            </h3>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1 truncate">
              {product.tagline}
            </p>

            {/* Color Swatch Preview */}
            <div className="mt-3 flex items-center gap-1.5">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3 h-3 rounded-full border border-black/15 dark:border-white/25"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] ml-1">
                {product.variants.length > 1
                  ? `${product.variants.length} configs`
                  : baseVariant.label}
              </span>
            </div>
          </div>
        </div>

        {/* Price & Action Footer */}
        <div className="px-5 pb-5 pt-3 border-t border-[#F4F4F1] dark:border-[#202530] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-mono tabular-nums font-bold text-[#111318] dark:text-[#F3F4F6]">
                {formatBDT(baseVariant.price)}
              </span>
              {baseVariant.regularPrice && (
                <span className="text-xs font-mono tabular-nums text-[#9CA3AF] dark:text-[#6B7280] line-through">
                  {formatBDT(baseVariant.regularPrice)}
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono tabular-nums text-[#6B7280] dark:text-[#9CA3AF]">
              {formatBDT(Math.round(baseVariant.price / 36))}/mo EMI
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleToggleWishlist(product.id)}
              aria-label={`Save ${product.name} to wishlist`}
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#1A1E26] cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#F26522] text-[#F26522]' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => handleToggleCompare(product.id)}
              aria-label={`Compare ${product.name}`}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isCompared
                  ? 'border-[#111318] dark:border-[#F3F4F6] bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                  : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white hover:bg-[#F9FAFB] dark:hover:bg-[#1A1E26]'
              }`}
            >
              {isCompared ? (
                <Check className="w-4 h-4" />
              ) : (
                <ArrowLeftRight className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleAddToCart(product, 0)}
              className="px-3.5 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap"
            >
              {product.status === 'Pre-Order' ? 'Pre-Order' : 'Add'}
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] transition-colors duration-200">
      <EnterpriseHeader
        theme={theme}
        onToggleTheme={toggleTheme}
        totalBagCount={totalBagCount}
        wishlistCount={wishlistProducts.length}
        compareCount={compareIds.length}
        categories={liveCategories}
        brands={liveBrands}
        products={liveProducts}
        onOpenAdmin={openAdminWorkspace}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracking={() => openTracking()}
        onSelectFilter={handleHeaderFilter}
        onInspectProduct={(p) => setSelectedProduct(p)}
      />

      <main id="top" className="flex-1">
        {/* Storefront Hero Campaign */}
        <section className="bg-[#F4F3EF] dark:bg-[#0F1115] text-[#111318] dark:text-white border-b border-[#E5E7EB] dark:border-white/10 transition-colors duration-200">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#C84B0F] dark:text-[#FB7D42] mb-3">
                  AliGadgets Signature Standard · Dhaka &amp; Nationwide
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-[#111318] dark:text-white leading-[1.08]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Design-Forward Tech &amp; Flagship Craft.
                </h1>
                <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#C4C9D4] mt-4 leading-relaxed max-w-md">
                  Curated smartphones, MacBooks, wearable design pieces, and studio audio in BDT—backed by sealed IMEI verification, 36-month bank EMI, and AliGadgets Priority Care.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href="#catalog"
                    className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95414] transition-colors whitespace-nowrap"
                  >
                    Shop Flagships
                  </a>
                  <a
                    href="#emi-exchange"
                    className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[#D1D5DB] dark:border-white/20 text-[#111318] dark:text-white text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    Estimate Trade-In
                  </a>
                </div>

                <div className="mt-8 pt-6 border-t border-[#E0DDD4] dark:border-white/10 flex items-center gap-6 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  <div>
                    <span className="block font-mono tabular-nums text-base font-bold text-[#111318] dark:text-white">
                      ৳142,999
                    </span>
                    <span>iPhone 16 Pro Max</span>
                  </div>
                  <div className="h-7 w-px bg-[#D8D4C9] dark:bg-white/15" />
                  <div>
                    <span className="block font-mono tabular-nums text-base font-bold text-[#111318] dark:text-white">
                      ৳138,499
                    </span>
                    <span>MacBook Air 13&quot; M4</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="w-full h-full min-h-[280px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E0DDD4] dark:border-white/10 bg-[#EAE8E1] dark:bg-[#181B22]">
                  {!heroImgError ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Titanium flagship smartphone, aluminum laptop, and wireless earbuds on dark slate"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover dark:brightness-95"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                      AliGadgets — Flagship Apple, Samsung &amp; Audio Collection
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column AliGadgets Priority Strip */}
          <div className="border-t border-[#E0DDD4] dark:border-white/10 bg-[#EAE8E1] dark:bg-[#14171D]">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
              {ALIGADGETS_PRIORITIES.map((item, idx) => {
                const Icons = [ShieldCheck, CreditCard, RefreshCw, Truck];
                const Icon = Icons[idx % Icons.length];
                return (
                  <div key={item.index} className="flex items-start gap-3">
                    <Icon className="w-4 h-4 text-[#C84B0F] dark:text-[#FB7D42] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-[#111318] dark:text-white">
                        {item.index} {item.title}
                      </div>
                      <div className="text-[#4B5563] dark:text-[#9CA3AF] mt-0.5 leading-relaxed">
                        {item.summary}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {/* Quick Category & Budget Jump Strip */}
          <div className="border-t border-[#E0DDD4] dark:border-white/10 bg-white/80 dark:bg-[#0B0D11]/90">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto">
              <span className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] whitespace-nowrap shrink-0 mr-1">
                Quick Jump:
              </span>
              {liveCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleQuickJumpCategory(cat.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#13161C] hover:border-[#F26522] text-xs font-medium text-[#111318] dark:text-[#F3F4F6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{cat.label}</span>
                  <span className="font-mono tabular-nums text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    {categoryCounts[cat.id]}
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveSubCategory('all');
                  setHotDealsOnly(true);
                  window.setTimeout(() => scrollToSection('catalog-results'), 40);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#F26522]/40 bg-[#F26522]/10 text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:bg-[#F26522] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Tag className="w-3 h-3" />
                <span>Hot Deals</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveSubCategory('all');
                  setRenewOnly(true);
                  window.setTimeout(() => scrollToSection('catalog-results'), 40);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#16A34A]/35 bg-[#16A34A]/10 text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] hover:bg-[#16A34A] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                <span>ReNew Used</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveSubCategory('all');
                  handleQuickJumpBudget('under-20k');
                }}
                className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#13161C] hover:border-[#F26522] text-xs font-mono tabular-nums font-medium text-[#4B5563] dark:text-[#B4BAC6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Under ৳20k
              </button>
            </div>
          </div>
        </section>

        {/* Product Catalog & Live Multi-Facet Filter Toolbar */}
        <section id="catalog" className="scroll-mt-16 py-12 md:py-16">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
              <div>
                <p className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] mb-1.5">
                  Curated Authentic Inventory
                </p>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111318] dark:text-[#F3F4F6]">
                  Browse Devices &amp; Accessories
                </h2>
              </div>

              {/* Search, Brand, Budget, Sort & Utility Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 sm:flex-initial sm:w-64">
                  <Search className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={catalogSearchRef}
                    type="search"
                    aria-label="Search gadgets"
                    placeholder="Search model, chip... ( / )"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-sm text-[#111318] dark:text-[#F3F4F6] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#F26522] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search query"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF] hidden sm:block" />
                  <select
                    aria-label="Filter by brand"
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value as BrandName | 'All')}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-medium text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  >
                    {brands.map((b) => (
                      <option key={b} value={b}>
                        {b === 'All' ? 'All Brands' : b}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by budget"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value as PriceRangeId)}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-medium text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  >
                    {PRICE_RANGES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-medium text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A to Z</option>
                  </select>
                </div>

                {/* View Mode Toggle: Unified Grid vs Category Sections */}
                <div
                  role="group"
                  aria-label="Catalog view mode"
                  className="inline-flex items-center p-0.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C]"
                >
                  <button
                    type="button"
                    onClick={() => setCatalogViewMode('grid')}
                    title="Unified Product Grid"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      catalogViewMode === 'grid'
                        ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogViewMode('grouped');
                      setActiveCategory('all');
                      setActiveSubCategory('all');
                    }}
                    title="Group & Scroll by Category"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      catalogViewMode === 'grouped'
                        ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">By Category</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setOnlyWishlist((w) => !w)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    onlyWishlist
                      ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318] border-[#111318] dark:border-[#F3F4F6]'
                      : 'bg-white dark:bg-[#13161C] text-[#374151] dark:text-[#D1D5DB] border-[#E5E7EB] dark:border-[#2A303D] hover:bg-[#F3F4F6] dark:hover:bg-[#1A1E26]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      onlyWishlist ? 'fill-[#F26522] text-[#F26522]' : ''
                    }`}
                  />
                  <span>Saved ({wishlistIds.length})</span>
                </button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                  title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-medium text-[#374151] dark:text-[#D1D5DB] hover:bg-[#F3F4F6] dark:hover:bg-[#1A1E26] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-[#FB7D42]" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#4B5563]" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Category Segmented Tabs with Live Counts */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 border-b border-[#E5E7EB] dark:border-[#242934]">
              {liveCategoryTabs.map((tab) => {
                const active = activeCategory === tab.id;
                const count = categoryCounts[tab.id] ?? 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (catalogViewMode === 'grouped' && tab.id !== 'all') {
                        const target = document.getElementById(`cat-section-${tab.id}`);
                        if (target) {
                          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          return;
                        }
                      }
                      setActiveCategory(tab.id);
                      setActiveSubCategory('all');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                        : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white hover:bg-[#EFEFED] dark:hover:bg-[#181C24]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono tabular-nums text-[11px] ${
                        active ? 'opacity-80' : 'text-[#9CA3AF] dark:text-[#6B7280]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sub-Categories / Quick Scroll & Feature Toggles Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 border-b border-[#F1F1EE] dark:border-[#1E232E]">
              <div className="flex flex-wrap items-center gap-2">
                {currentCategoryNode ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveSubCategory('all')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        activeSubCategory === 'all'
                          ? 'bg-[#F26522] text-white'
                          : 'bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white'
                      }`}
                    >
                      All {currentCategoryNode.label}
                    </button>
                    {currentCategoryNode.subCategories.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveSubCategory(sub.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          activeSubCategory === sub.id
                            ? 'bg-[#F26522] text-white'
                            : 'bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </>
                ) : catalogViewMode === 'grouped' && groupedSections.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF] mr-1">
                      Scroll to section:
                    </span>
                    {groupedSections.map(({ category, items }) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => scrollToSection(`cat-section-${category.id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-medium text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522] hover:text-[#C84B0F] dark:hover:text-[#FB7D42] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{category.label}</span>
                        <ArrowDown className="w-3 h-3 opacity-70" />
                        <span className="font-mono tabular-nums text-[10px] text-[#9CA3AF]">
                          ({items.length})
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                      Popular Lines:
                    </span>
                    {[
                      { label: 'iPhone', cat: 'phones-tablets' as CategoryId, sub: 'iphone' },
                      { label: 'Android Flagships', cat: 'phones-tablets' as CategoryId, sub: 'android-flagship' },
                      { label: 'MacBook Air', cat: 'mac-laptops' as CategoryId, sub: 'macbook-air' },
                      { label: 'Over-Ear ANC', cat: 'audio-sound' as CategoryId, sub: 'headphones' },
                      { label: 'Power Banks', cat: 'power-charging' as CategoryId, sub: 'power-banks' },
                    ].map((preset) => (
                      <button
                        key={preset.sub}
                        type="button"
                        onClick={() => {
                          setActiveCategory(preset.cat);
                          setActiveSubCategory(preset.sub);
                        }}
                        className="px-2.5 py-1.5 rounded-md bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-medium text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Feature & Availability Quick Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHotDealsOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hotDealsOnly
                      ? 'border-[#F26522] bg-[#F26522] text-white'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  <span>Hot Deals</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRenewOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    renewOnly
                      ? 'border-[#16A34A] bg-[#16A34A] text-white'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#16A34A] dark:text-[#4ADE80] hover:border-[#16A34A]'
                  }`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>ReNew Used</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPreOrderOnly((v) => {
                      const next = !v;
                      if (next) setInStockOnly(false);
                      return next;
                    });
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    preOrderOnly
                      ? 'border-[#F26522] bg-[#F26522] text-white'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  <span>Pre-Order</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEmiZeroOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    emiZeroOnly
                      ? 'border-[#111318] dark:border-[#F3F4F6] bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                  }`}
                >
                  <CreditCard className="w-3 h-3" />
                  <span>0% EMI</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInStockOnly((v) => {
                      const next = !v;
                      if (next) setPreOrderOnly(false);
                      return next;
                    });
                  }}
                  className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    inStockOnly
                      ? 'border-[#111318] dark:border-[#F3F4F6] bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF]'
                  }`}
                >
                  In Stock
                </button>
              </div>
            </div>

            {/* Active Filter Summary & Removable Filter Chips */}
            <div
              id="catalog-results"
              className="scroll-mt-20 flex flex-wrap items-center justify-between gap-3 py-4 mb-2"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                <span>
                  Showing{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#111318] dark:text-[#F3F4F6]">
                    {filteredProducts.length}
                  </span>{' '}
                  of {liveProducts.length} verified products
                </span>

                {activeCategory !== 'all' && currentCategoryNode && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setActiveSubCategory('all');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium hover:bg-[#EAE8E1] dark:hover:bg-[#242934] cursor-pointer"
                  >
                    <span>Category: {currentCategoryNode.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {activeSubCategory !== 'all' && currentCategoryNode && (
                  <button
                    type="button"
                    onClick={() => setActiveSubCategory('all')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium hover:bg-[#EAE8E1] dark:hover:bg-[#242934] cursor-pointer"
                  >
                    <span>
                      Line:{' '}
                      {currentCategoryNode.subCategories.find((s) => s.id === activeSubCategory)
                        ?.label ?? activeSubCategory}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {brandFilter !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setBrandFilter('All')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium hover:bg-[#EAE8E1] dark:hover:bg-[#242934] cursor-pointer"
                  >
                    <span>Brand: {brandFilter}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {priceRange !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setPriceRange('all')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium hover:bg-[#EAE8E1] dark:hover:bg-[#242934] cursor-pointer"
                  >
                    <span>
                      Budget: {PRICE_RANGES.find((r) => r.id === priceRange)?.shortLabel}
                    </span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {renewOnly && (
                  <button
                    type="button"
                    onClick={() => setRenewOnly(false)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#16A34A]/15 text-[#16A34A] dark:text-[#4ADE80] font-medium cursor-pointer"
                  >
                    <span>AliGadgets ReNew (Pre-Owned)</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {preOrderOnly && (
                  <button
                    type="button"
                    onClick={() => setPreOrderOnly(false)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F26522]/15 text-[#C84B0F] dark:text-[#FB7D42] font-medium cursor-pointer"
                  >
                    <span>Pre-Order Flagships</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {hotDealsOnly && (
                  <button
                    type="button"
                    onClick={() => setHotDealsOnly(false)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium cursor-pointer"
                  >
                    <span>Hot Deals</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {emiZeroOnly && (
                  <button
                    type="button"
                    onClick={() => setEmiZeroOnly(false)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium cursor-pointer"
                  >
                    <span>0% EMI</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F3EF] dark:bg-[#1A1E26] text-[#111318] dark:text-[#F3F4F6] font-medium hover:bg-[#EAE8E1] dark:hover:bg-[#242934] cursor-pointer"
                  >
                    <span>Query: &ldquo;{searchQuery.trim()}&rdquo;</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {hasAnyActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {/* Product Results: Empty State, Category-Grouped Sections, or Unified 3-Column Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934]">
                <p className="text-base font-semibold text-[#111318] dark:text-[#F3F4F6]">
                  No devices match your current filters
                </p>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                  Reset search, budget, or category filters to view all {liveProducts.length} authentic products.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-xs font-medium cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : catalogViewMode === 'grouped' && activeCategory === 'all' ? (
              <div className="space-y-12">
                {groupedSections.map(({ category, items }, index) => (
                  <div
                    key={category.id}
                    id={`cat-section-${category.id}`}
                    className="scroll-mt-20 pt-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-6 border-b border-[#E5E7EB] dark:border-[#242934]">
                      <div>
                        <div className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] mb-1">
                          0{index + 1}. {items.length} {items.length === 1 ? 'Product' : 'Products'}
                        </div>
                        <h3 className="text-xl font-bold text-[#111318] dark:text-[#F3F4F6]">
                          {category.label}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                          {category.tagline}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setCatalogViewMode('grid');
                            setActiveCategory(category.id);
                            setActiveSubCategory('all');
                            window.setTimeout(() => scrollToSection('catalog-results'), 40);
                          }}
                          className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Filter Only {category.label} →
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToSection('catalog')}
                          aria-label="Back to catalog filters"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-medium text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white cursor-pointer whitespace-nowrap"
                        >
                          <ArrowUp className="w-3 h-3" />
                          <span>Filters</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {items.map((product) => renderProductCard(product))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => renderProductCard(product))}
              </div>
            )}
          </div>
        </section>

        {/* Side-by-Side Spec Comparison Workbench */}
        <CompareSection
          compareIds={compareIds}
          products={liveProducts}
          onSetCompareIds={setCompareIds}
          onInspectProduct={(p) => setSelectedProduct(p)}
          onQuickAdd={(p) => handleAddToCart(p, 0)}
        />

        {/* EMI Calculator & Trade-In Estimator */}
        <EmiExchangeTools
          requestedTool={requestedEmiTool}
          targetUpgradeProductId={exchangeTargetId}
          products={liveProducts}
          onAddUpgradeWithExchange={(id) => {
            const found = liveProducts.find((p) => p.id === id);
            if (found) setSelectedProduct(found);
          }}
        />

        {/* Showrooms, AG Care & Buying Guides */}
        <BranchesAndGuides openCorporateTrigger={corporateTrigger} />
      </main>

      <SiteFooter
        theme={theme}
        categories={liveCategories}
        brands={liveBrands}
        onOpenAdmin={openAdminWorkspace}
        onSelectCategory={(catId) => {
          resetAllFilters();
          setActiveCategory(catId);
          window.setTimeout(() => scrollToSection('catalog-results'), 40);
        }}
        onSelectBrand={(brand) => {
          resetAllFilters();
          setBrandFilter(brand);
          window.setTimeout(() => scrollToSection('catalog-results'), 40);
        }}
        onFilterRenew={() => {
          resetAllFilters();
          setRenewOnly(true);
          window.setTimeout(() => scrollToSection('catalog-results'), 40);
        }}
        onFilterPreOrder={() => {
          resetAllFilters();
          setPreOrderOnly(true);
          window.setTimeout(() => scrollToSection('catalog-results'), 40);
        }}
        onJumpToTool={(tab) => {
          setRequestedEmiTool((prev) => ({ tab, seq: (prev?.seq ?? 0) + 1 }));
          scrollToSection('emi-exchange');
        }}
        onOpenCorporate={() => setCorporateTrigger((n) => n + 1)}
        onOpenTracking={() => openTracking()}
        onScrollToSection={scrollToSection}
        onOpenPolicy={(title, body) => setActivePolicyModal({ title, body })}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onToggleCompare={handleToggleCompare}
        isCompared={selectedProduct ? compareIds.includes(selectedProduct.id) : false}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onJumpToExchange={handleJumpToExchange}
      />

      {/* Slide-Over Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={wishlistProducts}
        onRemoveItem={handleToggleWishlist}
        onClearAll={() => {
          setWishlistIds([]);
          showToast('Cleared Wishlist');
        }}
        onAddToBag={(product) => handleAddToCart(product, 0)}
        onAddAllToBag={(itemsToAdd) => {
          itemsToAdd.forEach((p) => handleAddToCart(p, 0, undefined, false, false));
          setIsCartOpen(true);
          showToast(`Moved ${itemsToAdd.length} saved device(s) to Bag`);
        }}
        onInspectProduct={(p) => setSelectedProduct(p)}
        onFilterCatalogByWishlist={() => {
          resetAllFilters();
          setOnlyWishlist(true);
          window.setTimeout(() => scrollToSection('catalog-results'), 40);
        }}
      />

      {/* Slide-Over Shopping Bag & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderComplete={(order) => {
          setRecentOrders((prev) => [order, ...prev]);
        }}
        recentOrders={recentOrders}
        onTrackOrder={(id) => openTracking(id)}
      />

      {/* Live Order & IMEI Tracking Modal */}
      <OrderTrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        initialOrderId={trackingOrderId}
        recentOrders={recentOrders}
      />

      {/* Policy Modal */}
      {activePolicyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActivePolicyModal(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#111318] dark:text-[#F3F4F6]">
                {activePolicyModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setActivePolicyModal(null)}
                aria-label="Close policy modal"
                className="p-1 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#1F242E] text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4B5563] dark:text-[#B4BAC6] leading-relaxed">
              {activePolicyModal.body}
            </p>
          </div>
        </div>
      )}

      {/* Floating Quick Category & Filter Navigator (shown after scrolling past Hero) */}
      {!isCartOpen && !isTrackingOpen && !selectedProduct && !activePolicyModal && (
        <QuickJumpDock
          activeCategory={activeCategory}
          activePriceRange={priceRange}
          hotDealsOnly={hotDealsOnly}
          emiZeroOnly={emiZeroOnly}
          renewOnly={renewOnly}
          preOrderOnly={preOrderOnly}
          categories={liveCategories}
          products={liveProducts}
          onQuickSelectCategory={(cat) => handleQuickJumpCategory(cat)}
          onQuickSelectBudget={(range) => handleQuickJumpBudget(range)}
          onQuickToggleDeals={() => {
            setHotDealsOnly((v) => !v);
            window.setTimeout(() => scrollToSection('catalog-results'), 40);
          }}
          onQuickToggleEmi={() => {
            setEmiZeroOnly((v) => !v);
            window.setTimeout(() => scrollToSection('catalog-results'), 40);
          }}
          onQuickToggleRenew={() => {
            setRenewOnly((v) => !v);
            window.setTimeout(() => scrollToSection('catalog-results'), 40);
          }}
          onQuickTogglePreOrder={() => {
            setPreOrderOnly((v) => {
              const next = !v;
              if (next) setInStockOnly(false);
              return next;
            });
            window.setTimeout(() => scrollToSection('catalog-results'), 40);
          }}
          onQuickSelectBrand={(brand) => {
            setActiveCategory('all');
            setActiveSubCategory('all');
            setBrandFilter(brand);
            window.setTimeout(() => scrollToSection('catalog-results'), 40);
          }}
          onScrollToSection={scrollToSection}
          onOpenTracking={() => openTracking()}
        />
      )}

      {/* Floating Scroll-to-Top Button (symmetrical bottom-right counterpart to Quick Filter dock) */}
      {showScrollTop &&
        !isCartOpen &&
        !isTrackingOpen &&
        !selectedProduct &&
        !activePolicyModal && (
          <button
            type="button"
            onClick={() => {
              const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            aria-label="Scroll back to top"
            title="Back to top"
            className="group fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 w-11 h-11 inline-flex items-center justify-center rounded-xl bg-white/95 dark:bg-[#1F242E] text-[#111318] dark:text-white border border-[#E5E7EB] dark:border-[#343B4B] shadow-lg backdrop-blur-xs hover:-translate-y-1 hover:bg-[#F26522] dark:hover:bg-[#F26522] hover:border-[#F26522] hover:text-white active:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <ArrowUp className="w-4.5 h-4.5 transition-transform duration-200 group-hover:-translate-y-1" />
          </button>
        )}

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 sm:right-5 z-50 px-4 py-2.5 rounded-lg bg-[#111318] dark:bg-[#1F242E] text-white text-xs font-medium shadow-lg border border-white/10 dark:border-[#343B4B] transition-all ${
            showScrollTop ? 'bottom-18 sm:bottom-20' : 'bottom-4 sm:bottom-5'
          }`}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
