import {
  Entity, PrimaryGeneratedColumn, Column,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { Product } from '../../products/entities/product.entity';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  quantity: number;

  // transformer: MySQL devuelve DECIMAL como string → convertimos a number
  @Column({ type: 'decimal', precision: 10, scale: 2, transformer: decimalTransformer })
  priceAtTime: number;

  @ManyToOne(() => Order, (o) => o.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ type: 'varchar', length: 36 })
  orderId: string;

  @ManyToOne(() => Product, (p) => p.orderItems, { onDelete: 'RESTRICT', eager: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ type: 'varchar', length: 36 })
  productId: string;
}
