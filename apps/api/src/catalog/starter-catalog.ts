import { Prisma, PrismaClient } from '@prisma/client';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { clampStr, slugifyId } from '../common/slug';
import {
  BrandCategoryDto,
  mapConditionToDb,
  mapStatusToDb,
  ProductSpecsDto,
} from './catalog.mapper';

export interface StarterCategory {
  id: string;
  label: string;
  tagline: string;
  featuredBrands: string[];
  featuredProductId: string;
  subCategories: { id: string; label: string; description?: string }[];
}

export interface StarterBrand {
  name: string;
  origin: string;
  specialty: string;
  categories: BrandCategoryDto[];
}

export interface StarterProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  subCategoryId: string;
  subCategoryLabel: string;
  condition: string;
  batteryHealthNote?: string;
  tagline: string;
  image?: string;
  illustrationType?: string;
  status: string;
  warrantySummary: string;
  variants: { label: string; price: number; regularPrice?: number }[];
  colors: { name: string; hex: string }[];
  specs: Partial<ProductSpecsDto>;
  featured?: boolean;
  isHotDeal?: boolean;
  emiZeroEligible?: boolean;
  description: string;
}

export interface StarterCatalogFile {
  categories: StarterCategory[];
  brands: StarterBrand[];
  products: StarterProduct[];
}

let cachedStarter: StarterCatalogFile | null = null;

/**
 * The JSON starter catalog lives in `apps/api/prisma/starter-catalog.json`.
 * Resolving from this file's folder works both from `src` (tsx) and `dist`.
 */
export function loadStarterCatalog(): StarterCatalogFile {
  if (!cachedStarter) {
    const filePath = path.resolve(
      __dirname,
      '../../prisma/starter-catalog.json',
    );
    cachedStarter = JSON.parse(
      fs.readFileSync(filePath, 'utf8'),
    ) as StarterCatalogFile;
  }
  return cachedStarter;
}

export interface SyncStarterResult {
  categories: number;
  brands: number;
  products: number;
  total: number;
}

type DbClient = PrismaClient | Prisma.TransactionClient;

/**
 * Materializes the bundled starter catalog into PostgreSQL.
 * Idempotent: existing rows are updated in place and un-archived.
 */
export async function syncStarterCatalog(
  prisma: DbClient,
  actorEmail: string | null,
): Promise<SyncStarterResult> {
  const starter = loadStarterCatalog();
  const updatedBy = actorEmail ? clampStr(actorEmail, 128) : undefined;

  // 1) Categories + sub-categories
  for (let i = 0; i < starter.categories.length; i += 1) {
    const cat = starter.categories[i];
    const subs = dedupeSubCategories(cat.subCategories);
    const base = {
      label: clampStr(cat.label, 60) || cat.id,
      tagline: clampStr(cat.tagline, 200),
      featuredProductId: clampStr(cat.featuredProductId, 80) || null,
      featuredBrands: (cat.featuredBrands || [])
        .map((b) => clampStr(b, 60))
        .filter(Boolean),
      sortOrder: i,
      isArchived: false,
      updatedBy,
    };
    const createSubs = subs.map((s, index) => ({
      slug: s.slug,
      label: s.label,
      description: s.description,
      sortOrder: index,
    }));
    await prisma.category.upsert({
      where: { id: cat.id },
      create: {
        id: cat.id,
        ...base,
        subCategories: { create: createSubs },
      },
      update: {
        ...base,
        subCategories: { deleteMany: {}, create: createSubs },
      },
    });
  }

  // 2) Brands
  for (let i = 0; i < starter.brands.length; i += 1) {
    const brand = starter.brands[i];
    const id = slugifyId(brand.name, 'brand');
    const base = {
      name: clampStr(brand.name, 60),
      origin: clampStr(brand.origin, 80),
      specialty: clampStr(brand.specialty, 160),
      categories: (brand.categories || []) as unknown as Prisma.InputJsonValue,
      sortOrder: i,
      isArchived: false,
      updatedBy,
    };
    await prisma.brand.upsert({
      where: { id },
      create: { id, ...base },
      update: base,
    });
  }

  // 3) Products (+ brand/category safeguards, variants, colors)
  for (let i = 0; i < starter.products.length; i += 1) {
    const product = starter.products[i];
    const brandName = clampStr(product.brand, 60);
    const brandId = await ensureBrand(prisma, brandName);
    const categoryId = slugifyId(product.category, 'phones-tablets');
    await ensureCategory(prisma, categoryId);

    const variants = dedupeVariants(product.variants);
    const colors = dedupeColors(product.colors);
    const specs = product.specs || {};
    const base = {
      name: clampStr(product.name, 120),
      brandId,
      categoryId,
      subCategoryId: slugifyId(product.subCategoryId, 'general'),
      subCategoryLabel: clampStr(product.subCategoryLabel, 80) || 'Flagship',
      condition: mapConditionToDb(product.condition),
      batteryHealthNote:
        product.condition === 'Certified Pre-Owned'
          ? clampStr(product.batteryHealthNote, 140) || null
          : null,
      tagline: clampStr(product.tagline, 180),
      image: clampStr(product.image, 1000) || null,
      illustrationType: clampStr(product.illustrationType || 'pixel', 40),
      status: mapStatusToDb(product.status),
      warrantySummary: clampStr(product.warrantySummary, 160),
      specs: {
        display: clampStr(specs.display, 140) || '—',
        chipset: clampStr(specs.chipset, 140) || '—',
        camera: clampStr(specs.camera, 140) || '—',
        battery: clampStr(specs.battery, 140) || '—',
        connectivity: clampStr(specs.connectivity, 140) || '—',
        weight: clampStr(specs.weight, 80) || '—',
      } as unknown as Prisma.InputJsonValue,
      featured: Boolean(product.featured),
      isHotDeal: Boolean(product.isHotDeal),
      emiZeroEligible: Boolean(product.emiZeroEligible),
      description: clampStr(product.description, 1200),
      sortOrder: i,
      isArchived: false,
      updatedBy,
    };

    const createVariants = variants.map((v, index) => ({
      label: v.label,
      price: v.price,
      regularPrice: v.regularPrice ?? null,
      sortOrder: index,
    }));
    const createColors = colors.map((c, index) => ({
      name: c.name,
      hex: c.hex,
      sortOrder: index,
    }));

    await prisma.product.upsert({
      where: { id: product.id },
      create: {
        id: product.id,
        ...base,
        variants: { create: createVariants },
        colors: { create: createColors },
      },
      update: {
        ...base,
        variants: { deleteMany: {}, create: createVariants },
        colors: { deleteMany: {}, create: createColors },
      },
    });
  }

  const categories = starter.categories.length;
  const brands = starter.brands.length;
  const products = starter.products.length;
  return { categories, brands, products, total: categories + brands + products };
}

