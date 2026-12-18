import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { clampStr, slugifyId } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import {
  BrandDto,
  BrandCategoryDto,
  CatalogSnapshotDto,
  CategoryDto,
  mapConditionToDb,
  mapStatusToDb,
  ProductColorDto,
  ProductDto,
  ProductVariantDto,
  serializeBrand,
  serializeCategory,
  serializeProduct,
} from './catalog.mapper';
import {
  SaveBrandDto,
  SaveCategoryDto,
  SaveProductDto,
  UpdateInventoryDto,
} from './dto/catalog.dto';
import {
  SyncStarterResult,
  syncStarterCatalog,
} from './starter-catalog';

const PRODUCT_INCLUDE = {
  variants: { orderBy: { sortOrder: 'asc' as const } },
  colors: { orderBy: { sortOrder: 'asc' as const } },
  brand: true,
};

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getSnapshot(): Promise<CatalogSnapshotDto> {
    const [categories, brands, products] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where: { isArchived: false },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: { subCategories: { orderBy: { sortOrder: 'asc' } } },
      }),
      this.prisma.brand.findMany({
        where: { isArchived: false },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.product.findMany({
        where: { isArchived: false },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: PRODUCT_INCLUDE,
      }),
    ]);

    return {
      categories: categories.map(serializeCategory),
      brands: brands.map(serializeBrand),
      products: products.map(serializeProduct),
      storedCategoryIds: categories.map((category) => category.id),
      storedBrandIds: brands.map((brand) => brand.id),
      storedProductIds: products.map((product) => product.id),
    };
  }

  // ---- Categories ----

  async saveCategory(
    idParam: string,
    dto: SaveCategoryDto,
    actorEmail: string,
  ): Promise<CategoryDto> {
    const label = clampStr(dto.label, 60);
    if (label.length < 2) {
      throw new BadRequestException('Category label must be at least 2 characters.');
    }
    const id = slugifyId(idParam || dto.id || label, 'cat');

    const subMap = new Map<string, { slug: string; label: string; description: string; sortOrder: number }>();
    (dto.subCategories || []).slice(0, 20).forEach((sub, index) => {
      const slug = slugifyId(sub.id || sub.label, 'sub');
      if (subMap.has(slug)) return;
      subMap.set(slug, {
        slug,
        label: clampStr(sub.label, 60) || 'General',
        description: clampStr(sub.description, 160),
        sortOrder: index,
      });
    });
    const subCategories = Array.from(subMap.values());

    const featuredBrands = Array.from(
      new Set(
        (dto.featuredBrands || [])
          .slice(0, 15)
          .map((brand) => clampStr(brand, 60))
          .filter(Boolean),
      ),
    );

    const base = {
      label,
      tagline: clampStr(dto.tagline, 200),
      featuredProductId: clampStr(dto.featuredProductId, 80) || null,
      featuredBrands,
      updatedBy: clampStr(actorEmail, 128),
    };

    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (existing) {
      const updated = await this.prisma.category.update({
        where: { id },
        data: {
          ...base,
          subCategories: {
            deleteMany: {},
            create: subCategories.map((sub) => ({
              slug: sub.slug,
              label: sub.label,
              description: sub.description,
              sortOrder: sub.sortOrder,
            })),
          },
        },
        include: { subCategories: { orderBy: { sortOrder: 'asc' } } },
      });
      return serializeCategory(updated);
    }

    const max = await this.prisma.category.aggregate({ _max: { sortOrder: true } });
    const created = await this.prisma.category.create({
      data: {
        id,
        ...base,
        sortOrder: (max._max.sortOrder ?? 0) + 1,
        subCategories: {
          create: subCategories.map((sub) => ({
            slug: sub.slug,
            label: sub.label,
            description: sub.description,
            sortOrder: sub.sortOrder,
          })),
        },
      },
      include: { subCategories: { orderBy: { sortOrder: 'asc' } } },
    });
    return serializeCategory(created);
  }

  async archiveCategory(idParam: string, actorEmail: string): Promise<{ ok: true }> {
    const id = slugifyId(idParam, 'cat');
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Category not found.');
    }
    await this.prisma.category.update({
      where: { id },
      data: { isArchived: true, updatedBy: clampStr(actorEmail, 128) },
    });
    return { ok: true };
  }

  // ---- Brands ----

  async saveBrand(
    idParam: string,
    dto: SaveBrandDto,
    actorEmail: string,
  ): Promise<BrandDto> {
    const name = clampStr(dto.name, 60);
    if (name.length < 2) {
      throw new BadRequestException('Brand name must be at least 2 characters.');
    }
    const id = slugifyId(idParam || name, 'brand');

    const conflict = await this.prisma.brand.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        NOT: { id },
      },
      select: { id: true },
    });
    if (conflict) {
      throw new ConflictException(`A brand named "${name}" already exists.`);
    }

    const categories = (dto.categories || []).slice(0, 12).map((category) => {
      const clean: BrandCategoryDto = {
        categoryId: slugifyId(category.categoryId, 'cat'),
        label: clampStr(category.label, 60) || 'Category',
      };
      if (category.subCategoryId) {
        clean.subCategoryId = slugifyId(category.subCategoryId, 'sub');
      }
      return clean;
    });

    const base = {
      name,
      origin: clampStr(dto.origin, 80),
      specialty: clampStr(dto.specialty, 160),
      categories: categories as unknown as Prisma.InputJsonValue,
      updatedBy: clampStr(actorEmail, 128),
    };

    const existing = await this.prisma.brand.findUnique({ where: { id } });
    if (existing) {
      const updated = await this.prisma.brand.update({
        where: { id },
        data: base,
      });
      return serializeBrand(updated);
    }

    const max = await this.prisma.brand.aggregate({ _max: { sortOrder: true } });
    const created = await this.prisma.brand.create({
      data: { id, ...base, sortOrder: (max._max.sortOrder ?? 0) + 1 },
    });
    return serializeBrand(created);
  }

  async archiveBrand(idParam: string, actorEmail: string): Promise<{ ok: true }> {
    const id = slugifyId(idParam, 'brand');
    const existing = await this.prisma.brand.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Brand not found.');
    }
    await this.prisma.brand.update({
      where: { id },
      data: { isArchived: true, updatedBy: clampStr(actorEmail, 128) },
    });
    return { ok: true };
  }

  // ---- Products ----

  async saveProduct(
    idParam: string,
    dto: SaveProductDto,
    actorEmail: string,
  ): Promise<ProductDto> {
    const name = clampStr(dto.name, 120);
    if (name.length < 2) {
      throw new BadRequestException('Product name must be at least 2 characters.');
    }
    const id = slugifyId(idParam || dto.id || name, 'prod');
    const brandId = await this.ensureBrand(clampStr(dto.brand, 60));

    const categoryId = slugifyId(dto.category, 'phones-tablets');
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });
    if (!category) {
      throw new BadRequestException(
        `Category "${dto.category}" does not exist. Create the category first.`,
      );
    }

    const variants = sanitizeVariants(dto.variants);
    const colors = sanitizeColors(dto.colors);
    const specs = dto.specs || {};
    const isPreOwned = dto.condition === 'Certified Pre-Owned';

    const base = {
      name,
      brandId,
      categoryId,
      subCategoryId: slugifyId(dto.subCategoryId || dto.subCategoryLabel || 'general', 'general'),
      subCategoryLabel: clampStr(dto.subCategoryLabel, 80) || 'Flagship',
      condition: mapConditionToDb(dto.condition),
      batteryHealthNote: isPreOwned ? clampStr(dto.batteryHealthNote, 140) || null : null,
      tagline: clampStr(dto.tagline, 180) || `${clampStr(dto.brand, 60)} ${name}`,
      image: clampStr(dto.image, 1000) || null,
      illustrationType: clampStr(dto.illustrationType || 'pixel', 40) || null,
      status: mapStatusToDb(dto.status),
      warrantySummary:
        clampStr(dto.warrantySummary, 160) || '1 Year AliGadgets Care Warranty',
      specs: {
        display: clampStr(specs.display, 140) || '—',
        chipset: clampStr(specs.chipset, 140) || '—',
        camera: clampStr(specs.camera, 140) || '—',
        battery: clampStr(specs.battery, 140) || '—',
        connectivity: clampStr(specs.connectivity, 140) || '—',
        weight: clampStr(specs.weight, 80) || '—',
      } as unknown as Prisma.InputJsonValue,
      featured: Boolean(dto.featured),
      isHotDeal: Boolean(dto.isHotDeal),
      emiZeroEligible: Boolean(dto.emiZeroEligible),
      description:
        clampStr(dto.description, 1200) ||
        `${clampStr(dto.brand, 60)} ${name} available with sealed IMEI verification and flexible EMI at AliGadgets.`,
      isArchived: Boolean(dto.isArchived),
      updatedBy: clampStr(actorEmail, 128),
    };

    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (existing) {
      const updated = await this.prisma.product.update({
        where: { id },
        data: {
          ...base,
          variants: {
            deleteMany: {},
            create: variants.map((variant, index) => ({
              label: variant.label,
              price: variant.price,
              regularPrice: variant.regularPrice ?? null,
              sortOrder: index,
            })),
          },
          colors: {
            deleteMany: {},
            create: colors.map((color, index) => ({
              name: color.name,
              hex: color.hex,
              sortOrder: index,
            })),
          },
        },
        include: PRODUCT_INCLUDE,
      });
      return serializeProduct(updated);
    }

    const max = await this.prisma.product.aggregate({ _max: { sortOrder: true } });
    const created = await this.prisma.product.create({
      data: {
        id,
        ...base,
        sortOrder: (max._max.sortOrder ?? 0) + 1,
        variants: {
          create: variants.map((variant, index) => ({
            label: variant.label,
            price: variant.price,
            regularPrice: variant.regularPrice ?? null,
            sortOrder: index,
          })),
        },
        colors: {
          create: colors.map((color, index) => ({
            name: color.name,
            hex: color.hex,
            sortOrder: index,
          })),
        },
      },
      include: PRODUCT_INCLUDE,
    });
    return serializeProduct(created);
  }

  async updateInventory(
    idParam: string,
    dto: UpdateInventoryDto,
    actorEmail: string,
  ): Promise<ProductDto> {
    const id = slugifyId(idParam, 'prod');
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(
        'This product is not stored in the database yet. Save or sync it first before updating inventory-only fields.',
      );
    }

    const variants = sanitizeVariants(dto.variants);
    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        variants: {
          deleteMany: {},
          create: variants.map((variant, index) => ({
            label: variant.label,
            price: variant.price,
            regularPrice: variant.regularPrice ?? null,
            sortOrder: index,
          })),
        },
        status: mapStatusToDb(dto.status),
        isHotDeal: Boolean(dto.isHotDeal),
        emiZeroEligible: Boolean(dto.emiZeroEligible),
        featured: Boolean(dto.featured),
        updatedBy: clampStr(actorEmail, 128),
      },
      include: PRODUCT_INCLUDE,
    });
    return serializeProduct(updated);
  }

  async archiveProduct(idParam: string, actorEmail: string): Promise<{ ok: true }> {
    const id = slugifyId(idParam, 'prod');
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Product not found.');
    }
    await this.prisma.product.update({
      where: { id },
      data: { isArchived: true, updatedBy: clampStr(actorEmail, 128) },
    });
    return { ok: true };
  }

  async deleteProductPermanent(idParam: string): Promise<{ ok: true; id: string }> {
    const id = slugifyId(idParam, 'prod');
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Product not found.');
    }
    await this.prisma.product.delete({ where: { id } });
    return { ok: true, id };
  }

  async syncStarter(actorEmail: string): Promise<SyncStarterResult> {
    return syncStarterCatalog(this.prisma, actorEmail);
  }

  private async ensureBrand(brandNameRaw: string): Promise<string> {
    const brandName = brandNameRaw || 'Generic';
    const id = slugifyId(brandName, 'brand');
    const existing = await this.prisma.brand.findFirst({
      where: { OR: [{ id }, { name: { equals: brandName, mode: 'insensitive' } }] },
      select: { id: true },
    });
    if (existing) return existing.id;
    const max = await this.prisma.brand.aggregate({ _max: { sortOrder: true } });
    const created = await this.prisma.brand.create({
      data: {
        id,
        name: brandName,
        sortOrder: (max._max.sortOrder ?? 0) + 1,
        categories: [] as Prisma.InputJsonValue,
      },
      select: { id: true },
    });
    return created.id;
  }
}

