'use client';

import React, { useState, useEffect } from 'react';
import { Calculator, ArrowLeftRight, Building2, CheckCircle2, Wallet, FileCheck2 } from 'lucide-react';
import {
  Product,
  PARTNER_BANKS,
  TRADE_IN_DEVICES,
  formatBDT,
} from '../data/catalog';

const FALLBACK_PRODUCT: Product = {
  id: 'catalog-loading',
  name: 'Catalog loading...',
  brand: 'AliGadgets',
  category: 'phones-tablets',
  subCategoryId: 'general',
  subCategoryLabel: 'General',
  condition: 'Brand New',
  tagline: 'Live catalog data is loading from the API.',
  status: 'In Stock',
  warrantySummary: '1 Year AliGadgets Care Warranty',
  variants: [{ label: 'Standard', price: 0 }],
  colors: [{ name: 'Obsidian', hex: '#1F242E' }],
  specs: {
    display: '-',
    chipset: '-',
    camera: '-',
    battery: '-',
    connectivity: '-',
    weight: '-',
  },
  description: '',
};

interface EmiExchangeToolsProps {
  initialTool?: 'emi' | 'cardless' | 'exchange';
  requestedTool?: { tab: 'emi' | 'cardless' | 'exchange'; seq: number };
  targetUpgradeProductId?: string;
  products: Product[];
  onAddUpgradeWithExchange?: (productId: string) => void;
}

type ConditionGrade = 'mint' | 'good' | 'fair';
type CardlessProfile = 'salaried' | 'business' | 'student';

const CONDITION_MULTIPLIER: Record<ConditionGrade, { label: string; desc: string; factor: number }> = {
  mint: {
    label: 'Mint · Full Box',
    desc: 'Zero scratches, >88% battery, original box & IMEI match',
    factor: 1.0,
  },
  good: {
    label: 'Good · Device Only',
    desc: 'Minor wear, >82% battery, all sensors & Face ID working',
    factor: 0.85,
  },
  fair: {
    label: 'Fair · Visible Wear',
    desc: 'Light scuffs or battery service needed, display intact',
    factor: 0.68,
  },
};

const CARDLESS_PROFILES: Record<
  CardlessProfile,
  { label: string; minDownPct: number; docs: string[] }
> = {
  salaried: {
    label: 'Salaried Job Holder',
    minDownPct: 30,
    docs: [
      'Original NID + Office Employee ID Card',
      'Last 3 Months Bank Statement / Salary Certificate',
      '1 Local Guarantor NID & Contact',
    ],
  },
  business: {
    label: 'Business Owner',
    minDownPct: 35,
    docs: [
      'Original NID + Updated Trade License Copy',
      'Last 6 Months Business Bank Statement',
      'Utility Bill of Business / Residence Address',
    ],
  },
  student: {
    label: 'University Student',
    minDownPct: 40,
    docs: [
      'Student ID + Own NID / Birth Certificate',
      'Earning Parent or Sibling as Co-Applicant',
      'Co-Applicant NID & 3 Months Bank Statement',
    ],
  },
};

