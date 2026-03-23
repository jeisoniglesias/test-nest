import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { InventoryAlert } from './entities/inventory-alert.entity';
import { CreateProductDto, UpdateProductDto, FilterProductsDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(InventoryAlert)
    private alertRepo: Repository<InventoryAlert>,
  ) {}

  async findAll(filters: FilterProductsDto) {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      minRating,
      maxRating,
      minSales,
      maxSales,
      createdAfter,
      createdBefore,
      inStock,
      isFeatured,
      sortBy = 'name',
      page = 1,
      limit = 20,
    } = filters;

    const qb = this.productRepo
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    // ── Búsqueda de texto (nombre o descripción) ───────────────
    if (search?.trim()) {
      qb.andWhere(
        '(product.name LIKE :search OR product.description LIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    // ── Categoría ──────────────────────────────────────────────
    if (categoryId) {
      qb.andWhere('product.categoryId = :categoryId', { categoryId });
    }

    // ── Rango de precio ────────────────────────────────────────
    if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestException('minPrice no puede ser mayor que maxPrice');
    }

    // ── Rango de puntuación ────────────────────────────────────
    if (minRating !== undefined) {
      qb.andWhere('product.averageRating >= :minRating', { minRating });
    }
    if (maxRating !== undefined) {
      qb.andWhere('product.averageRating <= :maxRating', { maxRating });
    }

    // ── Rango de ventas ────────────────────────────────────────
    if (minSales !== undefined) {
      qb.andWhere('product.salesCount >= :minSales', { minSales });
    }
    if (maxSales !== undefined) {
      qb.andWhere('product.salesCount <= :maxSales', { maxSales });
    }

    // ── Antigüedad (rango de fechas) ───────────────────────────
    if (createdAfter) {
      qb.andWhere('product.createdAt >= :createdAfter', {
        createdAfter: new Date(createdAfter),
      });
    }
    if (createdBefore) {
      qb.andWhere('product.createdAt <= :createdBefore', {
        createdBefore: new Date(createdBefore),
      });
    }

    // ── Solo con stock disponible ──────────────────────────────
    if (inStock === true) {
      qb.andWhere('product.stockQuantity > 0');
    }
    if (inStock === false) {
      qb.andWhere('product.stockQuantity = 0');
    }

    // ── Solo destacados ────────────────────────────────────────
    if (isFeatured !== undefined) {
      qb.andWhere('product.isFeatured = :isFeatured', { isFeatured });
    }

    // ── ORDER BY dinámico ──────────────────────────────────────
    switch (sortBy) {
      case 'price_asc':
        qb.orderBy('product.price', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('product.price', 'DESC');
        break;
      case 'rating_desc':
        qb.orderBy('product.averageRating', 'DESC');
        break;
      case 'rating_asc':
        qb.orderBy('product.averageRating', 'ASC');
        break;
      case 'sales_desc':
        qb.orderBy('product.salesCount', 'DESC');
        break;
      case 'sales_asc':
        qb.orderBy('product.salesCount', 'ASC');
        break;
      case 'newest':
        qb.orderBy('product.createdAt', 'DESC');
        break;
      case 'oldest':
        qb.orderBy('product.createdAt', 'ASC');
        break;
      case 'name':
      default:
        qb.orderBy('product.name', 'ASC');
        break;
    }

    // ── Paginación ─────────────────────────────────────────────
    const safePage  = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const skip      = (safePage - 1) * safeLimit;

    qb.skip(skip).take(safeLimit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
        hasNextPage: safePage < Math.ceil(total / safeLimit),
        hasPrevPage: safePage > 1,
      },
    };
  }

  async findFeatured() {
    return this.productRepo.find({
      where: { isFeatured: true },
      relations: ['category'],
      take: 8,
    });
  }

  async findTopRated() {
    return this.productRepo.find({
      relations: ['category'],
      order: { averageRating: 'DESC' },
      take: 8,
    });
  }

  async findOne(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['category', 'reviews'],
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async create(dto: CreateProductDto) {
    const product = this.productRepo.create(dto);
    return this.productRepo.save(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    const updated = await this.productRepo.save({ ...product, ...dto });

    // Verificar si el stock es bajo y crear alerta
    if (
      dto.stockQuantity !== undefined &&
      updated.stockQuantity <= updated.lowStockThreshold
    ) {
      await this.createInventoryAlert(updated);
    }

    return updated;
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    await this.productRepo.remove(product);
    return { message: 'Producto eliminado correctamente' };
  }

  async updateRating(productId: string) {
    const result = await this.productRepo
      .createQueryBuilder('product')
      .leftJoin('product.reviews', 'review')
      .select('AVG(review.rating)', 'avg')
      .where('product.id = :productId', { productId })
      .getRawOne();

    const avg = parseFloat(result?.avg) || 0;
    await this.productRepo.update(productId, { averageRating: avg });
  }

  async updateSalesCount(productId: string, quantity: number) {
    await this.productRepo.decrement({ id: productId }, 'stockQuantity', quantity);
    await this.productRepo.increment({ id: productId }, 'salesCount', quantity);

    const product = await this.findOne(productId);
    if (product.stockQuantity <= product.lowStockThreshold) {
      await this.createInventoryAlert(product);
    }
  }

  private async createInventoryAlert(product: Product) {
    const existing = await this.alertRepo.findOne({
      where: { productId: product.id, acknowledged: false },
    });
    if (!existing) {
      const alert = this.alertRepo.create({
        productId: product.id,
        currentStock: product.stockQuantity,
        threshold: product.lowStockThreshold,
      });
      await this.alertRepo.save(alert);
    }
  }

  async getAlerts() {
    return this.alertRepo.find({
      where: { acknowledged: false },
      relations: ['product'],
      order: { createdAt: 'DESC' },
    });
  }

  async acknowledgeAlert(id: string) {
    await this.alertRepo.update(id, { acknowledged: true });
    return { message: 'Alerta reconocida' };
  }
}
