import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, OneToMany,
} from 'typeorm';
import { UserRole } from './user-role.entity';
import { CartItem } from '../../cart/entities/cart-item.entity';
import { Order } from '../../orders/entities/order.entity';
import { Review } from '../../reviews/entities/review.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  // nullable: true → tipo TS debe ser string | null para evitar error en strict mode
  @Column({ type: 'varchar', length: 100, nullable: true, default: null })
  fullName: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => UserRole, (role) => role.user, { cascade: true, eager: true })
  roles: UserRole[];

  @OneToMany(() => CartItem, (item) => item.user)
  cartItems: CartItem[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Review, (review) => review.user)
  reviews: Review[];
}
