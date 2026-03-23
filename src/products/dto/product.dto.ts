import {
  IsString, IsNumber, IsBoolean, IsOptional,
  IsUUID, Min, Max, IsIn, IsDateString,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export type SortOption =
  | 'name'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'rating_asc'
  | 'sales_desc'
  | 'sales_asc'
  | 'newest'
  | 'oldest';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  stockQuantity: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  lowStockThreshold?: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsUUID()
  @IsOptional()
  categoryId?: string;
}

export class UpdateProductDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  price?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  stockQuantity?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  lowStockThreshold?: number;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsUUID()
  @IsOptional()
  categoryId?: string;
}

export class FilterProductsDto {
  // ── Búsqueda de texto ─────────────────────────────────────────
  @IsString()
  @IsOptional()
  search?: string;

  // ── Categoría ─────────────────────────────────────────────────
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  // ── Rango de precio ───────────────────────────────────────────
  @IsNumber()
  @Min(0, { message: 'minPrice no puede ser negativo' })
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @IsNumber()
  @Min(0, { message: 'maxPrice no puede ser negativo' })
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;

  // ── Rango de puntuación (1–5) ─────────────────────────────────
  @IsNumber()
  @Min(0)
  @Max(5, { message: 'minRating máximo es 5' })
  @IsOptional()
  @Type(() => Number)
  minRating?: number;

  @IsNumber()
  @Min(0)
  @Max(5, { message: 'maxRating máximo es 5' })
  @IsOptional()
  @Type(() => Number)
  maxRating?: number;

  // ── Rango de ventas ───────────────────────────────────────────
  @IsNumber()
  @Min(0, { message: 'minSales no puede ser negativo' })
  @IsOptional()
  @Type(() => Number)
  minSales?: number;

  @IsNumber()
  @Min(0, { message: 'maxSales no puede ser negativo' })
  @IsOptional()
  @Type(() => Number)
  maxSales?: number;

  // ── Antigüedad (rango de fechas ISO: "2024-01-01") ────────────
  @IsDateString({}, { message: 'createdAfter debe ser una fecha ISO válida' })
  @IsOptional()
  createdAfter?: string;

  @IsDateString({}, { message: 'createdBefore debe ser una fecha ISO válida' })
  @IsOptional()
  createdBefore?: string;

  // ── Stock disponible ──────────────────────────────────────────
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  inStock?: boolean;

  // ── Productos destacados ──────────────────────────────────────
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isFeatured?: boolean;

  // ── Orden ─────────────────────────────────────────────────────
  @IsString()
  @IsOptional()
  @IsIn(
    ['name', 'price_asc', 'price_desc', 'rating_desc', 'rating_asc',
     'sales_desc', 'sales_asc', 'newest', 'oldest'],
    { message: 'sortBy inválido' },
  )
  sortBy?: SortOption;

  // ── Paginación ────────────────────────────────────────────────
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(100, { message: 'limit máximo es 100' })
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
