import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export const ORDER_STAGE_LABELS = [
  'Placed',
  'IMEI Verified',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
] as const;

export class OrderItemDto {
  @IsOptional()
  @IsString()
  productId?: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  variantLabel?: string;

  @IsOptional()
  @IsString()
  colorName?: string;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsInt()
  @Min(0)
  unitPrice!: number;
}

export class CreateOrderDto {
  @IsString()
  @MinLength(2, { message: 'Customer name is required.' })
  customerName!: string;

  @IsString()
  @Matches(/^[0-9+\-\s]{11,16}$/, {
    message: 'Please enter a valid 11-digit BD mobile number.',
  })
  phone!: string;

  @IsString()
  @MinLength(5, { message: 'A delivery address is required.' })
  address!: string;

  @IsString()
  @IsNotEmpty()
  deliveryMethod!: string;

  @IsString()
  @IsNotEmpty()
  paymentMethod!: string;

  @IsInt()
  @Min(0)
  total!: number;

  @IsArray()
  @ArrayMinSize(1, { message: 'An order must contain at least one item.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];
}

export class UpdateOrderStageDto {
  @IsIn(ORDER_STAGE_LABELS, {
    message: `stage must be one of: ${ORDER_STAGE_LABELS.join(', ')}`,
  })
  stage!: string;
}
