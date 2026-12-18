'use client';

import React, { useState } from 'react';
import { Laptop, Smartphone, Headphones, BatteryCharging, Speaker } from 'lucide-react';
import { Product } from '../data/catalog';

interface DeviceIllustrationProps {
  product: Product;
  className?: string;
  activeColorHex?: string;
}

export const DeviceIllustration: React.FC<DeviceIllustrationProps> = ({
  product,
  className = '',
  activeColorHex,
}) => {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#F3F2EE] dark:bg-[#181C24] ${className}`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] dark:brightness-95"
        />
      </div>
    );
  }

  const accent = activeColorHex || product.colors[0]?.hex || '#27292D';

  const renderHardwareSvg = () => {
    switch (product.illustrationType) {
      case 'ipad':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="64" y="28" width="192" height="176" rx="14" fill="#18191D" stroke="#3F424A" strokeWidth="2.5" />
            <rect x="74" y="38" width="172" height="156" rx="8" fill="url(#ipadGrad)" />
            <circle cx="160" cy="33" r="1.8" fill="#525660" />
            <rect x="86" y="182" width="148" height="3.5" rx="1.75" fill="rgba(255,255,255,0.45)" />
            <rect x="268" y="42" width="9" height="148" rx="4.5" fill="#ECEEF2" stroke="#C5C9D2" strokeWidth="1" />
            <polygon points="268,42 277,42 272.5,31" fill="#D4D7DF" />
            <defs>
              <linearGradient id="ipadGrad" x1="74" y1="38" x2="246" y2="194" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1B2335" />
                <stop offset="50%" stopColor="#2F405C" />
                <stop offset="100%" stopColor="#F26522" stopOpacity="0.65" />
              </linearGradient>
            </defs>
          </svg>
        );
      case 'pixel':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="114" y="20" width="92" height="196" rx="18" fill={accent} stroke="#1F2125" strokeWidth="2.5" />
            <rect x="122" y="54" width="76" height="24" rx="12" fill="#151619" />
            <circle cx="137" cy="66" r="6" fill="#2A2D35" stroke="#4D5260" strokeWidth="1.2" />
            <circle cx="155" cy="66" r="6" fill="#2A2D35" stroke="#4D5260" strokeWidth="1.2" />
            <circle cx="173" cy="66" r="5" fill="#2A2D35" stroke="#4D5260" strokeWidth="1.2" />
            <circle cx="187" cy="66" r="2.5" fill="#E5DFC8" />
            <circle cx="160" cy="122" r="9" fill="rgba(255,255,255,0.22)" />
          </svg>
        );
      case 'foldable':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="74" y="26" width="172" height="186" rx="14" fill="#18191D" stroke="#464A54" strokeWidth="2.5" />
            <rect x="82" y="34" width="76" height="170" rx="6" fill="url(#foldGradL)" />
            <rect x="162" y="34" width="76" height="170" rx="6" fill="url(#foldGradR)" />
            <line x1="160" y1="28" x2="160" y2="210" stroke="#0B0C0E" strokeWidth="3" />
            <rect x="158" y="38" width="4" height="162" fill="rgba(255,255,255,0.08)" />
            <defs>
              <linearGradient id="foldGradL" x1="82" y1="34" x2="158" y2="204" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1B2A4A" />
                <stop offset="100%" stopColor="#3B5B8C" />
              </linearGradient>
              <linearGradient id="foldGradR" x1="162" y1="34" x2="238" y2="204" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B5B8C" />
                <stop offset="100%" stopColor="#F26522" stopOpacity="0.7" />
              </linearGradient>
            </defs>
          </svg>
        );
      case 'watch':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="136" y="18" width="48" height="44" rx="8" fill="#2A2D34" />
            <rect x="136" y="178" width="48" height="44" rx="8" fill="#2A2D34" />
            <rect x="108" y="54" width="104" height="132" rx="28" fill={accent} stroke="#3B3E47" strokeWidth="2.5" />
            <circle cx="160" cy="120" r="40" fill="#0F1115" stroke="#2D3038" strokeWidth="2" />
            <circle cx="160" cy="120" r="32" fill="none" stroke="#F26522" strokeWidth="3" strokeDasharray="150 55" />
            <line x1="160" y1="120" x2="160" y2="96" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="160" y1="120" x2="178" y2="128" stroke="#F26522" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="212" y="102" width="7" height="34" rx="3.5" fill="#F26522" />
          </svg>
        );
      case 'headphones':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <path d="M84 128 C84 62, 236 62, 236 128" fill="none" stroke={accent} strokeWidth="14" strokeLinecap="round" />
            <rect x="70" y="114" width="32" height="68" rx="16" fill={accent} stroke="#44474E" strokeWidth="1.5" />
            <rect x="218" y="114" width="32" height="68" rx="16" fill={accent} stroke="#44474E" strokeWidth="1.5" />
            <rect x="94" y="122" width="12" height="52" rx="6" fill="#2B2E34" />
            <rect x="214" y="122" width="12" height="52" rx="6" fill="#2B2E34" />
            <circle cx="85" cy="148" r="3" fill="#F26522" />
          </svg>
        );
      case 'marshall':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="58" y="54" width="204" height="132" rx="12" fill={accent} stroke="#3B3D42" strokeWidth="3" />
            <rect x="68" y="84" width="184" height="92" rx="6" fill="#141518" stroke="#D4AF37" strokeWidth="1.5" />
            <rect x="68" y="62" width="184" height="18" rx="4" fill="#2B2B2D" />
            <circle cx="102" cy="71" r="4.5" fill="#D4AF37" />
            <circle cx="122" cy="71" r="4.5" fill="#D4AF37" />
            <circle cx="142" cy="71" r="4.5" fill="#D4AF37" />
            <rect x="220" y="67" width="16" height="8" rx="2" fill="#F26522" />
            <text x="160" y="136" textAnchor="middle" fill="#D4AF37" fontSize="18" fontWeight="700" fontFamily="serif" fontStyle="italic">Marshall</text>
          </svg>
        );
      case 'powerbank':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="108" y="32" width="104" height="176" rx="14" fill="#26282E" stroke="#3F424A" strokeWidth="2" />
            <rect x="122" y="54" width="76" height="56" rx="8" fill="#0F1115" stroke="#34373F" strokeWidth="1.2" />
            <text x="160" y="80" textAnchor="middle" fill="#F26522" fontSize="15" fontWeight="700" fontFamily="monospace">250W</text>
            <text x="160" y="98" textAnchor="middle" fill="#9CA3AF" fontSize="9" fontFamily="monospace">27,650 mAh</text>
            <rect x="128" y="176" width="22" height="9" rx="3" fill="#111318" stroke="#6B7280" strokeWidth="1" />
            <rect x="158" y="176" width="22" height="9" rx="3" fill="#111318" stroke="#6B7280" strokeWidth="1" />
          </svg>
        );
      case 'charger':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="104" y="62" width="112" height="122" rx="16" fill={accent} stroke="#42464F" strokeWidth="2" />
            <rect x="122" y="142" width="22" height="9" rx="3" fill="#111318" />
            <rect x="150" y="142" width="22" height="9" rx="3" fill="#111318" />
            <rect x="178" y="142" width="22" height="9" rx="3" fill="#111318" />
            <text x="160" y="108" textAnchor="middle" fill="#111318" fontSize="16" fontWeight="700" fontFamily="monospace">100W GaN</text>
            <rect x="136" y="42" width="10" height="20" rx="2" fill="#9CA3AF" />
            <rect x="174" y="42" width="10" height="20" rx="2" fill="#9CA3AF" />
          </svg>
        );
      case 'drone':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <line x1="74" y1="68" x2="246" y2="172" stroke="#4B5563" strokeWidth="7" strokeLinecap="round" />
            <line x1="246" y1="68" x2="74" y2="172" stroke="#4B5563" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="74" cy="68" rx="36" ry="7" fill="#1F2937" opacity="0.7" />
            <ellipse cx="246" cy="68" rx="36" ry="7" fill="#1F2937" opacity="0.7" />
            <ellipse cx="74" cy="172" rx="36" ry="7" fill="#1F2937" opacity="0.7" />
            <ellipse cx="246" cy="172" rx="36" ry="7" fill="#1F2937" opacity="0.7" />
            <rect x="132" y="88" width="56" height="72" rx="16" fill={accent} stroke="#374151" strokeWidth="2" />
            <circle cx="160" cy="154" r="11" fill="#111318" stroke="#F26522" strokeWidth="2" />
            <circle cx="160" cy="154" r="5" fill="#3B82F6" opacity="0.75" />
          </svg>
        );
      case 'case':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="112" y="24" width="96" height="192" rx="18" fill="#1E2024" stroke="#3F424A" strokeWidth="2.5" />
            <rect x="122" y="34" width="32" height="32" rx="8" fill="#111318" stroke="#F26522" strokeWidth="1.5" />
            <circle cx="160" cy="118" r="24" fill="none" stroke="#F26522" strokeWidth="4" />
            <rect x="157" y="148" width="6" height="16" rx="3" fill="#F26522" />
          </svg>
        );
      case 'speaker':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="52" y="80" width="216" height="84" rx="42" fill={accent} stroke="#2C2F36" strokeWidth="2.5" />
            <ellipse cx="56" cy="122" rx="12" ry="38" fill="#1A1C20" stroke="#F26522" strokeWidth="1.5" />
            <ellipse cx="264" cy="122" rx="12" ry="38" fill="#1A1C20" stroke="#F26522" strokeWidth="1.5" />
            <rect x="126" y="114" width="68" height="18" rx="4" fill="#F26522" />
            <text x="160" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">JBL</text>
          </svg>
        );
      case 'nothing':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="114" y="20" width="92" height="196" rx="18" fill={accent} stroke="#2C2F36" strokeWidth="2.5" />
            <rect x="122" y="28" width="76" height="180" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
            <circle cx="144" cy="52" r="9" fill="#151619" stroke="#D1D5DB" strokeWidth="1.5" />
            <circle cx="164" cy="52" r="8" fill="#151619" stroke="#D1D5DB" strokeWidth="1.5" />
            <circle cx="160" cy="116" r="24" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeDasharray="34 12" />
            <circle cx="160" cy="116" r="9" fill="none" stroke="#F26522" strokeWidth="2.5" />
            <line x1="160" y1="154" x2="160" y2="182" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <circle cx="160" cy="192" r="2.5" fill="#F26522" />
          </svg>
        );
      case 'laptop':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="58" y="36" width="204" height="128" rx="10" fill="#18191D" stroke="#42464F" strokeWidth="2.5" />
            <rect x="66" y="44" width="188" height="112" rx="5" fill="url(#laptopGrad)" />
            <path d="M36 168 L284 168 L272 186 L48 186 Z" fill={accent} stroke="#42464F" strokeWidth="2" />
            <rect x="134" y="172" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.35)" />
            <defs>
              <linearGradient id="laptopGrad" x1="66" y1="44" x2="254" y2="156" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#141824" />
                <stop offset="55%" stopColor="#2A3A5A" />
                <stop offset="100%" stopColor="#F26522" stopOpacity="0.6" />
              </linearGradient>
            </defs>
          </svg>
        );
      case 'macmini':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="76" y="88" width="168" height="58" rx="14" fill="#D4D7DF" stroke="#9CA3AF" strokeWidth="2" />
            <rect x="76" y="132" width="168" height="16" rx="6" fill="#23262D" />
            <rect x="114" y="114" width="14" height="5" rx="2" fill="#1F2024" />
            <rect x="136" y="114" width="14" height="5" rx="2" fill="#1F2024" />
            <circle cx="164" cy="116.5" r="2.5" fill="#1F2024" />
            <circle cx="222" cy="116.5" r="2.2" fill="#F26522" />
          </svg>
        );
      case 'monitor':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="44" y="32" width="232" height="136" rx="8" fill="#14161B" stroke="#3E434D" strokeWidth="2.5" />
            <rect x="52" y="40" width="216" height="120" rx="4" fill="url(#monGrad)" />
            <rect x="148" y="168" width="24" height="30" fill="#2C3038" />
            <path d="M104 198 L216 198 L224 206 L96 206 Z" fill="#373B45" />
            <defs>
              <linearGradient id="monGrad" x1="52" y1="40" x2="268" y2="160" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0F172A" />
                <stop offset="50%" stopColor="#1E3A5F" />
                <stop offset="100%" stopColor="#F26522" stopOpacity="0.7" />
              </linearGradient>
            </defs>
          </svg>
        );
      case 'ssd':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="92" y="44" width="136" height="152" rx="16" fill="#202227" stroke="#3F424A" strokeWidth="2.5" />
            <line x1="106" y1="74" x2="214" y2="74" stroke="#34373F" strokeWidth="2" />
            <line x1="106" y1="84" x2="214" y2="84" stroke="#34373F" strokeWidth="2" />
            <line x1="106" y1="94" x2="214" y2="94" stroke="#34373F" strokeWidth="2" />
            <text x="160" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="monospace">2,000 MB/s</text>
            <rect x="144" y="186" width="32" height="10" rx="3" fill="#F26522" />
          </svg>
        );
      case 'camera':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="134" y="106" width="52" height="98" rx="12" fill="#1E2025" stroke="#3B3F48" strokeWidth="2" />
            <rect x="140" y="116" width="40" height="30" rx="4" fill="#111318" stroke="#F26522" strokeWidth="1.2" />
            <rect x="150" y="76" width="20" height="30" rx="4" fill="#2D313A" />
            <rect x="136" y="42" width="48" height="40" rx="10" fill="#1F2228" stroke="#42464F" strokeWidth="2" />
            <circle cx="160" cy="62" r="12" fill="#0F1115" stroke="#F26522" strokeWidth="2" />
            <circle cx="160" cy="62" r="5" fill="#3B82F6" opacity="0.8" />
            <circle cx="160" cy="176" r="6" fill="#F26522" />
          </svg>
        );
      case 'router':
        return (
          <svg viewBox="0 0 320 240" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
            <rect x="86" y="46" width="68" height="148" rx="22" fill="#F1F2F4" stroke="#C5C9D2" strokeWidth="2" />
            <rect x="166" y="58" width="68" height="136" rx="22" fill="#E5E7EB" stroke="#C5C9D2" strokeWidth="2" />
            <ellipse cx="120" cy="54" rx="22" ry="5" fill="#D1D5DB" />
            <ellipse cx="200" cy="66" rx="22" ry="5" fill="#D1D5DB" />
            <circle cx="120" cy="174" r="3" fill="#22C55E" />
            <circle cx="200" cy="174" r="3" fill="#22C55E" />
            <text x="120" y="124" textAnchor="middle" fill="#374151" fontSize="11" fontWeight="700" fontFamily="monospace">Wi-Fi 7</text>
          </svg>
        );
      default: {
        const Icon =
          product.category === 'mac-laptops'
            ? Laptop
            : product.category === 'audio-sound'
              ? Headphones
              : product.category === 'power-charging'
                ? BatteryCharging
                : product.category === 'cases-style'
                  ? Speaker
                  : Smartphone;
        return (
          <div className="flex flex-col items-center justify-center gap-2 text-[#525866]">
            <Icon className="w-12 h-12 stroke-[1.5]" />
            <span className="text-xs font-medium tracking-wide">{product.brand}</span>
          </div>
        );
      }
    }
  };

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F4F3EF] via-[#ECEAE3] to-[#E5E2D9] dark:from-[#1B1F29] dark:via-[#161922] dark:to-[#11141B] ${className}`}
    >
      <div className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-[1.03]">
        {renderHardwareSvg()}
      </div>
    </div>
  );
};
