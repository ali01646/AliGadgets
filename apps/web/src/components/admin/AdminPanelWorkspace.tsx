'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CheckCircle2,
  Database,
  FolderTree,
  Globe2,
  LogOut,
  Menu,
  Moon,
  PackageCheck,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sun,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  BrandDirectoryEntry,
  CategoryNode,
  Product,
  formatBDT,
} from '../../data/catalog';
import {
  archiveBrand,
  archiveCategory,
  archiveProduct,
  deleteProductPermanent,
  saveBrand,
  saveCategory,
  saveProduct,
  syncStarterCatalog,
  updateInventoryFieldsOnly,
} from '../../services/catalogApi';
import {
  deleteStaff,
  fetchStaff,
  saveStaff,
} from '../../services/staffApi';
import {
  AdminSessionUser,
  BOOTSTRAPPED_ADMIN_EMAIL,
  OrderStage,
  PERMISSION_LABELS,
  ROLE_TEMPLATES,
  StaffMemberDoc,
  StaffPermission,
  StaffRole,
} from '../../types/rbac';
import { AliGadgetsLogo } from '../AliGadgetsLogo';
import { OrderRecord } from '../CartDrawer';
import { DeviceIllustration } from '../DeviceIllustration';
import { AdminOrdersDesk } from './AdminOrdersDesk';
import { AdminProductEditorModal } from './AdminProductEditorModal';
import { AdminStaffManager } from './AdminStaffManager';
import { AdminTaxonomyManager } from './AdminTaxonomyManager';

type AdminTab = 'overview' | 'products' | 'categories' | 'brands' | 'orders' | 'staff';

interface AdminPanelWorkspaceProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: AdminSessionUser;
  staffProfile: StaffMemberDoc;
  onSignOut: () => Promise<void> | void;
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  products: Product[];
  storedProductIds: Set<string>;
  orders: OrderRecord[];
  onRefreshCatalog: () => Promise<void>;
  onAdvanceOrder: (orderId: string, nextStage: OrderStage) => void | Promise<void>;
  onExitToStorefront: () => void;
}