function sanitizeVariants(
  input: { label: string; price: number; regularPrice?: number }[] | undefined,
): ProductVariantDto[] {
  const map = new Map<string, ProductVariantDto>();
  for (const variant of (input || []).slice(0, 10)) {
    const label = clampStr(variant.label, 60) || 'Standard';
    const price = Math.max(0, Math.round(Number(variant.price) || 0));
    const regularPrice =
      variant.regularPrice !== undefined && Number(variant.regularPrice) > price
        ? Math.round(Number(variant.regularPrice))
        : undefined;
    map.set(
      label,
      regularPrice !== undefined ? { label, price, regularPrice } : { label, price },
    );
  }
  const variants = Array.from(map.values());
  if (variants.length === 0) {
    throw new BadRequestException('At least one storage/edition variant is required.');
  }
  return variants;
}

function sanitizeColors(input: { name: string; hex: string }[] | undefined): ProductColorDto[] {
  const map = new Map<string, ProductColorDto>();
  for (const color of (input || []).slice(0, 10)) {
    const name = clampStr(color.name, 40) || 'Graphite';
    const hex = clampStr(color.hex, 16) || '#1F242E';
    map.set(name, { name, hex });
  }
  if (map.size === 0) {
    return [{ name: 'Obsidian Black', hex: '#1F242E' }];
  }
  return Array.from(map.values());
}