export const EmiExchangeTools: React.FC<EmiExchangeToolsProps> = ({
  initialTool = 'emi',
  requestedTool,
  targetUpgradeProductId,
  products,
  onAddUpgradeWithExchange,
}) => {
  const [activeTab, setActiveTab] = useState<'emi' | 'cardless' | 'exchange'>(initialTool);
  const firstProduct = products[0] || FALLBACK_PRODUCT;

  // Bank Card EMI state
  const [selectedEmiProductId, setSelectedEmiProductId] = useState(firstProduct.id);
  const [customAmount, setCustomAmount] = useState<number>(firstProduct.variants[0]?.price || 0);
  const [selectedBankId, setSelectedBankId] = useState(PARTNER_BANKS[0].id);
  const [tenureMonths, setTenureMonths] = useState<number>(6);

  // Cardless EMI state
  const [cardlessProductId, setCardlessProductId] = useState(firstProduct.id);
  const [cardlessProfile, setCardlessProfile] = useState<CardlessProfile>('salaried');
  const [downPaymentPct, setDownPaymentPct] = useState<number>(30);
  const [cardlessMonths, setCardlessMonths] = useState<number>(9);

  // Exchange state
  const [oldDeviceId, setOldDeviceId] = useState(TRADE_IN_DEVICES[0].id);
  const [oldStorage, setOldStorage] = useState<string>(
    Object.keys(TRADE_IN_DEVICES[0].storageBonus)[0]
  );
  const [condition, setCondition] = useState<ConditionGrade>('mint');
  const [hasOriginalBox, setHasOriginalBox] = useState(true);
  const [upgradeTargetId, setUpgradeTargetId] = useState(
    targetUpgradeProductId || firstProduct.id
  );

  useEffect(() => {
    if (products.length === 0) return;
    if (!products.some((p) => p.id === selectedEmiProductId)) {
      setSelectedEmiProductId(products[0].id);
      setCustomAmount(products[0].variants[0]?.price || 0);
    }
    if (!products.some((p) => p.id === cardlessProductId)) {
      setCardlessProductId(products[0].id);
    }
    if (!targetUpgradeProductId && !products.some((p) => p.id === upgradeTargetId)) {
      setUpgradeTargetId(products[0].id);
    }
  }, [products, selectedEmiProductId, cardlessProductId, upgradeTargetId, targetUpgradeProductId]);

  useEffect(() => {
    if (targetUpgradeProductId) {
      setUpgradeTargetId(targetUpgradeProductId);
      setActiveTab('exchange');
    }
  }, [targetUpgradeProductId]);

  useEffect(() => {
    if (requestedTool && requestedTool.seq > 0) {
      setActiveTab(requestedTool.tab);
    }
  }, [requestedTool]);

  const handleSelectEmiProduct = (id: string) => {
    setSelectedEmiProductId(id);
    const found = products.find((p) => p.id === id);
    if (found) {
      setCustomAmount(found.variants[0]?.price || 0);
    }
  };

  const bank = PARTNER_BANKS.find((b) => b.id === selectedBankId) || PARTNER_BANKS[0];
  const validTenure = Math.min(tenureMonths, bank.maxMonths);
  const isZeroInterest = validTenure <= bank.zeroPercentMaxMonths;
  // Standard BD bank EMI interest factor for non-0% tenures beyond promo window
  const interestMultiplier = isZeroInterest ? 1 : 1 + validTenure * 0.0065;
  const totalPayable = Math.round(customAmount * interestMultiplier);
  const monthlyInstallment = Math.round(totalPayable / validTenure);

  // Cardless EMI calculations
  const cardlessDevice = products.find((p) => p.id === cardlessProductId) || firstProduct;
  const cardlessPrice = cardlessDevice.variants[0]?.price || 0;
  const profileInfo = CARDLESS_PROFILES[cardlessProfile];
  const effectiveDownPct = Math.max(downPaymentPct, profileInfo.minDownPct);
  const downPaymentAmount = Math.round((cardlessPrice * effectiveDownPct) / 100);
  const financedPrincipal = Math.max(0, cardlessPrice - downPaymentAmount);
  const cardlessServiceFee = Math.round(financedPrincipal * (cardlessMonths * 0.0125));
  const cardlessTotalInstallments = financedPrincipal + cardlessServiceFee;
  const cardlessMonthly = Math.round(cardlessTotalInstallments / cardlessMonths);

  // Exchange calculations
  const oldDevice =
    TRADE_IN_DEVICES.find((d) => d.id === oldDeviceId) || TRADE_IN_DEVICES[0];
  const storageOptions = Object.keys(oldDevice.storageBonus);
  const resolvedStorage = storageOptions.includes(oldStorage)
    ? oldStorage
    : storageOptions[0];
  const storageBonus = oldDevice.storageBonus[resolvedStorage] || 0;
  const boxBonus = hasOriginalBox ? 4000 : 0;
  const estimatedTradeIn = Math.round(
    (oldDevice.baseValue + storageBonus) * CONDITION_MULTIPLIER[condition].factor + boxBonus
  );

  const upgradeDevice =
    products.find((p) => p.id === upgradeTargetId) || firstProduct;
  const upgradePrice = upgradeDevice.variants[0]?.price || 0;
  const netPayableAfterTradeIn = Math.max(0, upgradePrice - estimatedTradeIn);

  return (
    <section
      id="emi-exchange"
      className="scroll-mt-16 py-16 bg-[#F4F3EF] dark:bg-[#0B0D11] border-t border-[#E5E7EB] dark:border-[#242934] transition-colors duration-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#C84B0F] dark:text-[#FB7D42] mb-2">
              Smart Financing, Cardless EMI &amp; Upgrade Desk
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111318] dark:text-[#F3F4F6]">
              EMI Calculator, Cardless Plans &amp; Trade-In
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1 max-w-2xl">
              Compare 31-bank Credit Card EMI, calculate Cardless EMI with just 30% down payment and NID verification, or lock in instant showroom trade-in credit.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#13161C] rounded-lg border border-[#E5E7EB] dark:border-[#242934] self-start"
            role="tablist"
            aria-label="Financing and Exchange Tools"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'emi'}
              onClick={() => setActiveTab('emi')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'emi'
                  ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                  : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Bank Card EMI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cardless'}
              onClick={() => setActiveTab('cardless')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'cardless'
                  ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                  : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Cardless EMI</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'exchange'}
              onClick={() => setActiveTab('exchange')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'exchange'
                  ? 'bg-[#111318] dark:bg-[#F3F4F6] text-white dark:text-[#111318]'
                  : 'text-[#4B5563] dark:text-[#9CA3AF] hover:text-[#111318] dark:hover:text-white'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Trade-In Estimator</span>
            </button>
          </div>
        </div>

        {activeTab === 'emi' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 md:p-8">
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="emi-product-select"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Select Device
                  </label>
                  <select
                    id="emi-product-select"
                    value={selectedEmiProductId}
                    onChange={(e) => handleSelectEmiProduct(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-sm text-[#111318] dark:text-[#F3F4F6] bg-white dark:bg-[#1A1E26] focus:outline-none focus:border-[#F26522]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatBDT(p.variants[0]?.price || 0)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="emi-custom-amount"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Order Amount (BDT)
                  </label>
                  <input
                    id="emi-custom-amount"
                    type="number"
                    min={10000}
                    max={500000}
                    step={500}
                    value={customAmount}
                    onChange={(e) =>
                      setCustomAmount(Math.max(10000, Number(e.target.value) || 10000))
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#1A1E26] text-sm font-mono tabular-nums text-[#111318] dark:text-[#F3F4F6] focus:outline-none focus:border-[#F26522]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Partner Bank Credit Card (31 Banks Supported)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PARTNER_BANKS.map((b) => {
                    const active = b.id === selectedBankId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSelectedBankId(b.id)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15 text-[#111318] dark:text-white'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#B4BAC6] hover:border-[#9CA3AF] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5 shrink-0 text-[#6B7280] dark:text-[#9CA3AF]" />
                        <span className="truncate">{b.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#374151] dark:text-[#D1D5DB]">
                    Installment Tenure
                  </span>
                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                    0% Interest up to {bank.zeroPercentMaxMonths} months
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[3, 6, 9, 12, 18, 24, 36].map((months) => {
                    const disabled = months > bank.maxMonths;
                    const active = validTenure === months;
                    return (
                      <button
                        key={months}
                        type="button"
                        disabled={disabled}
                        onClick={() => setTenureMonths(months)}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap shrink-0 ${
                          disabled
                            ? 'border-[#F1F1EE] dark:border-[#1E232E] text-[#D1D5DB] dark:text-[#3E4554] cursor-not-allowed'
                            : active
                              ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white cursor-pointer'
                              : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#9CA3AF] dark:hover:border-[#4B5563] cursor-pointer'
                        }`}
                      >
                        {months} Mo
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-xl bg-[#0F1115] dark:bg-[#1A1E26] border border-transparent dark:border-[#2D3340] text-white">
              <div>
                <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>{bank.name}</span>
                  <span className={isZeroInterest ? 'text-[#4ADE80] font-semibold' : 'text-[#F59E0B]'}>
                    {isZeroInterest ? '0% Interest Plan' : 'Standard Bank EMI'}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="text-xs text-[#9CA3AF]">Estimated Monthly Payment</div>
                  <div className="text-4xl font-bold font-mono tabular-nums text-white mt-1">
                    {formatBDT(monthlyInstallment)}
                    <span className="text-base font-normal text-[#9CA3AF]"> / mo</span>
                  </div>
                </div>

                <dl className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Principal Device Price</dt>
                    <dd className="font-mono tabular-nums">{formatBDT(customAmount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Selected Tenure</dt>
                    <dd className="font-mono tabular-nums">{validTenure} Months</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Total Payable</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#FB7D42]">
                      {formatBDT(totalPayable)}
                    </dd>
                  </div>
                </dl>
              </div>

              {bank.offerNote && (
                <div className="mt-6 pt-4 border-t border-white/10 text-xs text-[#D1D5DB] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <span>{bank.offerNote}</span>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'cardless' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 md:p-8">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <label
                  htmlFor="cardless-device-select"
                  className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                >
                  Select Smartphone or Laptop (Zero Credit Card Needed)
                </label>
                <select
                  id="cardless-device-select"
                  value={cardlessProductId}
                  onChange={(e) => setCardlessProductId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-sm text-[#111318] dark:text-[#F3F4F6] bg-white dark:bg-[#1A1E26] focus:outline-none focus:border-[#F26522]"
                >
                  {products.filter((p) => (p.variants[0]?.price || 0) >= 25000).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatBDT(p.variants[0]?.price || 0)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Applicant Profile
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(Object.keys(CARDLESS_PROFILES) as CardlessProfile[]).map((key) => {
                    const prof = CARDLESS_PROFILES[key];
                    const active = cardlessProfile === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setCardlessProfile(key);
                          setDownPaymentPct((curr) => Math.max(curr, prof.minDownPct));
                        }}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#9CA3AF] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#111318] dark:text-[#F3F4F6]">
                          {prof.label}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[#C84B0F] dark:text-[#FB7D42] mt-1">
                          Min {prof.minDownPct}% Down
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                    Down Payment Percentage
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[30, 35, 40, 50, 60].map((pct) => {
                      const disabled = pct < profileInfo.minDownPct;
                      const active = effectiveDownPct === pct;
                      return (
                        <button
                          key={pct}
                          type="button"
                          disabled={disabled}
                          onClick={() => setDownPaymentPct(pct)}
                          className={`px-3 py-2 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap ${
                            disabled
                              ? 'border-[#F1F1EE] dark:border-[#1E232E] text-[#D1D5DB] dark:text-[#3E4554] cursor-not-allowed'
                              : active
                                ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white cursor-pointer'
                                : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#9CA3AF] cursor-pointer'
                          }`}
                        >
                          {pct}%
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                    Repayment Duration
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[6, 9, 12].map((mo) => (
                      <button
                        key={mo}
                        type="button"
                        onClick={() => setCardlessMonths(mo)}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-mono tabular-nums font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          cardlessMonths === mo
                            ? 'border-[#111318] dark:border-[#F26522] bg-[#111318] dark:bg-[#F26522] text-white'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#9CA3AF]'
                        }`}
                      >
                        {mo} Months
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8F8F6] dark:bg-[#1A1E26] border border-[#E5E7EB] dark:border-[#2A303D]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111318] dark:text-white mb-2">
                  <FileCheck2 className="w-4 h-4 text-[#F26522]" />
                  <span>Required Documents ({profileInfo.label})</span>
                </div>
                <ul className="space-y-1 text-xs text-[#4B5563] dark:text-[#B4BAC6]">
                  {profileInfo.docs.map((doc) => (
                    <li key={doc}>· {doc}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-xl bg-[#0F1115] dark:bg-[#1A1E26] border border-transparent dark:border-[#2D3340] text-white">
              <div>
                <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>AliGadgets Cardless EMI</span>
                  <span className="text-[#4ADE80] font-semibold">Same-Day Approval</span>
                </div>

                <div className="mt-5">
                  <div className="text-xs text-[#9CA3AF]">
                    Pay Monthly ({cardlessMonths} Installments)
                  </div>
                  <div className="text-4xl font-bold font-mono tabular-nums text-white mt-1">
                    {formatBDT(cardlessMonthly)}
                    <span className="text-base font-normal text-[#9CA3AF]"> / mo</span>
                  </div>
                </div>

                <dl className="mt-6 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Device Retail Price</dt>
                    <dd className="font-mono tabular-nums">{formatBDT(cardlessPrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">
                      Initial Down Payment ({effectiveDownPct}%)
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#4ADE80]">
                      {formatBDT(downPaymentAmount)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Financed Balance</dt>
                    <dd className="font-mono tabular-nums">{formatBDT(financedPrincipal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Total Monthly Sum</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#FB7D42]">
                      {formatBDT(cardlessTotalInstallments)}
                    </dd>
                  </div>
                </dl>
              </div>

              <p className="mt-6 pt-4 border-t border-white/10 text-xs text-[#D1D5DB]">
                Walk into Jamuna Future Park or Bashundhara City with your NID and bank statement for 45-minute Cardless EMI handover.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] p-6 md:p-8">
            <div className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="trade-old-device"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Your Current Device
                  </label>
                  <select
                    id="trade-old-device"
                    value={oldDeviceId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setOldDeviceId(nextId);
                      const nextDev = TRADE_IN_DEVICES.find((d) => d.id === nextId);
                      if (nextDev) {
                        setOldStorage(Object.keys(nextDev.storageBonus)[0]);
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-sm text-[#111318] dark:text-[#F3F4F6] bg-white dark:bg-[#1A1E26] focus:outline-none focus:border-[#F26522]"
                  >
                    {TRADE_IN_DEVICES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="trade-old-storage"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Storage Capacity
                  </label>
                  <select
                    id="trade-old-storage"
                    value={resolvedStorage}
                    onChange={(e) => setOldStorage(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-sm text-[#111318] dark:text-[#F3F4F6] bg-white dark:bg-[#1A1E26] focus:outline-none focus:border-[#F26522]"
                  >
                    {storageOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Physical &amp; Battery Condition
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(Object.keys(CONDITION_MULTIPLIER) as ConditionGrade[]).map((grade) => {
                    const item = CONDITION_MULTIPLIER[grade];
                    const active = condition === grade;
                    return (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => setCondition(grade)}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F26522] bg-[#F26522]/5 dark:bg-[#F26522]/15'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#9CA3AF] dark:hover:border-[#4B5563]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#111318] dark:text-[#F3F4F6]">
                          {item.label}
                        </div>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1 leading-snug">
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label
                    htmlFor="trade-target-device"
                    className="block text-xs font-semibold text-[#374151] dark:text-[#D1D5DB] mb-1.5"
                  >
                    Upgrade To
                  </label>
                  <select
                    id="trade-target-device"
                    value={upgradeTargetId}
                    onChange={(e) => setUpgradeTargetId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-sm text-[#111318] dark:text-[#F3F4F6] bg-white dark:bg-[#1A1E26] focus:outline-none focus:border-[#F26522]"
                  >
                    {products.filter((p) => (p.variants[0]?.price || 0) >= 80000).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatBDT(p.variants[0]?.price || 0)})
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] cursor-pointer text-xs font-medium text-[#111318] dark:text-[#F3F4F6]">
                  <input
                    type="checkbox"
                    checked={hasOriginalBox}
                    onChange={(e) => setHasOriginalBox(e.target.checked)}
                    className="accent-[#F26522] w-4 h-4"
                  />
                  <span>Includes Original IMEI Box (+৳4,000)</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-xl bg-[#0F1115] dark:bg-[#1A1E26] border border-transparent dark:border-[#2D3340] text-white">
              <div>
                <div className="text-xs text-[#9CA3AF]">
                  Instant Exchange Valuation ({oldDevice.name} · {resolvedStorage})
                </div>
                <div className="text-3xl font-bold font-mono tabular-nums text-[#4ADE80] mt-1">
                  -{formatBDT(estimatedTradeIn)}
                </div>

                <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">{upgradeDevice.name} Price</dt>
                    <dd className="font-mono tabular-nums">{formatBDT(upgradePrice)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9CA3AF]">Estimated Trade-In Credit</dt>
                    <dd className="font-mono tabular-nums text-[#4ADE80]">
                      -{formatBDT(estimatedTradeIn)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-white/10">
                    <dt className="font-semibold text-white">Net Balance to Pay</dt>
                    <dd className="font-mono tabular-nums font-bold text-[#FB7D42]">
                      {formatBDT(netPayableAfterTradeIn)}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-[#9CA3AF] mt-4">
                  Final inspection takes 15 minutes at Jamuna Future Park or Bashundhara City exchange desks. Remaining balance supports 0% Bank EMI or Cardless EMI.
                </p>
              </div>

              {onAddUpgradeWithExchange && (
                <button
                  type="button"
                  onClick={() => onAddUpgradeWithExchange(upgradeDevice.id)}
                  className="mt-5 w-full py-2.5 px-4 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer"
                >
                  Inspect {upgradeDevice.name} &amp; Lock Upgrade
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
