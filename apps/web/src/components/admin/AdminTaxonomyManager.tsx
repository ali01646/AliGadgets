'use client';

import React, { useState } from 'react';
import { FolderTree, Globe2, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import {
  BrandDirectoryEntry,
  CategoryNode,
  Product,
  SubCategoryItem,
} from '../../data/catalog';
import { slugifyId } from '../../lib/slug';

interface AdminTaxonomyManagerProps {
  mode: 'categories' | 'brands';
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  products: Product[];
  isAdmin: boolean;
  onSaveCategory: (cat: CategoryNode) => Promise<void>;
  onArchiveCategory: (cat: CategoryNode) => Promise<void>;
  onSaveBrand: (brand: BrandDirectoryEntry) => Promise<void>;
  onArchiveBrand: (brand: BrandDirectoryEntry) => Promise<void>;
}

export const AdminTaxonomyManager: React.FC<AdminTaxonomyManagerProps> = ({
  mode,
  categories,
  brands,
  products,
  isAdmin,
  onSaveCategory,
  onArchiveCategory,
  onSaveBrand,
  onArchiveBrand,
}) => {
  // Category editor state
  const [editingCat, setEditingCat] = useState<CategoryNode | null>(null);
  const [catOpen, setCatOpen] = useState(false);
  const [catLabel, setCatLabel] = useState('');
  const [catId, setCatId] = useState('');
  const [catTagline, setCatTagline] = useState('');
  const [catFeaturedBrands, setCatFeaturedBrands] = useState<string[]>([]);
  const [catFeaturedProd, setCatFeaturedProd] = useState('');
  const [subCats, setSubCats] = useState<SubCategoryItem[]>([]);

  // Brand editor state
  const [editingBrand, setEditingBrand] = useState<BrandDirectoryEntry | null>(null);
  const [brandOpen, setBrandOpen] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandOrigin, setBrandOrigin] = useState('');
  const [brandSpecialty, setBrandSpecialty] = useState('');
  const [brandCatMappings, setBrandCatMappings] = useState<
    { categoryId: string; label: string; subCategoryId?: string }[]
  >([]);

  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const openCategoryForm = (cat: CategoryNode | null) => {
    setErrMsg(null);
    setEditingCat(cat);
    if (cat) {
      setCatId(cat.id);
      setCatLabel(cat.label);
      setCatTagline(cat.tagline);
      setCatFeaturedBrands([...cat.featuredBrands]);
      setCatFeaturedProd(cat.featuredProductId || '');
      setSubCats(cat.subCategories.map((s) => ({ ...s })));
    } else {
      setCatId('');
      setCatLabel('');
      setCatTagline('');
      setCatFeaturedBrands([]);
      setCatFeaturedProd(products[0]?.id || '');
      setSubCats([{ id: 'general', label: 'Flagship Series', description: 'Latest releases' }]);
    }
    setCatOpen(true);
  };

  const openBrandForm = (b: BrandDirectoryEntry | null) => {
    setErrMsg(null);
    setEditingBrand(b);
    if (b) {
      setBrandName(b.name);
      setBrandOrigin(b.origin);
      setBrandSpecialty(b.specialty);
      setBrandCatMappings(b.categories.map((c) => ({ ...c })));
    } else {
      setBrandName('');
      setBrandOrigin('');
      setBrandSpecialty('');
      setBrandCatMappings(
        categories[0]
          ? [{ categoryId: categories[0].id, label: categories[0].label }]
          : []
      );
    }
    setBrandOpen(true);
  };

  const submitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (catLabel.trim().length < 2) {
      setErrMsg('Category label must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const payload: CategoryNode = {
        id: editingCat ? editingCat.id : slugifyId(catId || catLabel, 'cat'),
        label: catLabel.trim(),
        tagline: catTagline.trim() || `${catLabel.trim()} lineup at AliGadgets`,
        featuredBrands: catFeaturedBrands.slice(0, 15),
        featuredProductId: catFeaturedProd,
        subCategories: subCats
          .filter((s) => s.label.trim())
          .slice(0, 20)
          .map((s) => ({
            id: slugifyId(s.id || s.label, 'sub'),
            label: s.label.trim(),
            description: s.description.trim() || 'Authorized models',
          })),
      };
      await onSaveCategory(payload);
      setCatOpen(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const submitBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    if (!brandName.trim()) {
      setErrMsg('Brand name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload: BrandDirectoryEntry = {
        name: editingBrand ? editingBrand.name : brandName.trim(),
        origin: brandOrigin.trim() || 'Global',
        specialty: brandSpecialty.trim() || 'Official Authorized Partner',
        categories: brandCatMappings.slice(0, 12),
      };
      await onSaveBrand(payload);
      setBrandOpen(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Failed to save brand.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'categories') {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">
              Dynamic Categories &amp; Sub-Categories ({categories.length})
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
              Updates immediately reflect in the Storefront Mega-Menu, Quick Finder, Filters, and Footer.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openCategoryForm(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Category</span>
          </button>
        </div>

        <div className="bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] dark:border-[#242934] bg-[#F8F8F6] dark:bg-[#181C24] text-[#6B7280] dark:text-[#9CA3AF]">
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Sub-Categories</th>
                  <th className="py-3 px-4 font-semibold text-right">Products</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
                {categories.map((cat) => {
                  const prodCount = products.filter((p) => p.category === cat.id).length;
                  return (
                    <tr
                      key={cat.id}
                      className="hover:bg-[#FAFAFA] dark:hover:bg-[#181C24]/60 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 font-semibold text-[#111318] dark:text-white">
                          <FolderTree className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                          <span>{cat.label}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF] mt-0.5">
                          {cat.id}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {cat.subCategories.slice(0, 5).map((sub) => (
                            <span
                              key={sub.id}
                              className="px-2 py-0.5 rounded bg-[#F4F3EF] dark:bg-[#1E222B] text-[11px] text-[#374151] dark:text-[#D1D5DB]"
                            >
                              {sub.label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                        {prodCount}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openCategoryForm(cat)}
                            aria-label={`Edit ${cat.label}`}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] text-[#374151] dark:text-[#D1D5DB] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => onArchiveCategory(cat)}
                              aria-label={`Archive ${cat.label}`}
                              className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#DC2626] text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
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

        {/* Category Modal */}
        {catOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
            onClick={() => setCatOpen(false)}
          >
            <div
              className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  {editingCat ? `Edit Category: ${editingCat.label}` : 'Create Dynamic Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCatOpen(false)}
                  className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={submitCategory} className="flex-1 overflow-y-auto p-6 space-y-5">
                {errMsg && (
                  <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] text-xs text-[#DC2626]">
                    {errMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Category Name *</label>
                    <input
                      type="text"
                      required
                      value={catLabel}
                      onChange={(e) => setCatLabel(e.target.value)}
                      placeholder="e.g. Smart Home & VR"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Slug ID</label>
                    <input
                      type="text"
                      disabled={Boolean(editingCat)}
                      value={catId}
                      onChange={(e) => setCatId(e.target.value)}
                      placeholder="smart-home-vr"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-mono disabled:opacity-60"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1.5">Tagline</label>
                    <input
                      type="text"
                      value={catTagline}
                      onChange={(e) => setCatTagline(e.target.value)}
                      placeholder="Short editorial description shown in Mega-Menu"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1.5">
                      Mega-Menu Spotlight Product
                    </label>
                    <select
                      value={catFeaturedProd}
                      onChange={(e) => setCatFeaturedProd(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                    >
                      <option value="">Auto-select first matching</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.brand})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Featured Brands Checkboxes */}
                <div>
                  <label className="block text-xs font-semibold mb-2">
                    Featured Brands in This Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {brands.map((b) => {
                      const active = catFeaturedBrands.includes(b.name);
                      return (
                        <button
                          key={b.name}
                          type="button"
                          onClick={() =>
                            setCatFeaturedBrands((prev) =>
                              active ? prev.filter((x) => x !== b.name) : [...prev, b.name]
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs cursor-pointer ${
                            active
                              ? 'bg-[#111318] dark:bg-[#F26522] border-[#111318] dark:border-[#F26522] text-white'
                              : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#D1D5DB]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{b.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Categories Builder */}
                <div className="space-y-2.5 pt-2 border-t border-[#F1F1EE] dark:border-[#242934]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF]">
                      Sub-Categories ({subCats.length}/20)
                    </span>
                    {subCats.length < 20 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSubCats((prev) => [
                            ...prev,
                            { id: `sub-${prev.length + 1}`, label: '', description: '' },
                          ])
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F3EF] dark:bg-[#1E222B] text-xs font-semibold hover:bg-[#F26522] hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Sub-Category</span>
                      </button>
                    )}
                  </div>
                  {subCats.map((sub, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-[#FAFAFA] dark:bg-[#0F1115] p-2.5 rounded-xl border border-[#E5E7EB] dark:border-[#242934]"
                    >
                      <input
                        type="text"
                        value={sub.label}
                        onChange={(e) =>
                          setSubCats((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    label: e.target.value,
                                    id: editingCat ? item.id : slugifyId(e.target.value, 'sub'),
                                  }
                                : item
                            )
                          )
                        }
                        placeholder="Sub-category title"
                        className="col-span-5 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs"
                      />
                      <input
                        type="text"
                        value={sub.description}
                        onChange={(e) =>
                          setSubCats((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Short description"
                        className="col-span-6 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-white dark:bg-[#13161C] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setSubCats((prev) => prev.filter((_, i) => i !== idx))}
                        className="col-span-1 p-1.5 text-[#9CA3AF] hover:text-[#DC2626] cursor-pointer flex justify-end"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#242934] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setCatOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Category'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---- Authorized Brands Manager ----
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold">
            Dynamic Authorized Brands ({brands.length})
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Add new global tech brands or update origin, specialty, and category mapping live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openBrandForm(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Brand</span>
        </button>
      </div>

      <div className="bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] dark:border-[#242934] bg-[#F8F8F6] dark:bg-[#181C24] text-[#6B7280] dark:text-[#9CA3AF]">
                <th className="py-3 px-4 font-semibold">Brand</th>
                <th className="py-3 px-4 font-semibold">Origin &amp; Specialty</th>
                <th className="py-3 px-4 font-semibold">Mapped Categories</th>
                <th className="py-3 px-4 font-semibold text-right">Models</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
              {brands.map((b) => {
                const count = products.filter((p) => p.brand === b.name).length;
                return (
                  <tr
                    key={b.name}
                    className="hover:bg-[#FAFAFA] dark:hover:bg-[#181C24]/60 transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-[#111318] dark:text-white">
                      <div className="flex items-center gap-2">
                        <Globe2 className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                        <span>{b.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#111318] dark:text-[#E5E7EB] font-medium">
                        {b.origin}
                      </div>
                      <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                        {b.specialty}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {b.categories.slice(0, 4).map((c, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-[#F4F3EF] dark:bg-[#1E222B] text-[11px] text-[#374151] dark:text-[#D1D5DB]"
                          >
                            {c.label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                      {count}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openBrandForm(b)}
                          aria-label={`Edit ${b.name}`}
                          className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => onArchiveBrand(b)}
                            aria-label={`Archive ${b.name}`}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#DC2626] text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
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

      {/* Brand Modal */}
      {brandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setBrandOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between">
              <h3 className="font-display text-base font-bold">
                {editingBrand ? `Edit Brand: ${editingBrand.name}` : 'Add Authorized Brand'}
              </h3>
              <button
                type="button"
                onClick={() => setBrandOpen(false)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={submitBrand} className="p-6 space-y-4">
              {errMsg && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] text-xs text-[#DC2626]">
                  {errMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Brand Name *</label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingBrand)}
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Sennheiser"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Origin / HQ</label>
                  <input
                    type="text"
                    value={brandOrigin}
                    onChange={(e) => setBrandOrigin(e.target.value)}
                    placeholder="Germany · Official"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Specialty Tagline</label>
                  <input
                    type="text"
                    value={brandSpecialty}
                    onChange={(e) => setBrandSpecialty(e.target.value)}
                    placeholder="Studio Headphones & Wireless Audio"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">
                  Map to Storefront Categories
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = brandCatMappings.some((m) => m.categoryId === cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() =>
                          setBrandCatMappings((prev) =>
                            active
                              ? prev.filter((m) => m.categoryId !== cat.id)
                              : [...prev, { categoryId: cat.id, label: cat.label }]
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs cursor-pointer ${
                          active
                            ? 'bg-[#111318] dark:bg-[#F26522] border-[#111318] dark:border-[#F26522] text-white'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#D1D5DB]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#242934] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setBrandOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
