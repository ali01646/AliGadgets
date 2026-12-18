'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type {
  BrandDirectoryEntry,
  CategoryNode,
  Product,
} from '../../data/catalog';
import { fetchCatalog } from '../../services/catalogApi';
import { fetchOrders, updateOrderStage } from '../../services/ordersApi';
import {
  fetchSession,
  logoutAdmin,
  type AuthSession,
} from '../../services/authApi';
import type { OrderRecord } from '../CartDrawer';
import type { OrderStage, StaffMemberDoc } from '../../types/rbac';
import { AdminLoginForm } from './AdminLoginForm';
import { AdminPanelWorkspace } from './AdminPanelWorkspace';

const THEME_STORAGE_KEY = 'aligadgets_theme_v1';

type GateStatus = 'checking' | 'anon' | 'authed';

function canViewOrders(profile: StaffMemberDoc): boolean {
  return (
    profile.role === 'admin' ||
    (Array.isArray(profile.permissions) &&
      profile.permissions.includes('manage_orders'))
  );
}

export const AdminGate: React.FC = () => {
  // Theme
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [themeLoaded, setThemeLoaded] = useState(false);

  // Session
  const [status, setStatus] = useState<GateStatus>('checking');
  const [session, setSession] = useState<AuthSession | null>(null);

  // Live catalog + orders from the API
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [brands, setBrands] = useState<BrandDirectoryEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [storedProductIds, setStoredProductIds] = useState<Set<string>>(
    () => new Set()
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const prefersDark =
        window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
      const resolved =
        saved === 'light' || saved === 'dark'
          ? saved
          : document.documentElement.classList.contains('dark') || prefersDark
            ? 'dark'
            : 'light';
      setTheme(resolved);
    } catch {
      // ignore storage errors
    }
    setThemeLoaded(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (!themeLoaded) return;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme, themeLoaded]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const snapshot = await fetchCatalog();
      setCategories(snapshot.categories);
      setBrands(snapshot.brands);
      setProducts(snapshot.products);
      setStoredProductIds(new Set(snapshot.storedProductIds));
    } catch {
      // Keep the last loaded catalog if the API is briefly unreachable.
    }
  }, []);

  const loadOrders = useCallback(async (profile: StaffMemberDoc) => {
    if (!canViewOrders(profile)) {
      setOrders([]);
      return;
    }
    try {
      setOrders(await fetchOrders());
    } catch {
      // Orders desk will show what was loaded; no session changes here.
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const current = await fetchSession();
        if (cancelled) return;
        setSession(current);
        setStatus('authed');
        if (current.profile?.active) void loadOrders(current.profile);
      } catch {
        if (cancelled) return;
        setSession(null);
        setStatus('anon');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadOrders]);

  const exitToStorefront = useCallback(() => {
    window.location.assign('/');
  }, []);

  const handleLoginSuccess = useCallback(
    (user: AuthSession['user'], profile: StaffMemberDoc) => {
      setSession({ user, profile });
      setStatus('authed');
      if (profile?.active) void loadOrders(profile);
    },
    [loadOrders]
  );

  const handleSignOut = useCallback(async () => {
    try {
      await logoutAdmin();
    } catch {
      // Clear the local session view even if the API call failed.
    }
    setSession(null);
    setOrders([]);
    setStatus('anon');
  }, []);

  const handleAdvanceOrder = useCallback(
    async (orderId: string, nextStage: OrderStage) => {
      const updated = await updateOrderStage(orderId, nextStage);
      setOrders((prev) =>
        prev.map((order) => (order.orderId === orderId ? updated : order))
      );
    },
    []
  );

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="w-9 h-9 rounded-full border-2 border-[#F26522] border-t-transparent animate-spin" />
          <p className="text-xs font-medium text-[#6B7280] dark:text-[#9CA3AF]">
            Checking your staff session...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'anon' || !session) {
    return (
      <AdminLoginForm
        theme={theme}
        onToggleTheme={toggleTheme}
        onExitToStorefront={exitToStorefront}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  if (!session.profile || !session.profile.active) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] dark:bg-[#332709] text-[#D97706] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">
                Staff Access Not Assigned
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                Signed in as{' '}
                <span className="font-mono font-semibold">
                  {session.user.email}
                </span>
              </p>
            </div>
          </div>

          <p className="text-xs text-[#4B5563] dark:text-[#B4BAC6] leading-relaxed">
            Your account does not have an active AliGadgets staff role yet. Ask
            your Super Admin to invite{' '}
            <span className="font-mono">{session.user.email}</span> inside the{' '}
            <strong>Staff &amp; Field Roles</strong> desk and assign your
            operational department.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={exitToStorefront}
              className="flex-1 py-2.5 px-3 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold hover:bg-[#F4F3EF] dark:hover:bg-[#1D212A] cursor-pointer"
            >
              Return to Storefront
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex-1 py-2.5 px-3 rounded-lg bg-[#111318] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminPanelWorkspace
      theme={theme}
      onToggleTheme={toggleTheme}
      user={session.user}
      staffProfile={session.profile}
      onSignOut={() => void handleSignOut()}
      categories={categories}
      brands={brands}
      products={products}
      storedProductIds={storedProductIds}
      orders={orders}
      onRefreshCatalog={refreshCatalog}
      onAdvanceOrder={handleAdvanceOrder}
      onExitToStorefront={exitToStorefront}
    />
  );
};
