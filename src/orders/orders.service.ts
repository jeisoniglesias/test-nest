import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { InventoryAlert } from '../products/entities/inventory-alert.entity';
import { IsString, IsOptional } from 'class-validator';

export class CheckoutDto {
  @IsString() @IsOptional() paymentMethod?: string;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(CartItem)
    private cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(InventoryAlert)
    private alertRepo: Repository<InventoryAlert>,
    private dataSource: DataSource,
  ) {}

  // Checkout transaccional: crea la orden, descuenta stock y limpia el carrito
  async checkout(userId: string, dto: CheckoutDto) {
    const cartItems = await this.cartRepo.find({
      where: { userId },
      relations: ['product'],
    });

    if (!cartItems.length) throw new BadRequestException('El carrito está vacío');

    // Validar stock antes de crear la orden
    for (const item of cartItems) {
      if (item.product.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Stock insuficiente para "${item.product.name}"`,
        );
      }
    }

    const subtotal = cartItems.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity, 0,
    );
    const total = subtotal * 1.1;

    // Transacción para garantizar consistencia
    return this.dataSource.transaction(async (manager) => {
      // 1. Crear la orden
      const order = manager.create(Order, {
        userId,
        totalAmount: total,
        status: 'processing',
        paymentMethod: dto.paymentMethod || 'card',
        paymentStatus: 'completed',
      });
      await manager.save(order);

      // 2. Crear los ítems de la orden
      const items = cartItems.map((ci) =>
        manager.create(OrderItem, {
          orderId: order.id,
          productId: ci.productId,
          quantity: ci.quantity,
          priceAtTime: ci.product.price,
        }),
      );
      await manager.save(items);

      // 3. Actualizar stock y ventas por producto
      for (const ci of cartItems) {
        await manager.decrement(
          Product, { id: ci.productId }, 'stockQuantity', ci.quantity,
        );
        await manager.increment(
          Product, { id: ci.productId }, 'salesCount', ci.quantity,
        );

        // Crear alerta si el stock queda bajo
        const updatedProduct = await manager.findOne(Product, { where: { id: ci.productId } });
        if (updatedProduct.stockQuantity <= updatedProduct.lowStockThreshold) {
          const existingAlert = await manager.findOne(InventoryAlert, {
            where: { productId: ci.productId, acknowledged: false },
          });
          if (!existingAlert) {
            const alert = manager.create(InventoryAlert, {
              productId: ci.productId,
              currentStock: updatedProduct.stockQuantity,
              threshold: updatedProduct.lowStockThreshold,
            });
            await manager.save(alert);
          }
        }
      }

      // 4. Limpiar el carrito
      await manager.delete(CartItem, { userId });

      return manager.findOne(Order, {
        where: { id: order.id },
        relations: ['items', 'items.product'],
      });
    });
  }

  async getMyOrders(userId: string) {
    return this.orderRepo.find({
      where: { userId },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId?: string) {
    const where: any = { id };
    if (userId) where.userId = userId;

    const order = await this.orderRepo.findOne({
      where,
      relations: ['items', 'items.product'],
    });
    if (!order) throw new NotFoundException('Orden no encontrada');
    return order;
  }

  async findAll() {
    return this.orderRepo.find({
      relations: ['items', 'items.product', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);
    await this.orderRepo.update(id, { status: status as any });
    return { ...order, status };
  }
}