export const AdminPanelWorkspace: React.FC<AdminPanelWorkspaceProps> = ({
  theme,
  onToggleTheme,
  user,
  staffProfile,
  onSignOut,
  categories,
  brands,
  products,
  storedProductIds,
  orders,
  onRefreshCatalog,
  onAdvanceOrder,
  onExitToStorefront,
}) => {
  const [simulatedRole, setSimulatedRole] = useState<StaffRole | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Product table filters & modal
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState<string>('all');
  const [prodBrandFilter, setProdBrandFilter] = useState<string>('All');
  const [prodStockFilter, setProdStockFilter] = useState<string>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Staff list
  const [staffMembers, setStaffMembers] = useState<StaffMemberDoc[]>([]);
  const [syncingStarter, setSyncingStarter] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const notify = (type: 'success' | 'error', text: string, ttl = 4500) => {
    setActionFeedback({ type, text });
    window.setTimeout(() => {
      setActionFeedback((curr) => (curr?.text === text ? null : curr));
    }, ttl);
  };

  const isRealAdmin =
    Boolean(user?.email && user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) ||
    staffProfile?.role === 'admin';

  const effectiveRole: StaffRole | null = useMemo(() => {
    if (!staffProfile || !staffProfile.active) return null;
    if (isRealAdmin && simulatedRole) return simulatedRole;
    return staffProfile.role;
  }, [staffProfile, isRealAdmin, simulatedRole]);

  const effectivePermissions = useMemo<Set<StaffPermission>>(() => {
    if (!effectiveRole || !staffProfile) return new Set();
    if (isRealAdmin && simulatedRole) {
      const tpl = ROLE_TEMPLATES.find((r) => r.role === simulatedRole);
      return new Set(tpl ? tpl.defaultPermissions : []);
    }
    if (effectiveRole === 'admin') {
      return new Set<StaffPermission>([
        'manage_products',
        'manage_inventory',
        'manage_taxonomy',
        'manage_orders',
        'manage_staff',
      ]);
    }
    return new Set(staffProfile.permissions || []);
  }, [effectiveRole, staffProfile, isRealAdmin, simulatedRole]);

  const canManageProducts = effectivePermissions.has('manage_products');
  const canManageInventory = effectivePermissions.has('manage_inventory');
  const canManageTaxonomy = effectivePermissions.has('manage_taxonomy');
  const canManageOrders = effectivePermissions.has('manage_orders');
  const canManageStaff = effectivePermissions.has('manage_staff');

  const loadStaff = useCallback(async () => {
    if (!canManageStaff) return;
    try {
      const list = await fetchStaff();
      setStaffMembers(list);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load staff roster.');
    }
  }, [canManageStaff]);

  useEffect(() => {
    if (!staffProfile?.active) return;
    if (activeTab === 'staff') void loadStaff();
  }, [activeTab, staffProfile?.active, loadStaff]);

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    visible: boolean;
    badge?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Operations Overview',
      icon: <BarChart3 className="w-4 h-4 shrink-0" />,
      visible: true,
    },
    {
      id: 'products',
      label: 'Products & Variants',
      icon: <Boxes className="w-4 h-4 shrink-0" />,
      visible: canManageProducts || canManageInventory || effectiveRole === 'admin',
      badge: products.length,
    },
    {
      id: 'categories',
      label: 'Categories & Sub-Trees',
      icon: <FolderTree className="w-4 h-4 shrink-0" />,
      visible: canManageTaxonomy || effectiveRole === 'admin',
      badge: categories.length,
    },
    {
      id: 'brands',
      label: 'Authorized Brands',
      icon: <Globe2 className="w-4 h-4 shrink-0" />,
      visible: canManageTaxonomy || effectiveRole === 'admin',
      badge: brands.length,
    },
    {
      id: 'orders',
      label: 'Orders & IMEI Care',
      icon: <PackageCheck className="w-4 h-4 shrink-0" />,
      visible: canManageOrders || effectiveRole === 'admin',
      badge: orders.length,
    },
    {
      id: 'staff',
      label: 'Staff & Field Roles',
      icon: <Users className="w-4 h-4 shrink-0" />,
      visible: canManageStaff,
      badge: staffMembers.length || undefined,
    },
  ];

  // Auto-fallback to first allowed tab if role preview changes
  useEffect(() => {
    const allowed = navItems.filter((n) => n.visible).map((n) => n.id);
    if (allowed.length && !allowed.includes(activeTab)) {
      setActiveTab(allowed[0]);
    }
  }, [effectiveRole]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (prodCatFilter !== 'all' && p.category !== prodCatFilter) return false;
      if (prodBrandFilter !== 'All' && p.brand !== prodBrandFilter) return false;
      if (prodStockFilter !== 'all' && p.status !== prodStockFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.subCategoryLabel} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, prodSearch, prodCatFilter, prodBrandFilter, prodStockFilter]);

  const actorEmail = user?.email?.toLowerCase() || '';

  const handleSaveFullProduct = async (product: Product) => {
    setIsSavingProduct(true);
    try {
      await saveProduct(product);
      await onRefreshCatalog();
      setEditorOpen(false);
      notify('success', `Published "${product.name}" to live AliGadgets storefront.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save product.');
      throw err;
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleSaveInventoryOnly = async (product: Product) => {
    setIsSavingProduct(true);
    try {
      await updateInventoryFieldsOnly(product);
      await onRefreshCatalog();
      setEditorOpen(false);
      notify('success', `Updated stock & BDT pricing for "${product.name}".`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update inventory.');
      throw err;
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleArchiveProduct = async (product: Product) => {
    try {
      await archiveProduct(product.id);
      await onRefreshCatalog();
      notify('success', `Archived "${product.name}" from active catalog.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to archive product.');
    }
  };

  const handlePermanentDeleteProduct = async (product: Product) => {
    try {
      await deleteProductPermanent(product.id);
      await onRefreshCatalog();
      notify('success', `Permanently removed "${product.name}" from the database.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete product.');
    }
  };

  const handleSyncStarterCatalog = async () => {
    setSyncingStarter(true);
    try {
      const result = await syncStarterCatalog();
      await onRefreshCatalog();
      notify(
        'success',
        `Synced ${result.total} starter records to PostgreSQL (${result.categories} categories, ${result.brands} brands, ${result.products} products).`
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Starter catalog sync failed.');
    } finally {
      setSyncingStarter(false);
    }
  };

  const handleSignOut = () => {
    setSimulatedRole(null);
    void onSignOut();
  };

  const activeRoleMeta = ROLE_TEMPLATES.find((r) => r.role === effectiveRole);
  const hotDealCount = products.filter((p) => p.isHotDeal).length;
  const emiCount = products.filter((p) => p.emiZeroEligible).length;

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col border-r border-[#E5E7EB] dark:border-[#242934] bg-white dark:bg-[#13161C] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between">
          <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
          <span className="px-2 py-0.5 rounded bg-[#FFF3ED] dark:bg-[#2B1810] text-[#F26522] text-[10px] font-bold uppercase tracking-wider">
            Admin
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((n) => n.visible)
            .map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111318] dark:bg-[#F26522] text-white'
                      : 'text-[#4B5563] dark:text-[#B4BAC6] hover:bg-[#F4F3EF] dark:hover:bg-[#1D212A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#F1F1EE] dark:bg-[#1F242E] text-[#6B7280] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>

        <div className="p-3 border-t border-[#E5E7EB] dark:border-[#242934] space-y-2.5">
          <div className="p-3 rounded-xl bg-[#F8F8F6] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934]">
            <div className="text-xs font-bold truncate">{staffProfile.name}</div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
              {activeRoleMeta?.label}
            </div>
            <div className="text-[10px] font-mono text-[#9CA3AF] truncate mt-0.5">
              {actorEmail}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitToStorefront}
              className="flex-1 py-2 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold hover:bg-[#F4F3EF] dark:hover:bg-[#1D212A] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="py-2 px-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-dvh bg-white dark:bg-[#13161C] border-r border-[#E5E7EB] dark:border-[#242934] flex flex-col">
            <div className="h-16 px-4 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between shrink-0">
              <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems
                .filter((n) => n.visible)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[#111318] dark:bg-[#F26522] text-white'
                        : 'text-[#4B5563] dark:text-[#B4BAC6]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="font-mono text-[10px] opacity-80">{item.badge}</span>
                    )}
                  </button>
                ))}
            </nav>
            <div className="p-3 border-t border-[#E5E7EB] dark:border-[#242934] shrink-0 flex gap-2">
              <button
                type="button"
                onClick={onExitToStorefront}
                className="flex-1 py-2 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold"
              >
                Storefront
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="py-2 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold text-[#DC2626]"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Bar */}
        <header className="h-16 sticky top-0 z-30 bg-white/95 dark:bg-[#13161C]/95 backdrop-blur border-b border-[#E5E7EB] dark:border-[#242934] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E7EB] dark:border-[#242934] text-[#4B5563] dark:text-[#B4BAC6] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="font-display text-sm sm:text-base font-bold truncate">
                {navItems.find((n) => n.id === activeTab)?.label}
              </div>
              <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate">
                Role: {activeRoleMeta?.label} · {staffProfile.department}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isRealAdmin && simulatedRole && (
              <button
                type="button"
                onClick={() => setSimulatedRole(null)}
                className="px-2.5 py-1.5 rounded-lg bg-[#FEF3C7] dark:bg-[#332709] text-[#92400E] dark:text-[#FCD34D] text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Previewing {activeRoleMeta?.label}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onRefreshCatalog}
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#242934] text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#F26522] cursor-pointer"
              title="Refresh Live Catalog"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-[#E5E7EB] dark:border-[#242934] text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#F26522] cursor-pointer"
              aria-label="Toggle color theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onExitToStorefront}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111318] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </button>
          </div>
        </header>

        {/* Action Feedback Banner */}
        {actionFeedback && (
          <div className="px-4 sm:px-6 pt-4">
            <div
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                actionFeedback.type === 'success'
                  ? 'bg-[#DCFCE7] dark:bg-[#143320] border-[#86EFAC] dark:border-[#166534] text-[#15803D] dark:text-[#4ADE80]'
                  : 'bg-[#FEF2F2] dark:bg-[#2A1517] border-[#FECACA] dark:border-[#7F1D1D] text-[#DC2626] dark:text-[#FCA5A5]'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{actionFeedback.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setActionFeedback(null)}
                className="p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                    Live Catalog Products
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold mt-1">
                    {products.length}
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    {storedProductIds.size} saved in PostgreSQL
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                    Categories &amp; Brands
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold mt-1">
                    {categories.length} / {brands.length}
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    Dynamic storefront menus
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                    Hot Deals &amp; 0% EMI
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#F26522] mt-1">
                    {hotDealCount} / {emiCount}
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    Active promo highlights
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                    Active Orders Queue
                  </div>
                  <div className="font-mono tabular-nums text-2xl font-bold mt-1">
                    {orders.length}
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-1">
                    Sealed IMEI verification
                  </div>
                </div>
              </div>

              {/* Active Permissions + Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] space-y-4">
                  <div>
                    <h2 className="font-display text-base font-bold">
                      Your Active Role &amp; Field Permissions
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                      {activeRoleMeta?.summary}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(Object.keys(PERMISSION_LABELS) as StaffPermission[]).map((perm) => {
                      const granted = effectivePermissions.has(perm);
                      return (
                        <div
                          key={perm}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                            granted
                              ? 'bg-[#FAFAFA] dark:bg-[#191D24] border-[#E5E7EB] dark:border-[#2A303D]'
                              : 'bg-transparent border-[#F1F1EE] dark:border-[#1E222B] opacity-55'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold">
                              {PERMISSION_LABELS[perm].label}
                            </div>
                            <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF]">
                              {PERMISSION_LABELS[perm].fieldArea}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                              granted
                                ? 'bg-[#DCFCE7] dark:bg-[#143320] text-[#15803D] dark:text-[#4ADE80]'
                                : 'bg-[#F1F1EE] dark:bg-[#1F242E] text-[#6B7280]'
                            }`}
                          >
                            {granted ? 'Granted' : 'Restricted'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] space-y-4">
                  <h2 className="font-display text-base font-bold">Quick Field Launchers</h2>
                  <div className="space-y-2.5">
                    {canManageProducts && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(null);
                          setActiveTab('products');
                          setEditorOpen(true);
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#F26522] hover:bg-[#D95414] text-white text-xs font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <span>Upload New Dynamic Product</span>
                        <Plus className="w-4 h-4" />
                      </button>
                    )}

                    {canManageTaxonomy && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('categories')}
                        className="w-full py-2.5 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold flex items-center justify-between hover:bg-[#F4F3EF] dark:hover:bg-[#1D212A] cursor-pointer"
                      >
                        <span>Manage Categories &amp; Brands</span>
                        <FolderTree className="w-4 h-4 text-[#F26522]" />
                      </button>
                    )}

                    {canManageStaff && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('staff')}
                        className="w-full py-2.5 px-4 rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold flex items-center justify-between hover:bg-[#F4F3EF] dark:hover:bg-[#1D212A] cursor-pointer"
                      >
                        <span>Assign Employee Field Roles</span>
                        <Users className="w-4 h-4 text-[#F26522]" />
                      </button>
                    )}

                    {isRealAdmin && !simulatedRole && (
                      <div className="pt-2 border-t border-[#F1F1EE] dark:border-[#242934] space-y-2">
                        <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                          Re-seed the built-in starter catalog into PostgreSQL (upserts
                          categories, brands, and products):
                        </div>
                        <button
                          type="button"
                          disabled={syncingStarter}
                          onClick={handleSyncStarterCatalog}
                          className="w-full py-2 px-3 rounded-xl bg-[#111318] dark:bg-[#222733] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                        >
                          <Database className="w-3.5 h-3.5 text-[#F26522]" />
                          <span>
                            {syncingStarter
                              ? 'Syncing Starter Catalog...'
                              : 'Sync Starter Catalog to PostgreSQL'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Dynamic Products &amp; Variants ({filteredProducts.length})
                  </h2>
                  <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    {canManageProducts
                      ? 'Full upload, specs, colors, variants, BDT pricing, and storefront status.'
                      : 'Inventory Officer Desk: edit stock status, BDT variant prices, Hot Deals & 0% EMI flags.'}
                  </p>
                </div>
                {canManageProducts && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setEditorOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#D95414] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload New Product</span>
                  </button>
                )}
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Search title, brand, slug..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                  />
                </div>
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <select
                  value={prodBrandFilter}
                  onChange={(e) => setProdBrandFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                >
                  <option value="All">All Brands</option>
                  {brands.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <select
                  value={prodStockFilter}
                  onChange={(e) => setProdStockFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                >
                  <option value="all">Any Stock Status</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Limited Stock">Limited Stock</option>
                  <option value="Pre-Order">Pre-Order</option>
                </select>
              </div>

              {/* High-Density Product Table */}
              <div className="rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E7EB] dark:border-[#242934] text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] bg-[#F8F8F6] dark:bg-[#191D24]">
                        <th className="py-2.5 px-4">Product</th>
                        <th className="py-2.5 px-3">Brand / Category</th>
                        <th className="py-2.5 px-3">Starting BDT</th>
                        <th className="py-2.5 px-3">Stock &amp; Flags</th>
                        <th className="py-2.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F1EE] dark:divide-[#242934] text-xs">
                      {filteredProducts.map((p) => {
                        const basePrice = p.variants[0]?.price ?? 0;
                        const isStored = storedProductIds.has(p.id);
                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-[#FAFAFA] dark:hover:bg-[#191D24]/70 transition-colors"
                          >
                            <td className="py-2.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-[#F4F3EF] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-[#2A303D] flex items-center justify-center shrink-0 overflow-hidden">
                                  <DeviceIllustration product={p} />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#111318] dark:text-white truncate max-w-[240px]">
                                    {p.name}
                                  </div>
                                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] truncate max-w-[240px]">
                                    {p.variants.length} variant(s) · {p.colors.length} color(s)
                                    {isStored && (
                                      <span className="ml-1.5 text-[#16A34A] font-semibold">
                                        · Saved
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="font-semibold">{p.brand}</div>
                              <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                                {p.subCategoryLabel}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap font-mono tabular-nums font-bold">
                              {formatBDT(basePrice)}
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                    p.status === 'In Stock'
                                      ? 'bg-[#DCFCE7] dark:bg-[#143320] text-[#15803D] dark:text-[#4ADE80]'
                                      : p.status === 'Limited Stock'
                                      ? 'bg-[#FEF3C7] dark:bg-[#332709] text-[#B45309] dark:text-[#FCD34D]'
                                      : 'bg-[#EFF6FF] dark:bg-[#172554] text-[#1D4ED8] dark:text-[#93C5FD]'
                                  }`}
                                >
                                  {p.status}
                                </span>
                                {p.isHotDeal && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FFF3ED] dark:bg-[#2B1810] text-[#F26522] text-[10px] font-semibold">
                                    <Tag className="w-2.5 h-2.5" />
                                    Deal
                                  </span>
                                )}
                                {p.emiZeroEligible && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#F1F1EE] dark:bg-[#222733] text-[10px] font-semibold">
                                    0% EMI
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setEditorOpen(true);
                                  }}
                                  className="px-2.5 py-1 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>{canManageProducts ? 'Edit' : 'Stock / Price'}</span>
                                </button>
                                {canManageProducts && (
                                  <button
                                    type="button"
                                    onClick={() => handleArchiveProduct(p)}
                                    className="px-2 py-1 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-[11px] text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
                                    title="Archive from storefront"
                                  >
                                    Archive
                                  </button>
                                )}
                                {isRealAdmin && isStored && (
                                  <button
                                    type="button"
                                    onClick={() => handlePermanentDeleteProduct(p)}
                                    className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-[#DC2626] hover:bg-[#FEF2F2] dark:hover:bg-[#2A1517] cursor-pointer"
                                    title="Permanently delete saved record"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* CATEGORIES & BRANDS TABS */}
          {(activeTab === 'categories' || activeTab === 'brands') && (
            <AdminTaxonomyManager
              mode={activeTab}
              categories={categories}
              brands={brands}
              products={products}
              isAdmin={canManageTaxonomy}
              onSaveCategory={async (cat) => {
                await saveCategory(cat);
                await onRefreshCatalog();
                notify('success', `Saved category "${cat.label}" to live storefront.`);
              }}
              onArchiveCategory={async (cat) => {
                try {
                  await archiveCategory(cat.id);
                  await onRefreshCatalog();
                  notify('success', `Archived category "${cat.label}".`);
                } catch (err) {
                  notify(
                    'error',
                    err instanceof Error ? err.message : 'Failed to archive category.'
                  );
                }
              }}
              onSaveBrand={async (brand) => {
                await saveBrand(brand);
                await onRefreshCatalog();
                notify('success', `Saved authorized brand "${brand.name}".`);
              }}
              onArchiveBrand={async (brand) => {
                try {
                  await archiveBrand(brand.name);
                  await onRefreshCatalog();
                  notify('success', `Archived brand "${brand.name}".`);
                } catch (err) {
                  notify(
                    'error',
                    err instanceof Error ? err.message : 'Failed to archive brand.'
                  );
                }
              }}
            />
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <AdminOrdersDesk
              orders={orders}
              onAdvanceOrder={async (orderId, nextStage) => {
                try {
                  await onAdvanceOrder(orderId, nextStage);
                  notify('success', `Updated order ${orderId} to "${nextStage}".`);
                } catch (err) {
                  notify(
                    'error',
                    err instanceof Error ? err.message : 'Failed to update order stage.'
                  );
                }
              }}
            />
          )}

          {/* STAFF & ROLES TAB */}
          {activeTab === 'staff' && canManageStaff && (
            <AdminStaffManager
              staffMembers={staffMembers}
              currentAdminEmail={actorEmail}
              simulatedRole={simulatedRole}
              onSimulateRole={(role) => setSimulatedRole(role)}
              onSaveStaff={async (input) => {
                try {
                  const result = await saveStaff(input);
                  await loadStaff();
                  if (result.temporaryPassword) {
                    notify(
                      'success',
                      `Created staff account for ${input.email}. Temporary password: ${result.temporaryPassword}`,
                      20000
                    );
                  } else {
                    notify('success', `Saved role & permissions for ${input.email}.`);
                  }
                } catch (err) {
                  notify(
                    'error',
                    err instanceof Error ? err.message : 'Failed to save staff member.'
                  );
                  throw err;
                }
              }}
              onRemoveStaff={async (email) => {
                try {
                  await deleteStaff(email);
                  await loadStaff();
                  notify('success', `Removed staff access for ${email}.`);
                } catch (err) {
                  notify(
                    'error',
                    err instanceof Error ? err.message : 'Failed to remove staff member.'
                  );
                  throw err;
                }
              }}
            />
          )}
        </main>
      </div>

      {/* Product Upload / Edit Modal */}
      <AdminProductEditorModal
        isOpen={editorOpen}
        editingProduct={editingProduct}
        categories={categories}
        brands={brands}
        canEditFullProduct={canManageProducts}
        canEditInventory={canManageInventory}
        isSaving={isSavingProduct}
        onClose={() => setEditorOpen(false)}
        onSaveFull={handleSaveFullProduct}
        onSaveInventoryOnly={handleSaveInventoryOnly}
      />
    </div>
  );
};
