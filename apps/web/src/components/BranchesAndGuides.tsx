'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Clock, Phone, Wrench, BookOpen, X, Briefcase, CheckCircle2 } from 'lucide-react';
import {
  BRANCH_LOCATIONS,
  BUYING_GUIDES,
  BuyingGuide,
  SHOWROOM_IMAGE,
} from '../data/catalog';

type BranchFilter = 'all' | 'Dhaka' | 'Regional' | 'service';

interface BranchesAndGuidesProps {
  openCorporateTrigger?: number;
}

export const BranchesAndGuides: React.FC<BranchesAndGuidesProps> = ({
  openCorporateTrigger,
}) => {
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('all');
  const [activeGuide, setActiveGuide] = useState<BuyingGuide | null>(null);
  const [showroomError, setShowroomError] = useState(false);

  // Corporate B2B modal state
  const [b2bOpen, setB2bOpen] = useState(false);
  const [b2bCompany, setB2bCompany] = useState('');
  const [b2bContact, setB2bContact] = useState('');
  const [b2bPhone, setB2bPhone] = useState('');
  const [b2bCategory, setB2bCategory] = useState('Apple MacBooks & iPads (Team Fleet)');
  const [b2bQty, setB2bQty] = useState(10);
  const [b2bNotes, setB2bNotes] = useState('');
  const [b2bSubmittedRef, setB2bSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (openCorporateTrigger && openCorporateTrigger > 0) {
      setB2bSubmittedRef(null);
      setB2bOpen(true);
    }
  }, [openCorporateTrigger]);

  useEffect(() => {
    if (!b2bOpen && !activeGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setB2bOpen(false);
        setActiveGuide(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [b2bOpen, activeGuide]);

  const visibleBranches = BRANCH_LOCATIONS.filter((b) => {
    if (branchFilter === 'all') return true;
    if (branchFilter === 'service') return Boolean(b.isServiceCenter);
    return b.city === branchFilter;
  });

  const handleB2bSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!b2bCompany.trim() || !b2bPhone.trim()) return;
    const refId = `AG-B2B-${Math.floor(1000 + Math.random() * 9000)}`;
    setB2bSubmittedRef(refId);
  };

  return (
    <>
      <section
        id="branches"
        className="scroll-mt-16 py-16 bg-white dark:bg-[#0F1115] border-t border-[#E5E7EB] dark:border-[#242934] transition-colors duration-200"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Showroom & Corporate B2B Editorial Banner */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-14">
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-[#242934] bg-[#F3F2EE] dark:bg-[#161A22] min-h-[260px]">
              {!showroomError ? (
                <img
                  src={SHOWROOM_IMAGE}
                  alt="AliGadgets Flagship Showroom Interior"
                  referrerPolicy="no-referrer"
                  onError={() => setShowroomError(true)}
                  className="w-full h-full object-cover dark:brightness-95"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                  AliGadgets Flagship Experience Centers — Dhaka &amp; Regional Hubs
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between p-6 md:p-8 rounded-2xl bg-[#F8F8F6] dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
              <div>
                <p className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] mb-2">
                  Experience Centers, AG Care &amp; Corporate Desk
                </p>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111318] dark:text-[#F3F4F6]">
                  Test Devices Across 6 Showrooms
                </h2>
                <p className="text-sm text-[#4B5563] dark:text-[#B4BAC6] mt-3 leading-relaxed">
                  Visit Jamuna Future Park, Bashundhara City, Eastern Plaza, Cumilla, or Rajshahi for hands-on testing, 15-minute trade-ins, Cardless EMI paperwork, or dedicated B2B corporate fleet procurement.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E5E7EB] dark:border-[#242934] space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-mono tabular-nums text-xl font-bold text-[#111318] dark:text-[#F3F4F6]">
                      6 Outlets
                    </div>
                    <div className="text-[#6B7280] dark:text-[#9CA3AF]">
                      Dhaka, Cumilla &amp; Rajshahi
                    </div>
                  </div>
                  <div>
                    <div className="font-mono tabular-nums text-xl font-bold text-[#111318] dark:text-[#F3F4F6]">
                      AG Care
                    </div>
                    <div className="text-[#6B7280] dark:text-[#9CA3AF]">Dedicated Repair Labs</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setB2bSubmittedRef(null);
                    setB2bOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-xs font-semibold hover:bg-[#232730] dark:hover:bg-[#D95414] transition-colors cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Corporate B2B &amp; Bulk Procurement Quote</span>
                </button>
              </div>
            </div>
          </div>

          {/* Branch Filter Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h3 className="text-xl font-bold text-[#111318] dark:text-[#F3F4F6]">
              Store Locator &amp; Service Desks
            </h3>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F4F3EF] dark:bg-[#1A1E26] rounded-lg border border-transparent dark:border-[#2A303D] self-start">
              {[
                { id: 'all' as BranchFilter, label: 'All Outlets' },
                { id: 'Dhaka' as BranchFilter, label: 'Dhaka' },
                { id: 'Regional' as BranchFilter, label: 'Regional' },
                { id: 'service' as BranchFilter, label: 'AG Care Labs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBranchFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    branchFilter === tab.id
                      ? 'bg-white dark:bg-[#F3F4F6] text-[#111318] shadow-xs'
                      : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Branch Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
            {visibleBranches.map((branch) => (
              <div
                key={branch.id}
                className="p-5 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-white dark:bg-[#13161C] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1.5">
                    <span>{branch.city}</span>
                    {branch.isServiceCenter && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                        <Wrench className="w-3 h-3" />
                        AG Care Lab
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-semibold text-[#111318] dark:text-[#F3F4F6]">
                    {branch.name}
                  </h4>
                  <div className="mt-3 space-y-2 text-xs text-[#4B5563] dark:text-[#B4BAC6]">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF] shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF] shrink-0" />
                      <span>{branch.hours}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9CA3AF] shrink-0" />
                      <span className="font-mono">{branch.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F1F1EE] dark:border-[#202530] text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                  {branch.services.join(' · ')}
                </div>
              </div>
            ))}
          </div>

          {/* Tech Buying Guides */}
          <div id="guides" className="pt-10 border-t border-[#E5E7EB] dark:border-[#242934]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42] mb-1">
                  AliGadgets Editorial &amp; Buyer Guides
                </p>
                <h3 className="text-xl font-bold text-[#111318] dark:text-[#F3F4F6]">
                  Make Informed Tech Purchases
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {BUYING_GUIDES.map((guide) => (
                <article
                  key={guide.id}
                  onClick={() => setActiveGuide(guide)}
                  className="p-6 rounded-xl border border-[#E5E7EB] dark:border-[#242934] bg-[#FAFAFA] dark:bg-[#13161C] hover:bg-white dark:hover:bg-[#181C24] hover:border-[#D1D5DB] dark:hover:border-[#343B4B] transition-colors cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                      <span>{guide.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{guide.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{guide.date}</span>
                    </div>
                    <h4 className="text-base font-semibold text-[#111318] dark:text-[#F3F4F6] leading-snug">
                      {guide.title}
                    </h4>
                    <p className="text-xs text-[#4B5563] dark:text-[#B4BAC6] mt-2 leading-relaxed">
                      {guide.excerpt}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Guide</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Buying Guide Reader Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveGuide(null)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 md:p-8 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                <span className="font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                  {activeGuide.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeGuide.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{activeGuide.date}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close article"
                className="p-1.5 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#1F242E] text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-[#111318] dark:text-[#F3F4F6] leading-snug">
              {activeGuide.title}
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#B4BAC6] mt-3 leading-relaxed">
              {activeGuide.excerpt}
            </p>
            <div className="mt-6 space-y-5 border-t border-[#E5E7EB] dark:border-[#242934] pt-5">
              {activeGuide.sections.map((sec) => (
                <div key={sec.heading}>
                  <h4 className="text-sm font-semibold text-[#111318] dark:text-[#F3F4F6] mb-1.5">
                    {sec.heading}
                  </h4>
                  <p className="text-sm text-[#4B5563] dark:text-[#B4BAC6] leading-relaxed">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Corporate B2B & Institutional Procurement Modal */}
      {b2bOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 dark:bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Corporate B2B Procurement Desk"
          onClick={() => setB2bOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 md:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E7EB] dark:border-[#242934]">
              <div>
                <p className="text-xs font-semibold text-[#C84B0F] dark:text-[#FB7D42]">
                  AliGadgets Corporate Sales Desk
                </p>
                <h3 className="text-lg font-bold text-[#111318] dark:text-white mt-0.5">
                  Request B2B &amp; Bulk Fleet Quotation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setB2bOpen(false)}
                aria-label="Close corporate quote modal"
                className="p-1.5 rounded-full hover:bg-[#F3F4F6] dark:hover:bg-[#1F242E] text-[#4B5563] dark:text-[#9CA3AF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {b2bSubmittedRef ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-[#16A34A]/10 dark:bg-[#4ADE80]/15 text-[#16A34A] dark:text-[#4ADE80] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-[#111318] dark:text-white">
                  Corporate Inquiry Logged
                </h4>
                <p className="text-xs text-[#4B5563] dark:text-[#B4BAC6] max-w-sm mx-auto leading-relaxed">
                  Your VAT invoice &amp; fleet pricing request for <span className="font-semibold text-[#111318] dark:text-white">{b2bQty}x {b2bCategory}</span> has been assigned to our Dhaka B2B Account Team.
                </p>
                <div className="inline-block px-3.5 py-2 rounded-lg bg-[#F4F3EF] dark:bg-[#1A1E26] border border-[#E5E7EB] dark:border-[#2A303D] font-mono text-xs font-bold text-[#C84B0F] dark:text-[#FB7D42]">
                  Ref: {b2bSubmittedRef}
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setB2bOpen(false)}
                    className="px-5 py-2 rounded-lg bg-[#111318] dark:bg-[#F26522] text-white text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleB2bSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                      Company / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bengal Tech Ltd."
                      value={b2bCompany}
                      onChange={(e) => setB2bCompany(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                      Contact Person
                    </label>
                    <input
                      type="text"
                      placeholder="Procurement Lead"
                      value={b2bContact}
                      onChange={(e) => setB2bContact(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                      Official Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+880 17XX-XXXXXX"
                      value={b2bPhone}
                      onChange={(e) => setB2bPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                      Estimated Quantity
                    </label>
                    <input
                      type="number"
                      min={3}
                      max={500}
                      value={b2bQty}
                      onChange={(e) => setB2bQty(Math.max(3, Number(e.target.value) || 3))}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm font-mono tabular-nums text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                    Hardware Line / Requirement
                  </label>
                  <select
                    value={b2bCategory}
                    onChange={(e) => setB2bCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                  >
                    <option>Apple MacBooks &amp; iPads (Team Fleet)</option>
                    <option>ThinkPad X1 &amp; Mac mini Developer Workstations</option>
                    <option>Corporate Smartphones (iPhone / Samsung Enterprise)</option>
                    <option>4K OLED Studio Monitors &amp; SSD Bundles</option>
                    <option>Employee Gifting (Smartwatches &amp; Audio)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1">
                    Delivery Timeline &amp; VAT Invoice Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="BIN certificate available, need Dhaka office delivery & 1-Year AG Care corporate SLA..."
                    value={b2bNotes}
                    onChange={(e) => setB2bNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm text-[#111318] dark:text-white focus:outline-none focus:border-[#F26522]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer"
                >
                  Submit Corporate Quotation Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
