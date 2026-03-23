import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('inventory_alerts')
export class InventoryAlert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  currentStock: number;

  @Column({ type: 'int' })
  threshold: number;

  @Column({ type: 'boolean', default: false })
  acknowledged: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Product, (p) => p.inventoryAlerts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ type: 'varchar', length: 36 })
  productId: string;
}
