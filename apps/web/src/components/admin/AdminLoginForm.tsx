'use client';

import React, { useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck, Sun, Moon, LogIn, AlertCircle } from 'lucide-react';
import { AliGadgetsLogo } from '../AliGadgetsLogo';
import { loginAdmin } from '../../services/authApi';
import { AdminSessionUser, StaffMemberDoc } from '../../types/rbac';

interface AdminLoginFormProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExitToStorefront: () => void;
  onLoginSuccess: (userObj: AdminSessionUser, profile: StaffMemberDoc) => void;
}

export const AdminLoginForm: React.FC<AdminLoginFormProps> = ({
  theme,
  onToggleTheme,
  onExitToStorefront,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid staff email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setBusy(true);
    try {
      const session = await loginAdmin(cleanEmail, password);
      onLoginSuccess(session.user, session.profile);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] flex flex-col">
      <header className="border-b border-[#E5E7EB] dark:border-[#242934] bg-white dark:bg-[#13161C] px-4 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onExitToStorefront}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#111318] dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </button>
        <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-9 h-9 rounded-lg border border-[#E5E7EB] dark:border-[#242934] flex items-center justify-center text-[#4B5563] dark:text-[#B4BAC6] hover:text-[#F26522] cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] p-7 sm:p-8 space-y-6 shadow-xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#FFF3ED] dark:bg-[#2B1810] text-[#F26522] text-[11px] font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>Staff &amp; Admin Sign In</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              AliGadgets Admin Portal
            </h1>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
              Sign in with the staff account issued by your Super Admin to manage inventory,
              BDT pricing, orders, taxonomy, and field permissions.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#DC2626] dark:text-[#FCA5A5] leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold mb-1.5 text-[#374151] dark:text-[#D1D5DB]"
              >
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                placeholder="you@aligadgets.com.bd"
                autoComplete="username"
                disabled={busy}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold mb-1.5 text-[#374151] dark:text-[#D1D5DB]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={busy}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 px-4 rounded-xl bg-[#F26522] hover:bg-[#D95414] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {busy ? (
                <>
                  <ShieldCheck className="w-4 h-4 animate-pulse" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Login to Admin Workspace</span>
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-center text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
            Sessions are protected with an httpOnly cookie. Need an account? Ask your Super
            Admin to add you under <strong>Staff &amp; Field Roles</strong>.
          </p>
        </div>
      </main>
    </div>
  );
};
