import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards,
} from '@nestjs/common';
import { CartService, AddToCartDto, UpdateCartDto } from './cart.service';
import { JwtAuthGuard } from '../common/guards';
import { GetUser } from '../common/decorators';
import { User } from '../users/entities/user.entity';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private cartService: CartService) {}

  // GET /api/cart
  @Get()
  getCart(@GetUser() user: User) {
    return this.cartService.getCart(user.id);
  }

  // POST /api/cart
  @Post()
  addToCart(@GetUser() user: User, @Body() dto: AddToCartDto) {
    return this.cartService.addToCart(user.id, dto);
  }

  // PATCH /api/cart/:id
  @Patch(':id')
  updateItem(
    @GetUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateCartDto,
  ) {
    return this.cartService.updateItem(user.id, id, dto);
  }

  // DELETE /api/cart/:id
  @Delete(':id')
  removeItem(@GetUser() user: User, @Param('id') id: string) {
    return this.cartService.removeItem(user.id, id);
  }
}
