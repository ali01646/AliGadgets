import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class SubCategoryDtoInput {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class SaveCategoryDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  featuredProductId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  featuredBrands?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubCategoryDtoInput)
  subCategories?: SubCategoryDtoInput[];
}

export class BrandCategoryDtoInput {
  @IsString()
  @IsNotEmpty()
  categoryId!: string;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;
}

export class SaveBrandDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  origin?: string;

  @IsOptional()
  @IsString()
  specialty?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BrandCategoryDtoInput)
  categories?: BrandCategoryDtoInput[];
}

export class ProductVariantDtoInput {
  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  regularPrice?: number;
}

export class ProductColorDtoInput {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  hex!: string;
}

export class ProductSpecsDtoInput {
  @IsOptional()
  @IsString()
  display?: string;

  @IsOptional()
  @IsString()
  chipset?: string;

  @IsOptional()
  @IsString()
  camera?: string;

  @IsOptional()
  @IsString()
  battery?: string;

  @IsOptional()
  @IsString()
  connectivity?: string;

  @IsOptional()
  @IsString()
  weight?: string;
}

export class SaveProductDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  brand!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsOptional()
  @IsString()
  subCategoryId?: string;

  @IsOptional()
  @IsString()
  subCategoryLabel?: string;

  @IsIn(['Brand New', 'Certified Pre-Owned'])
  condition!: string;

  @IsOptional()
  @IsString()
  batteryHealthNote?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsOptional()
  @IsString()
  illustrationType?: string;

  @IsIn(['In Stock', 'Limited Stock', 'Pre-Order'])
  status!: string;

  @IsOptional()
  @IsString()
  warrantySummary?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDtoInput)
  variants!: ProductVariantDtoInput[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductColorDtoInput)
  colors?: ProductColorDtoInput[];

  @IsOptional()
  @ValidateNested()
  @Type(() => ProductSpecsDtoInput)
  specs?: ProductSpecsDtoInput;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  isHotDeal?: boolean;

  @IsOptional()
  @IsBoolean()
  emiZeroEligible?: boolean;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}

export class UpdateInventoryDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDtoInput)
  variants!: ProductVariantDtoInput[];

  @IsIn(['In Stock', 'Limited Stock', 'Pre-Order'])
  status!: string;

  @IsOptional()
  @IsBoolean()
  isHotDeal?: boolean;

  @IsOptional()
  @IsBoolean()
  emiZeroEligible?: boolean;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;
}

export class SyncStarterResponseDto {
  @IsInt()
  total!: number;
}
