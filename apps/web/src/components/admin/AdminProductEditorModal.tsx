'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X, ShieldAlert, Image as ImageIcon } from 'lucide-react';
import {
  BrandDirectoryEntry,
  CategoryNode,
  ColorOption,
  Product,
  ProductCondition,
  StorageVariant,
} from '../../data/catalog';
import { slugifyId } from '../../lib/slug';

const ILLUSTRATION_TYPES: NonNullable<Product['illustrationType']>[] = [
  'pixel',
  'foldable',
  'ipad',
  'laptop',
  'macmini',
  'monitor',
  'ssd',
  'headphones',
  'speaker',
  'marshall',
  'watch',
  'charger',
  'powerbank',
  'drone',
  'camera',
  'router',
  'case',
  'nothing',
];

const STUDIO_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'iPhone Titanium', url: '/assets/images/product_iphone_titanium_1797134168088.jpg' },
  { label: 'Galaxy Ultra', url: '/assets/images/product_galaxy_ultra_1797134168091.jpg' },
  { label: 'Pixel Flagship', url: '/assets/images/product_pixel_flagship_1797227784878.jpg' },
  { label: 'MacBook Pro/Air', url: '/assets/images/product_macbook_silver_1797134168171.jpg' },
  { label: 'OLED Creator Laptop', url: '/assets/images/product_oled_creator_laptop_1797227786955.jpg' },
  { label: 'iPad Pro / Tablet', url: '/assets/images/product_ipad_pro_oled_1797227785456.jpg' },
  { label: 'Audio & Watch', url: '/assets/images/product_audio_watch_1797134168890.jpg' },
  { label: 'ANC Headphones', url: '/assets/images/product_sony_anc_headphones_1797227785479.jpg' },
  { label: 'Marshall Speaker', url: '/assets/images/product_marshall_speaker_1797227786966.jpg' },
  { label: 'Camera Drone', url: '/assets/images/product_dji_camera_drone_1797227787201.jpg' },
];

interface AdminProductEditorModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  canEditFullProduct: boolean;
  canEditInventory: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSaveFull: (product: Product) => Promise<void>;
  onSaveInventoryOnly: (product: Product) => Promise<void>;
}

