import type {
  BrandDirectoryEntry,
  CategoryNode,
  Product,
} from '@/data/catalog';
import { apiFetch } from '@/lib/api';
import { slugifyId } from '@/lib/slug';

export interface CatalogSnapshot {
  categories: CategoryNode[];
  brands: BrandDirectoryEntry[];
  products: Product[];
  storedCategoryIds: string[];
  storedBrandIds: string[];
  storedProductIds: string[];
}

export interface SyncStarterResult {
  categories: number;
  brands: number;
  products: number;
  total: number;
}

export async function fetchCatalog(): Promise<CatalogSnapshot> {
  const data = await apiFetch<CatalogSnapshot>('/api/catalog');
  return {
    categories: Array.isArray(data.categories) ? data.categories : [],
    brands: Array.isArray(data.brands) ? data.brands : [],
    products: Array.isArray(data.products) ? data.products : [],
    storedCategoryIds: Array.isArray(data.storedCategoryIds)
      ? data.storedCategoryIds
      : [],
    storedBrandIds: Array.isArray(data.storedBrandIds) ? data.storedBrandIds : [],
    storedProductIds: Array.isArray(data.storedProductIds)
      ? data.storedProductIds
      : [],
  };
}

// ---- Categories ----

export async function saveCategory(
  category: CategoryNode
): Promise<CategoryNode> {
  const id = slugifyId(category.id || category.label, 'cat');
  return apiFetch<CategoryNode>(
    `/api/catalog/categories/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      json: {
        label: category.label,
        tagline: category.tagline,
        featuredProductId: category.featuredProductId,
        featuredBrands: category.featuredBrands,
        subCategories: category.subCategories.map((sub) => ({
          id: sub.id,
          label: sub.label,
          description: sub.description,
        })),
      },
    }
  );
}

export async function archiveCategory(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/catalog/categories/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

// ---- Brands ----

export async function saveBrand(
  brand: BrandDirectoryEntry
): Promise<BrandDirectoryEntry> {
  const id = slugifyId(brand.name, 'brand');
  return apiFetch<BrandDirectoryEntry>(
    `/api/catalog/brands/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      json: {
        name: brand.name,
        origin: brand.origin,
        specialty: brand.specialty,
        categories: brand.categories,
      },
    }
  );
}

export async function archiveBrand(name: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/catalog/brands/${encodeURIComponent(slugifyId(name, 'brand'))}`,
    { method: 'DELETE' }
  );
}

// ---- Products ----

export async function saveProduct(product: Product): Promise<Product> {
  return apiFetch<Product>(
    `/api/catalog/products/${encodeURIComponent(product.id)}`,
    {
      method: 'PUT',
      json: {
        id: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        subCategoryId: product.subCategoryId,
        subCategoryLabel: product.subCategoryLabel,
        condition: product.condition,
        batteryHealthNote: product.batteryHealthNote,
        tagline: product.tagline,
        image: product.image,
        illustrationType: product.illustrationType,
        status: product.status,
        warrantySummary: product.warrantySummary,
        variants: product.variants,
        colors: product.colors,
        specs: product.specs,
        featured: Boolean(product.featured),
        isHotDeal: Boolean(product.isHotDeal),
        emiZeroEligible: Boolean(product.emiZeroEligible),
        description: product.description,
      },
    }
  );
}

export async function updateInventoryFieldsOnly(
  product: Product
): Promise<Product> {
  return apiFetch<Product>(
    `/api/catalog/products/${encodeURIComponent(product.id)}/inventory`,
    {
      method: 'PATCH',
      json: {
        variants: product.variants,
        status: product.status,
        isHotDeal: Boolean(product.isHotDeal),
        emiZeroEligible: Boolean(product.emiZeroEligible),
        featured: Boolean(product.featured),
      },
    }
  );
}

export async function archiveProduct(id: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/catalog/products/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

export async function deleteProductPermanent(id: string): Promise<void> {
  await apiFetch<{ ok: boolean; id: string }>(
    `/api/catalog/products/${encodeURIComponent(id)}/permanent`,
    { method: 'DELETE' }
  );
}

export async function syncStarterCatalog(): Promise<SyncStarterResult> {
  return apiFetch<SyncStarterResult>('/api/catalog/sync-starter', {
    method: 'POST',
  });
}
