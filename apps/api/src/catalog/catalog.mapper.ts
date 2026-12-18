import {
  Brand,
  Prisma,
  Product,
  ProductColor,
  ProductCondition,
  ProductStatus,
  ProductVariant,
  SubCategory,
} from '@prisma/client';

export type ConditionLabel = 'Brand New' | 'Certified Pre-Owned';
export type StatusLabel = 'In Stock' | 'Limited Stock' | 'Pre-Order';

export interface SubCategoryDto {
  id: string;
  label: string;
  description?: string;
}

export interface CategoryDto {
  id: string;
  label: string;
  tagline: string;
  featuredProductId: string;
  featuredBrands: string[];
  subCategories: SubCategoryDto[];
}

export interface BrandCategoryDto {
  categoryId: string;
  label: string;
  subCategoryId?: string;
}

export interface BrandDto {
  name: string;
  origin: string;
  specialty: string;
  categories: BrandCategoryDto[];
}

export interface ProductVariantDto {
  label: string;
  price: number;
  regularPrice?: number;
}

export interface ProductColorDto {
  name: string;
  hex: string;
}

export interface ProductSpecsDto {
  display: string;
  chipset: string;
  camera: string;
  battery: string;
  connectivity: string;
  weight: string;
}

export interface ProductDto {
  id: string;
  name: string;
  brand: string;
  category: string;
  subCategoryId: string;
  subCategoryLabel: string;
  condition: ConditionLabel;
  batteryHealthNote?: string;
  tagline: string;
  image?: string;
  illustrationType?: string;
  status: StatusLabel;
  warrantySummary: string;
  variants: ProductVariantDto[];
  colors: ProductColorDto[];
  specs: ProductSpecsDto;
  featured: boolean;
  isHotDeal: boolean;
  emiZeroEligible: boolean;
  description: string;
}

export interface CatalogSnapshotDto {
  categories: CategoryDto[];
  brands: BrandDto[];
  products: ProductDto[];
  storedCategoryIds: string[];
  storedBrandIds: string[];
  storedProductIds: string[];
}

export function mapConditionToDb(value: string): ProductCondition {
  return value === 'Certified Pre-Owned'
    ? ProductCondition.CERTIFIED_PRE_OWNED
    : ProductCondition.BRAND_NEW;
}

export function mapConditionFromDb(value: ProductCondition): ConditionLabel {
  return value === ProductCondition.CERTIFIED_PRE_OWNED
    ? 'Certified Pre-Owned'
    : 'Brand New';
}

export function mapStatusToDb(value: string): ProductStatus {
  if (value === 'Limited Stock') return ProductStatus.LIMITED_STOCK;
  if (value === 'Pre-Order') return ProductStatus.PRE_ORDER;
  return ProductStatus.IN_STOCK;
}

export function mapStatusFromDb(value: ProductStatus): StatusLabel {
  if (value === ProductStatus.LIMITED_STOCK) return 'Limited Stock';
  if (value === ProductStatus.PRE_ORDER) return 'Pre-Order';
  return 'In Stock';
}

export function serializeCategory(
  category: CategoryWithSubs,
): CategoryDto {
  return {
    id: category.id,
    label: category.label,
    tagline: category.tagline,
    featuredProductId: category.featuredProductId ?? '',
    featuredBrands: category.featuredBrands,
    subCategories: category.subCategories.map((sub) => ({
      id: sub.slug,
      label: sub.label,
      description: sub.description,
    })),
  };
}

export function serializeBrand(brand: Brand): BrandDto {
  const categories = Array.isArray(brand.categories)
    ? (brand.categories as unknown as BrandCategoryDto[])
    : [];
  return {
    name: brand.name,
    origin: brand.origin,
    specialty: brand.specialty,
    categories,
  };
}

export function serializeProduct(product: ProductWithRelations): ProductDto {
  const specs = (product.specs ?? {}) as Partial<ProductSpecsDto>;
  return {
    id: product.id,
    name: product.name,
    brand: product.brand.name,
    category: product.categoryId,
    subCategoryId: product.subCategoryId,
    subCategoryLabel: product.subCategoryLabel,
    condition: mapConditionFromDb(product.condition),
    batteryHealthNote: product.batteryHealthNote ?? undefined,
    tagline: product.tagline,
    image: product.image ?? undefined,
    illustrationType: product.illustrationType ?? undefined,
    status: mapStatusFromDb(product.status),
    warrantySummary: product.warrantySummary,
    variants: product.variants.map((variant) => ({
      label: variant.label,
      price: variant.price,
      regularPrice: variant.regularPrice ?? undefined,
    })),
    colors: product.colors.map((color) => ({
      name: color.name,
      hex: color.hex,
    })),
    specs: {
      display: specs.display ?? '—',
      chipset: specs.chipset ?? '—',
      camera: specs.camera ?? '—',
      battery: specs.battery ?? '—',
      connectivity: specs.connectivity ?? '—',
      weight: specs.weight ?? '—',
    },
    featured: product.featured,
    isHotDeal: product.isHotDeal,
    emiZeroEligible: product.emiZeroEligible,
    description: product.description,
  };
}

export type CategoryWithSubs = Prisma.CategoryGetPayload<{
  include: { subCategories: true };
}>;

export type ProductWithRelations = Product & {
  variants: ProductVariant[];
  colors: ProductColor[];
  brand: Brand;
};

export type SubCategoryRow = SubCategory;