export const AdminProductEditorModal: React.FC<AdminProductEditorModalProps> = ({
  isOpen,
  editingProduct,
  categories,
  brands,
  canEditFullProduct,
  canEditInventory,
  isSaving,
  onClose,
  onSaveFull,
  onSaveInventoryOnly,
}) => {
  const defaultCategory = categories[0]?.id || 'phones-tablets';
  const defaultSub = categories[0]?.subCategories[0] || {
    id: 'iphone',
    label: 'Apple iPhone',
  };
  const defaultBrand = brands[0]?.name || 'Apple';

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState(defaultBrand);
  const [category, setCategory] = useState(defaultCategory);
  const [subCategoryId, setSubCategoryId] = useState(defaultSub.id);
  const [subCategoryLabel, setSubCategoryLabel] = useState(defaultSub.label);
  const [condition, setCondition] = useState<ProductCondition>('Brand New');
  const [batteryHealthNote, setBatteryHealthNote] = useState('');
  const [tagline, setTagline] = useState('');
  const [image, setImage] = useState('');
  const [illustrationType, setIllustrationType] =
    useState<NonNullable<Product['illustrationType']>>('pixel');
  const [status, setStatus] = useState<Product['status']>('In Stock');
  const [warrantySummary, setWarrantySummary] = useState('1 Year Official International Warranty');
  const [variants, setVariants] = useState<StorageVariant[]>([
    { label: '256GB', price: 119999, regularPrice: 129999 },
  ]);
  const [colors, setColors] = useState<ColorOption[]>([
    { name: 'Titanium Black', hex: '#1F242E' },
  ]);
  const [specs, setSpecs] = useState({
    display: '',
    chipset: '',
    camera: '',
    battery: '',
    connectivity: '',
    weight: '',
  });
  const [featured, setFeatured] = useState(false);
  const [isHotDeal, setIsHotDeal] = useState(false);
  const [emiZeroEligible, setEmiZeroEligible] = useState(true);
  const [description, setDescription] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorText(null);
    if (editingProduct) {
      setId(editingProduct.id);
      setName(editingProduct.name);
      setBrand(editingProduct.brand);
      setCategory(editingProduct.category);
      setSubCategoryId(editingProduct.subCategoryId);
      setSubCategoryLabel(editingProduct.subCategoryLabel);
      setCondition(editingProduct.condition);
      setBatteryHealthNote(editingProduct.batteryHealthNote || '');
      setTagline(editingProduct.tagline);
      setImage(editingProduct.image || '');
      setIllustrationType(editingProduct.illustrationType || 'pixel');
      setStatus(editingProduct.status);
      setWarrantySummary(editingProduct.warrantySummary);
      setVariants(
        editingProduct.variants.length
          ? editingProduct.variants.map((v) => ({ ...v }))
          : [{ label: 'Standard', price: 0 }]
      );
      setColors(
        editingProduct.colors.length
          ? editingProduct.colors.map((c) => ({ ...c }))
          : [{ name: 'Obsidian', hex: '#1F242E' }]
      );
      setSpecs({ ...editingProduct.specs });
      setFeatured(Boolean(editingProduct.featured));
      setIsHotDeal(Boolean(editingProduct.isHotDeal));
      setEmiZeroEligible(Boolean(editingProduct.emiZeroEligible));
      setDescription(editingProduct.description);
    } else {
      const cat = categories[0];
      const sub = cat?.subCategories[0];
      setId('');
      setName('');
      setBrand(brands[0]?.name || 'Apple');
      setCategory(cat?.id || 'phones-tablets');
      setSubCategoryId(sub?.id || 'general');
      setSubCategoryLabel(sub?.label || 'Flagship');
      setCondition('Brand New');
      setBatteryHealthNote('');
      setTagline('');
      setImage('');
      setIllustrationType('pixel');
      setStatus('In Stock');
      setWarrantySummary('1 Year Official International Warranty');
      setVariants([{ label: '256GB', price: 99999, regularPrice: 108999 }]);
      setColors([{ name: 'Graphite Black', hex: '#1F242E' }]);
      setSpecs({
        display: '6.7" LTPO OLED 120Hz',
        chipset: 'Flagship Octa-Core 3nm',
        camera: '50MP Pro Triple Camera',
        battery: '5,000mAh · Fast Charge',
        connectivity: '5G · Wi-Fi 7 · USB-C',
        weight: '198g',
      });
      setFeatured(false);
      setIsHotDeal(false);
      setEmiZeroEligible(true);
      setDescription('');
    }
  }, [isOpen, editingProduct, categories, brands]);

  if (!isOpen) return null;

  const activeCategoryNode = categories.find((c) => c.id === category);
  const subCategories = activeCategoryNode?.subCategories || [];
  const inventoryOnlyMode = !canEditFullProduct && canEditInventory;

  const handleCategoryChange = (nextCatId: string) => {
    setCategory(nextCatId);
    const node = categories.find((c) => c.id === nextCatId);
    if (node && node.subCategories.length > 0) {
      setSubCategoryId(node.subCategories[0].id);
      setSubCategoryLabel(node.subCategories[0].label);
    } else {
      setSubCategoryId('general');
      setSubCategoryLabel('General');
    }
  };

  const handleSubCategoryChange = (nextSubId: string) => {
    setSubCategoryId(nextSubId);
    const found = subCategories.find((s) => s.id === nextSubId);
    if (found) setSubCategoryLabel(found.label);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    if (!name.trim() || name.trim().length < 2) {
      setErrorText('Product name must be at least 2 characters.');
      return;
    }
    if (variants.length === 0 || variants.some((v) => !v.label.trim() || Number(v.price) < 0)) {
      setErrorText('Please include at least one valid storage/edition variant with a valid BDT price.');
      return;
    }
    if (image.trim().length > 1000) {
      setErrorText('Image URL must be under 1,000 characters (use HTTPS URL or /assets/ path).');
      return;
    }

    const finalId = editingProduct ? editingProduct.id : slugifyId(id || name, 'prod');
    const payload: Product = {
      id: finalId,
      name: name.trim(),
      brand: brand.trim(),
      category,
      subCategoryId: slugifyId(subCategoryId || subCategoryLabel, 'sub'),
      subCategoryLabel: subCategoryLabel.trim() || 'General',
      condition,
      batteryHealthNote: condition === 'Certified Pre-Owned' ? batteryHealthNote.trim() : undefined,
      tagline: tagline.trim() || `${brand} ${name.trim()}`,
      image: image.trim() || undefined,
      illustrationType,
      status,
      warrantySummary: warrantySummary.trim() || '1 Year AliGadgets Care Warranty',
      variants: variants.map((v) => ({
        label: v.label.trim(),
        price: Math.max(0, Math.round(Number(v.price) || 0)),
        regularPrice:
          v.regularPrice && Number(v.regularPrice) > Number(v.price)
            ? Math.round(Number(v.regularPrice))
            : undefined,
      })),
      colors: colors.map((c) => ({
        name: c.name.trim() || 'Standard',
        hex: c.hex.trim() || '#1F242E',
      })),
      specs: {
        display: specs.display.trim() || '—',
        chipset: specs.chipset.trim() || '—',
        camera: specs.camera.trim() || '—',
        battery: specs.battery.trim() || '—',
        connectivity: specs.connectivity.trim() || '—',
        weight: specs.weight.trim() || '—',
      },
      featured,
      isHotDeal,
      emiZeroEligible,
      description:
        description.trim() ||
        `${brand} ${name.trim()} available with official sealed IMEI check and up to 36-month bank EMI at AliGadgets.`,
    };

    try {
      if (inventoryOnlyMode) {
        await onSaveInventoryOnly(payload);
      } else {
        await onSaveFull(payload);
      }
      onClose();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? `Edit ${editingProduct.name}` : 'Upload New Product'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white dark:bg-[#13161C] text-[#111318] dark:text-[#F3F4F6] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold">
              {editingProduct
                ? inventoryOnlyMode
                  ? `Stock & Pricing: ${editingProduct.name}`
                  : `Edit Product: ${editingProduct.name}`
                : 'Upload New Gadget to Catalog'}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              {inventoryOnlyMode
                ? 'Inventory Officer Mode · Only variants, BDT pricing, stock status, and deal flags are editable.'
                : 'Configure product identity, dynamic brand & category, storage variants, colors, and technical specs.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="p-2 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white hover:bg-[#F4F3EF] dark:hover:bg-[#1E222B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
          {inventoryOnlyMode && (
            <div className="p-3.5 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1810] border border-[#FED7AA] dark:border-[#9A3412] flex items-start gap-2.5 text-xs text-[#9A3412] dark:text-[#FDBA74]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                You are signed in as <strong>Inventory &amp; Pricing Officer</strong>. Core title, brand, category, and specs are locked by security rules.
              </span>
            </div>
          )}

          {errorText && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#2A1517] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#DC2626] dark:text-[#FCA5A5]">
              {errorText}
            </div>
          )}

          {/* 1. Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Product Title *</label>
              <input
                type="text"
                required
                disabled={inventoryOnlyMode}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. iPhone 17 Pro Max"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60 focus:outline-none focus:border-[#F26522]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Slug ID {editingProduct ? '(Locked)' : '(Auto if empty)'}
              </label>
              <input
                type="text"
                disabled={Boolean(editingProduct) || inventoryOnlyMode}
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="iphone-17-pro-max"
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-mono disabled:opacity-60 focus:outline-none focus:border-[#F26522]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Authorized Brand *</label>
              <select
                disabled={inventoryOnlyMode}
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60 focus:outline-none focus:border-[#F26522]"
              >
                {brands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Primary Category *</label>
              <select
                disabled={inventoryOnlyMode}
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60 focus:outline-none focus:border-[#F26522]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Sub-Category *</label>
              {subCategories.length > 0 ? (
                <select
                  disabled={inventoryOnlyMode}
                  value={subCategoryId}
                  onChange={(e) => handleSubCategoryChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60 focus:outline-none focus:border-[#F26522]"
                >
                  {subCategories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  disabled={inventoryOnlyMode}
                  value={subCategoryLabel}
                  onChange={(e) => {
                    setSubCategoryLabel(e.target.value);
                    setSubCategoryId(slugifyId(e.target.value, 'sub'));
                  }}
                  placeholder="Sub-category label"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60"
                />
              )}
            </div>
          </div>

          {/* 2. Commercial State & Image */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F1F1EE] dark:border-[#242934]">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Condition</label>
              <select
                disabled={inventoryOnlyMode}
                value={condition}
                onChange={(e) => setCondition(e.target.value as ProductCondition)}
                className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60"
              >
                <option value="Brand New">Brand New (Sealed)</option>
                <option value="Certified Pre-Owned">Certified Pre-Owned (ReNew)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Availability Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Product['status'])}
                className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm focus:outline-none focus:border-[#F26522]"
              >
                <option value="In Stock">In Stock</option>
                <option value="Pre-Order">Pre-Order</option>
                <option value="Limited Stock">Limited Stock</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Fallback Artwork Style</label>
              <select
                disabled={inventoryOnlyMode}
                value={illustrationType}
                onChange={(e) =>
                  setIllustrationType(e.target.value as NonNullable<Product['illustrationType']>)
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60"
              >
                {ILLUSTRATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {condition === 'Certified Pre-Owned' && (
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold mb-1.5">
                  ReNew Battery &amp; Lab Inspection Note
                </label>
                <input
                  type="text"
                  disabled={inventoryOnlyMode}
                  value={batteryHealthNote}
                  onChange={(e) => setBatteryHealthNote(e.target.value)}
                  placeholder="96% Battery Health · 42-Point Lab Checked · Original Box"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60"
                />
              </div>
            )}

            <div className="sm:col-span-2 space-y-2.5">
              <label className="block text-xs font-semibold">
                Product Image URL or Studio Photo Preset (max 1,000 chars)
              </label>
              <div className="flex items-start gap-3">
                <div className="w-16 h-12 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#F4F3EF] dark:bg-[#1E222B] overflow-hidden flex items-center justify-center shrink-0">
                  {image.trim() ? (
                    <img
                      src={image.trim()}
                      alt="Product preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[#9CA3AF]" />
                  )}
                </div>
                <input
                  type="text"
                  disabled={inventoryOnlyMode}
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://... or choose a studio preset below"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-mono disabled:opacity-60"
                />
              </div>
              {!inventoryOnlyMode && (
                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_IMAGE_PRESETS.map((preset) => {
                    const selected = image.trim() === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImage(preset.url)}
                        className={`px-2 py-1 rounded-md border text-[10px] font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#F26522] bg-[#FFF3ED] dark:bg-[#2B1810] text-[#F26522]'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#D1D5DB] hover:border-[#F26522]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Warranty Summary</label>
              <input
                type="text"
                disabled={inventoryOnlyMode}
                value={warrantySummary}
                onChange={(e) => setWarrantySummary(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs disabled:opacity-60"
              />
            </div>
          </div>

          {/* 3. Dynamic Variants & BDT Pricing */}
          <div className="pt-2 border-t border-[#F1F1EE] dark:border-[#242934] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Storage / Edition Variants &amp; BDT Pricing (max 10)
                </h3>
              </div>
              {variants.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      { label: '512GB', price: prev[0]?.price || 129999 },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F3EF] dark:bg-[#1E222B] text-xs font-semibold hover:bg-[#F26522] hover:text-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Variant</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2.5 items-center bg-[#FAFAFA] dark:bg-[#0F1115] p-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#242934]"
                >
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={v.label}
                      disabled={inventoryOnlyMode && idx < (editingProduct?.variants.length || 0)}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                        )
                      }
                      placeholder="256GB / Standard"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-medium"
                    />
                  </div>
                  <div className="col-span-4">
                    <input
                      type="number"
                      min={0}
                      value={v.price}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, price: Number(e.target.value) } : item
                          )
                        )
                      }
                      placeholder="Offer Price (৳)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-mono tabular-nums"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={0}
                      value={v.regularPrice ?? ''}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  regularPrice: e.target.value ? Number(e.target.value) : undefined,
                                }
                              : item
                          )
                        )
                      }
                      placeholder="Regular MRP (৳)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs font-mono tabular-nums"
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    {variants.length > 1 && !inventoryOnlyMode && (
                      <button
                        type="button"
                        onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove variant"
                        className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Commercial Toggles */}
            <div className="flex flex-wrap gap-5 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[#F26522] w-4 h-4"
                />
                <span>Featured Flagship</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={isHotDeal}
                  onChange={(e) => setIsHotDeal(e.target.checked)}
                  className="accent-[#F26522] w-4 h-4"
                />
                <span>Hot Deal Campaign</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={emiZeroEligible}
                  onChange={(e) => setEmiZeroEligible(e.target.checked)}
                  className="accent-[#F26522] w-4 h-4"
                />
                <span>0% Bank EMI Eligible</span>
              </label>
            </div>
          </div>

          {/* 4. Dynamic Color Options */}
          {!inventoryOnlyMode && (
            <div className="pt-2 border-t border-[#F1F1EE] dark:border-[#242934] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                  Color Finishes (max 10)
                </h3>
                {colors.length < 10 && (
                  <button
                    type="button"
                    onClick={() =>
                      setColors((prev) => [...prev, { name: 'Silver Titanium', hex: '#D4D6D9' }])
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F3EF] dark:bg-[#1E222B] text-xs font-semibold hover:bg-[#F26522] hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Color</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {colors.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-[#FAFAFA] dark:bg-[#0F1115] p-2 rounded-xl border border-[#E5E7EB] dark:border-[#242934]"
                  >
                    <input
                      type="color"
                      value={c.hex}
                      onChange={(e) =>
                        setColors((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, hex: e.target.value } : item))
                        )
                      }
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent shrink-0"
                    />
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) =>
                        setColors((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Color finish name"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs"
                    />
                    {colors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setColors((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Technical Specifications & Copy */}
          {!inventoryOnlyMode && (
            <div className="pt-2 border-t border-[#F1F1EE] dark:border-[#242934] space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                Technical Specs &amp; Editorial Copy
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(['display', 'chipset', 'camera', 'battery', 'connectivity', 'weight'] as const).map(
                  (key) => (
                    <div key={key}>
                      <label className="block text-[11px] font-semibold capitalize text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                        {key}
                      </label>
                      <input
                        type="text"
                        value={specs[key]}
                        onChange={(e) => setSpecs((prev) => ({ ...prev, [key]: e.target.value }))}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                      />
                    </div>
                  )
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Short punchy product highlight shown under card title"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Full Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed product overview, box contents, and AliGadgets care coverage..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#242934] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold hover:bg-[#F4F3EF] dark:hover:bg-[#1E222B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isSaving
                ? 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Publish Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
