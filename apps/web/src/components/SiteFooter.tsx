'use client';

import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  BRANCH_LOCATIONS,
  BrandDirectoryEntry,
  BrandName,
  CategoryId,
  CategoryNode,
} from '../data/catalog';
import { AliGadgetsLogo } from './AliGadgetsLogo';

interface SiteFooterProps {
  theme: 'light' | 'dark';
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  onOpenAdmin?: () => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSelectBrand: (brand: BrandName) => void;
  onFilterRenew: () => void;
  onFilterPreOrder: () => void;
  onJumpToTool: (tab: 'emi' | 'cardless' | 'exchange') => void;
  onOpenCorporate: () => void;
  onOpenTracking: () => void;
  onScrollToSection: (sectionId: string) => void;
  onOpenPolicy: (title: string, body: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  theme,
  categories,
  brands,
  onOpenAdmin,
  onSelectCategory,
  onSelectBrand,
  onFilterRenew,
  onFilterPreOrder,
  onJumpToTool,
  onOpenCorporate,
  onOpenTracking,
  onScrollToSection,
  onOpenPolicy,
}) => {
  const [alertContact, setAlertContact] = useState('');
  const [subscribedValue, setSubscribedValue] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = alertContact.trim();
    if (!trimmed) return;
    setSubscribedValue(trimmed);
    setAlertContact('');
  };

  const shopCategories = categories;
  const topFooterBrands = brands.slice(0, 12).map((b) => b.name);

  return (
    <footer className="bg-[#F4F3EF] dark:bg-[#07090C] text-[#4B5563] dark:text-[#9CA3AF] border-t border-[#E5E7EB] dark:border-white/10 transition-colors duration-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6 lg:pt-14 lg:pb-7">
        {/* Top Row: Brand Identity + Social Links & Drop Alerts + Mobile App Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E5E7EB] dark:border-white/10">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <AliGadgetsLogo variant={theme === 'dark' ? 'light' : 'dark'} />
              <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#B4BAC6] leading-relaxed max-w-lg">
                Authorized flagship smartphones, Apple Silicon MacBooks, 42-point verified AliGadgets ReNew pre-owned devices, and priority repair care across Dhaka, Cumilla, and Rajshahi.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                <div>
                  <div className="text-[#6B7280] mb-0.5">Customer Hotline</div>
                  <div className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#111318] dark:text-white">
                    <Phone className="w-3.5 h-3.5 text-[#F26522]" />
                    <span>16789</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280]">10:30 AM – 9:00 PM</div>
                </div>
                <div>
                  <div className="text-[#6B7280] mb-0.5">Support &amp; B2B Desk</div>
                  <div className="inline-flex items-center gap-1.5 font-medium text-[#111318] dark:text-white truncate">
                    <Mail className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                    <span className="truncate">care@aligadgets.com.bd</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280]">Same-day ticket SLA</div>
                </div>
                <div>
                  <div className="text-[#6B7280] mb-0.5">Authenticity Promise</div>
                  <div className="inline-flex items-center gap-1.5 font-medium text-[#111318] dark:text-white">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#4ADE80]" />
                    <span>Sealed IMEI Verified</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280]">7-Day Defect Swap</div>
                </div>
              </div>
            </div>

            {/* Social Media Channels */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#111318] dark:text-white mr-1">Follow Us:</span>
              <div className="flex flex-wrap items-center gap-2">
                {/* Facebook */}
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AliGadgets on Facebook"
                  title="Facebook"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#1877F2] hover:border-[#1877F2] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AliGadgets on Instagram"
                  title="Instagram"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#E1306C] hover:border-[#E1306C] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                {/* YouTube */}
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AliGadgets on YouTube"
                  title="YouTube"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#FF0000] hover:border-[#FF0000] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
                  </svg>
                </a>

                {/* TikTok */}
                <a
                  href="https://www.tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AliGadgets on TikTok"
                  title="TikTok"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#1F242E] hover:border-white/40 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M16.6 5.8A4.2 4.2 0 0 1 15.5 3h-3v12.4a2.6 2.6 0 1 1-1.8-2.5V9.8a5.6 5.6 0 1 0 4.8 5.6V9.2a7.2 7.2 0 0 0 4.2 1.3V7.5a4.2 4.2 0 0 1-3.1-1.7z" />
                  </svg>
                </a>

                {/* WhatsApp */}
                <a
                  href="https://wa.me/8801700016789"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with AliGadgets on WhatsApp"
                  title="WhatsApp Support"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#16A34A] hover:border-[#16A34A] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.6 14.1c-.2.6-1.3 1.2-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.4-5.1-4.6-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.3.7.9 2.2 1 2.4.1.2.1.4 0 .6-.1.2-.2.4-.4.6l-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.3.2.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.5.3.6.4.1.2.1.8-.1 1.4z" />
                  </svg>
                </a>

                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="AliGadgets on LinkedIn"
                  title="LinkedIn"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center text-[#4B5563] dark:text-[#9CA3AF] hover:text-white hover:bg-[#0A66C2] hover:border-[#0A66C2] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M6.5 8.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4zM5 19V9.8h3V19H5zm5.2 0V9.8h2.9v1.3h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.7V19h-3v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2V19h-3.6z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8 flex flex-col justify-between gap-4">
            <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10">
              <h3 className="text-sm font-semibold text-[#111318] dark:text-white">
                Flagship Drop &amp; Hot Deal Alerts
              </h3>
              <p className="text-xs text-[#4B5563] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                Get instant notification when Pre-Order batches arrive, 0% EMI bank offers update, or fresh ReNew units pass inspection.
              </p>

              {subscribedValue ? (
                <div className="mt-4 flex items-center justify-between gap-3 p-3 rounded-lg bg-[#16A34A]/10 dark:bg-[#16A34A]/15 border border-[#16A34A]/30 dark:border-[#4ADE80]/30 text-xs text-[#15803D] dark:text-[#4ADE80]">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      Subscribed for drops: <strong className="text-[#111318] dark:text-white">{subscribedValue}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubscribedValue(null)}
                    className="text-[11px] text-[#4B5563] dark:text-[#D1D5DB] hover:text-[#111318] dark:hover:text-white underline shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-4 flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    aria-label="Email or WhatsApp number for drop alerts"
                    placeholder="Email or WhatsApp (+880 1XXX-XXXXXX)"
                    value={alertContact}
                    onChange={(e) => setAlertContact(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#0F1115] border border-[#D1D5DB] dark:border-white/15 text-xs text-[#111318] dark:text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#F26522]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Notify Me
                  </button>
                </form>
              )}
            </div>

            {/* App Store & Google Play Store Badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#0F1117] border border-[#E5E7EB] dark:border-white/10">
              <div>
                <div className="text-xs font-semibold text-[#111318] dark:text-white">
                  AliGadgets Mobile App
                </div>
                <div className="text-[11px] text-[#4B5563] dark:text-[#9CA3AF] mt-0.5">
                  Live IMEI tracker &amp; app-only flash drops
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {/* Apple App Store Badge */}
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      'AliGadgets for iOS (App Store)',
                      'The AliGadgets iOS app lets you verify sealed IMEI serials, calculate 31-bank 0% EMI plans, track Dhaka same-day riders live, and unlock app-exclusive flagship drops. Available for iPhone (iOS 16+) via the Apple App Store.'
                    )
                  }
                  aria-label="Download AliGadgets on the App Store"
                  className="h-11 px-3.5 rounded-xl bg-[#090B0F] border border-white/20 hover:border-[#F26522] transition-colors inline-flex items-center gap-2.5 text-left cursor-pointer shrink-0"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white shrink-0" aria-hidden="true">
                    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                  </svg>
                  <div className="leading-none">
                    <div className="text-[9px] text-[#9CA3AF] font-medium">
                      Download on the
                    </div>
                    <div className="text-[13px] font-semibold text-white tracking-tight mt-0.5 whitespace-nowrap">
                      App Store
                    </div>
                  </div>
                </button>

                {/* Google Play Store Badge */}
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      'AliGadgets for Android (Google Play)',
                      'Get the AliGadgets Android app from Google Play for instant device trade-in valuation, 3-hour Dhaka Express dispatch tracking, and priority AliGadgets Care service booking on Android 10+ devices.'
                    )
                  }
                  aria-label="Get AliGadgets on Google Play"
                  className="h-11 px-3.5 rounded-xl bg-[#090B0F] border border-white/20 hover:border-[#F26522] transition-colors inline-flex items-center gap-2.5 text-left cursor-pointer shrink-0"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <path d="M3.6 2.3a1.5 1.5 0 0 0-.4 1.1v17.2c0 .4.1.8.4 1.1l.1.1 9.6-9.6v-.2L3.7 2.2l-.1.1z" fill="#00D2FF" />
                    <path d="M16.5 15.4l-3.2-3.2V12l3.2-3.2.1.1 3.8 2.2c1.1.6 1.1 1.6 0 2.2l-3.8 2.1h-.1z" fill="#FFD800" />
                    <path d="M16.6 15.3L13.3 12 3.6 21.7c.4.4 1 .4 1.7 0l11.3-6.4z" fill="#FF3A44" />
                    <path d="M16.6 8.7L5.3 2.3c-.7-.4-1.3-.3-1.7 0L13.3 12l3.3-3.3z" fill="#00F076" />
                  </svg>
                  <div className="leading-none">
                    <div className="text-[9px] text-[#9CA3AF] font-medium uppercase tracking-wider">
                      Get it on
                    </div>
                    <div className="text-[13px] font-semibold text-white tracking-tight mt-0.5 whitespace-nowrap">
                      Google Play
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row: Balanced 4-Column Enterprise Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 py-10 border-b border-[#E5E7EB] dark:border-white/10">
          {/* Column 1: All 10 Categories in compact 2-col layout */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold text-[#111318] dark:text-white mb-3.5">
              Shop Categories ({shopCategories.length})
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              {shopCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="text-left hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Top Authorized Brands in compact 2-col layout */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold text-[#111318] dark:text-white mb-3.5">
              Authorized Brands
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              {topFooterBrands.map((brand) => (
                <li key={brand}>
                  <button
                    type="button"
                    onClick={() => onSelectBrand(brand)}
                    className="text-left hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {brand}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Financing, ReNew & B2B Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold text-[#111318] dark:text-white mb-3.5">
              Services &amp; Financing
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToTool('emi')}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  31-Bank 0% Credit Card EMI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToTool('cardless')}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Cardless EMI (30% Down Payment)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToTool('exchange')}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Instant Device Trade-In Estimator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onFilterRenew}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  AliGadgets ReNew (Pre-Owned)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onFilterPreOrder}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Pre-Order Latest Flagships
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCorporate}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Corporate B2B &amp; Bulk Quotes
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Policies & Customer Care */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold text-[#111318] dark:text-white mb-3.5">
              Policies &amp; Care
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      'Warranty & Replacement Policy',
                      'Every sealed device sold at AliGadgets carries either 1-Year Official International Warranty or AliGadgets Priority Care Coverage (6 months replacement coverage on ReNew units). Preserve the original retail box, IMEI invoice sticker, and accessories to validate rapid diagnostics.'
                    )
                  }
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Warranty &amp; Claim Rules
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      '7-Day Return & Exchange Policy',
                      'Hardware defects verified at any AliGadgets Care lab within 7 days of invoice qualify for an immediate unit swap, provided there is no physical liquid damage or unauthorized software modification.'
                    )
                  }
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  7-Day Return Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      'Express Delivery & Sealed IMEI Check',
                      'Inside Dhaka Metro: same-day 3-hour courier dispatch with live IMEI verification before sealing. Outside Dhaka: 24–48 hour insured Steadfast/Pathao delivery with Cash on Delivery support after booking deposit.'
                    )
                  }
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Delivery &amp; IMEI Check
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPolicy(
                      'EMI & Privacy Terms',
                      'Cardless EMI applications require NID and income verification solely for installment underwriting and are never shared with third-party marketers. Bank EMI plans process directly on encrypted POS/SSLCommerz gateways.'
                    )
                  }
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Privacy &amp; EMI Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Track Order &amp; IMEI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('guides')}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  Buying Guides &amp; Tips
                </button>
              </li>
              {onOpenAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-[#C84B0F] dark:text-[#FB7D42] hover:text-[#111318] dark:hover:text-white font-semibold transition-colors cursor-pointer text-left"
                  >
                    Admin &amp; Staff Console
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Outlets Strip */}
        <div className="py-5 border-b border-[#E5E7EB] dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-[#111318] dark:text-white shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#F26522]" />
            <span>Experience Centers:</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {BRANCH_LOCATIONS.map((branch, idx) => (
              <React.Fragment key={branch.id}>
                <button
                  type="button"
                  onClick={() => onScrollToSection('branches')}
                  className="hover:text-[#111318] dark:hover:text-white transition-colors cursor-pointer text-left"
                >
                  {branch.name}
                </button>
                {idx < BRANCH_LOCATIONS.length - 1 && (
                  <span aria-hidden="true" className="text-[#9CA3AF] dark:text-[#374151]">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Accepted Payment Methods Strip */}
        <div className="py-5 border-b border-[#E5E7EB] dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-start gap-3.5 lg:gap-5 text-xs">
          <div className="inline-flex items-center gap-1.5 font-semibold text-[#111318] dark:text-white shrink-0">
            <CreditCard className="w-3.5 h-3.5 text-[#F26522]" />
            <span>Pay With:</span>
          </div>

          <div
            className="flex flex-wrap items-center gap-2.5"
            aria-label="Accepted payment methods"
          >
            {/* VISA */}
            <div
              title="VISA"
              aria-label="VISA"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs"
            >
              <svg viewBox="0 0 48 18" className="w-10 h-4" aria-hidden="true">
                <path
                  d="M19.8 1.8l-3.3 14.4h-3.1l3.3-14.4h3.1zm12.9 9.3l1.6-4.5.9 4.5h-2.5zm3.5 5.1h2.9L36.5 1.8h-2.6c-.6 0-1.1.3-1.3.9l-4.6 13.5h3.2l.6-1.8h3.9l.5 1.8zm-8.6-4.7c0-3.8-5.2-4-5.2-5.7 0-.5.5-1.1 1.6-1.2.5-.1 2-.1 3.7.7l.7-3.1C27.2 1.8 25.9 1.5 24.4 1.5c-3.1 0-5.3 1.7-5.3 4.1 0 1.8 1.6 2.8 2.8 3.4 1.2.6 1.7 1 1.7 1.6 0 .8-1 1.2-2 1.2-1.7 0-2.6-.3-4-.9l-.7 3.2c.9.4 2.6.8 4.4.8 3.3 0 5.5-1.6 5.5-4.4zm-14-9.7L8.5 16.2H5.2L2.7 4.7c-.1-.6-.3-.8-.8-1.1-.8-.4-2.1-.8-3.3-1l.1-.8h5.3c.7 0 1.3.5 1.5 1.3l1.3 7 3.3-8.3h3.5z"
                  fill="#1A1F71"
                />
                <path d="M0.5 1.8h4.8l-.6 2.2-4.2-2.2z" fill="#F7B600" />
              </svg>
            </div>

            {/* Mastercard */}
            <div
              title="Mastercard"
              aria-label="Mastercard"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs"
            >
              <svg viewBox="0 0 36 22" className="w-9 h-5.5" aria-hidden="true">
                <circle cx="13" cy="11" r="7.5" fill="#EB001B" />
                <circle cx="23" cy="11" r="7.5" fill="#F79E1B" fillOpacity="0.92" />
                <path
                  d="M18 5.1a7.48 7.48 0 0 1 0 11.8 7.48 7.48 0 0 1 0-11.8z"
                  fill="#FF5F00"
                />
              </svg>
            </div>

            {/* American Express */}
            <div
              title="American Express"
              aria-label="American Express"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs"
            >
              <svg viewBox="0 0 44 18" className="w-11 h-5" aria-hidden="true">
                <rect x="2" y="1.5" width="40" height="15" rx="2.5" fill="#016FD0" />
                <text
                  x="22"
                  y="12.2"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9.2"
                  fontWeight="800"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  letterSpacing="0.7"
                >
                  AMEX
                </text>
              </svg>
            </div>

            {/* bKash (Real Brand Logo - White Background) */}
            <div
              title="bKash"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs overflow-hidden"
            >
              <img
                src="/assets/payment/bkash.png"
                alt="bKash"
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Nagad (Real Brand Logo - White Background) */}
            <div
              title="Nagad"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs overflow-hidden"
            >
              <img
                src="/assets/payment/nagad.png"
                alt="Nagad"
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Rocket (Real Brand Logo - White Background) */}
            <div
              title="Rocket"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 px-1.5 py-1 flex items-center justify-center shadow-xs overflow-hidden"
            >
              <img
                src="/assets/payment/rocket.png"
                alt="Rocket"
                loading="lazy"
                className="w-full h-full object-contain"
              />
            </div>

            {/* 31-Bank 0% EMI */}
            <div
              title="0% Bank EMI (31 Banks)"
              aria-label="0% Bank EMI across 31 Banks"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 flex flex-col items-center justify-center shadow-xs text-[#111318]"
            >
              <Landmark className="w-3.5 h-3.5 text-[#F26522]" aria-hidden="true" />
              <span className="font-mono text-[9px] font-extrabold leading-none mt-0.5 tracking-tight">
                0% EMI
              </span>
            </div>

            {/* Cash on Delivery */}
            <div
              title="Cash on Delivery"
              aria-label="Cash on Delivery"
              className="h-9 w-16 rounded-md bg-white border border-[#E5E7EB] dark:border-white/20 flex flex-col items-center justify-center shadow-xs text-[#111318]"
            >
              <Banknote className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
              <span className="font-mono text-[9px] font-extrabold leading-none mt-0.5 tracking-tight">
                COD
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
          <p>© 2026 AliGadgets Bangladesh. All prices listed in Bangladeshi Taka (BDT).</p>
          <p className="text-[11px] text-[#6B7280]">
            Sealed IMEI Verified · 31-Bank EMI · Nationwide Courier
          </p>
        </div>
      </div>
    </footer>
  );
};
