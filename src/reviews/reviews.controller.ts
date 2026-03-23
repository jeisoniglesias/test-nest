import {
  Controller, Get, Post, Delete,
  Body, Param, UseGuards,
} from '@nestjs/common';
import { ReviewsService, CreateReviewDto } from './reviews.service';
import { JwtAuthGuard } from '../common/guards';
import { GetUser } from '../common/decorators';
import { User } from '../users/entities/user.entity';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  // GET /api/reviews/:productId
  @Get(':productId')
  getByProduct(@Param('productId') productId: string) {
    return this.reviewsService.getByProduct(productId);
  }

  // POST /api/reviews/:productId
  @Post(':productId')
  @UseGuards(JwtAuthGuard)
  create(
    @GetUser() user: User,
    @Param('productId') productId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(user.id, productId, dto);
  }

  // DELETE /api/reviews/:id
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@GetUser() user: User, @Param('id') id: string) {
    return this.reviewsService.remove(user.id, id);
  }
}
