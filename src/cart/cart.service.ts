import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { IsUUID, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AddToCartDto {
  @IsUUID() productId: string;
  @IsNumber() @Min(1) @Type(() => Number) quantity: number;
}

export class UpdateCartDto {
  @IsNumber() @Min(1) @Type(() => Number) quantity: number;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
  ) {}

  async getCart(userId: string) {
    const items = await this.cartRepo.find({
      where: { userId },
      relations: ['product', 'product.category'],
      order: { addedAt: 'DESC' },
    });

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity, 0,
    );
    const tax = subtotal * 0.1;

    return { items, subtotal, tax, total: subtotal + tax };
  }

  async addToCart(userId: string, dto: AddToCartDto) {
    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Producto no encontrado');
    if (product.stockQuantity < dto.quantity) {
      throw new BadRequestException('Stock insuficiente');
    }

    const existing = await this.cartRepo.findOne({
      where: { userId, productId: dto.productId },
    });

    if (existing) {
      const newQty = existing.quantity + dto.quantity;
      if (newQty > product.stockQuantity) {
        throw new BadRequestException('Stock insuficiente para esa cantidad');
      }
      existing.quantity = newQty;
      return this.cartRepo.save(existing);
    }

    const item = this.cartRepo.create({ userId, productId: dto.productId, quantity: dto.quantity });
    return this.cartRepo.save(item);
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartDto) {
    const item = await this.cartRepo.findOne({
      where: { id: itemId, userId },
      relations: ['product'],
    });
    if (!item) throw new NotFoundException('Ítem del carrito no encontrado');
    if (dto.quantity > item.product.stockQuantity) {
      throw new BadRequestException('Stock insuficiente');
    }
    item.quantity = dto.quantity;
    return this.cartRepo.save(item);
  }

  async removeItem(userId: string, itemId: string) {
    const item = await this.cartRepo.findOne({ where: { id: itemId, userId } });
    if (!item) throw new NotFoundException('Ítem no encontrado');
    await this.cartRepo.remove(item);
    return { message: 'Ítem eliminado del carrito' };
  }

  async clearCart(userId: string) {
    await this.cartRepo.delete({ userId });
  }

  async getCartItems(userId: string) {
    return this.cartRepo.find({
      where: { userId },
      relations: ['product'],
    });
  }
}
