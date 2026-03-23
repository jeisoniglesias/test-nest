import {
  Injectable, NotFoundException, ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Product } from '../products/entities/product.entity';
import { IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @IsNumber() @Min(1) @Max(5) @Type(() => Number) rating: number;
  @IsString() @IsOptional() comment?: string;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepo: Repository<Review>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async getByProduct(productId: string) {
    return this.reviewRepo.find({
      where: { productId },
      order: { createdAt: 'DESC' },
    });
  }

  async create(userId: string, productId: string, dto: CreateReviewDto) {
    const product = await this.productRepo.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException('Producto no encontrado');

    const existing = await this.reviewRepo.findOne({ where: { userId, productId } });
    if (existing) throw new ConflictException('Ya has reseñado este producto');

    const review = this.reviewRepo.create({ userId, productId, ...dto });
    await this.reviewRepo.save(review);

    // Recalcular el rating promedio del producto
    await this.updateProductRating(productId);

    return review;
  }

  async remove(userId: string, reviewId: string) {
    const review = await this.reviewRepo.findOne({ where: { id: reviewId, userId } });
    if (!review) throw new NotFoundException('Reseña no encontrada');
    const { productId } = review;
    await this.reviewRepo.remove(review);
    await this.updateProductRating(productId);
    return { message: 'Reseña eliminada' };
  }

  private async updateProductRating(productId: string) {
    const result = await this.reviewRepo
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .where('review.productId = :productId', { productId })
      .getRawOne();

    const avg = parseFloat(result?.avg) || 0;
    await this.productRepo.update(productId, { averageRating: Math.round(avg * 100) / 100 });
  }
}