async function ensureBrand(prisma: DbClient, brandName: string): Promise<string> {
  const id = slugifyId(brandName || 'brand', 'brand');
  const existing = await prisma.brand.findFirst({
    where: { OR: [{ id }, { name: brandName }] },
    select: { id: true },
  });
  if (existing) return existing.id;
  const created = await prisma.brand.create({
    data: {
      id,
      name: brandName || id,
      sortOrder: 1000,
      categories: [] as Prisma.InputJsonValue,
    },
    select: { id: true },
  });
  return created.id;
}

async function ensureCategory(prisma: DbClient, categoryId: string): Promise<void> {
  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (existing) return;
  await prisma.category.create({
    data: {
      id: categoryId,
      label: categoryId
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' '),
      sortOrder: 1000,
    },
  });
}

function dedupeSubCategories(
  items: { id?: string; label: string; description?: string }[],
): { slug: string; label: string; description: string }[] {
  const map = new Map<string, { slug: string; label: string; description: string }>();
  for (const item of items || []) {
    const slug = slugifyId(item.id || item.label, 'sub');
    if (map.has(slug)) continue;
    map.set(slug, {
      slug,
      label: clampStr(item.label, 60) || 'General',
      description: clampStr(item.description, 160),
    });
  }
  return Array.from(map.values());
}

function dedupeVariants(
  items: { label: string; price: number; regularPrice?: number }[],
): { label: string; price: number; regularPrice?: number }[] {
  const map = new Map<string, { label: string; price: number; regularPrice?: number }>();
  for (const item of items || []) {
    const label = clampStr(item.label, 60) || 'Standard';
    const price = Math.max(0, Math.round(Number(item.price) || 0));
    const regularPrice =
      item.regularPrice !== undefined && Number(item.regularPrice) > 0
        ? Math.max(0, Math.round(Number(item.regularPrice)))
        : undefined;
    map.set(label, regularPrice !== undefined ? { label, price, regularPrice } : { label, price });
  }
  return Array.from(map.values());
}

function dedupeColors(
  items: { name: string; hex: string }[],
): { name: string; hex: string }[] {
  const map = new Map<string, { name: string; hex: string }>();
  for (const item of items || []) {
    const name = clampStr(item.name, 40) || 'Graphite';
    const hex = clampStr(item.hex, 16) || '#1F242E';
    map.set(name, { name, hex });
  }
  return Array.from(map.values());
}
