import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Product } from '../products/entities/product.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async getSalesOverview() {
    const orders = await this.orderRepo.find({
      where: [{ status: 'processing' }, { status: 'shipped' }, { status: 'delivered' }],
    });

    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const totalProducts = await this.productRepo.count();
    const totalUsers = await this.userRepo.count();

    const outOfStock = await this.productRepo.count({ where: { stockQuantity: 0 } });

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      totalProducts,
      totalUsers,
      outOfStock,
    };
  }

  async getTopProducts(limit = 10) {
    return this.productRepo.find({
      relations: ['category'],
      order: { salesCount: 'DESC' },
      take: limit,
      select: [
        'id', 'name', 'salesCount', 'price',
        'averageRating', 'stockQuantity', 'imageUrl',
      ],
    });
  }

  async getRecentOrders(limit = 20) {
    return this.orderRepo.find({
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getOrdersByStatus() {
    return this.orderRepo
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(order.totalAmount)', 'revenue')
      .groupBy('order.status')
      .getRawMany();
  }

  async getRevenueByMonth() {
    return this.orderRepo
      .createQueryBuilder('order')
      .select("DATE_FORMAT(order.createdAt, '%Y-%m')", 'month')
      .addSelect('COUNT(*)', 'orders')
      .addSelect('SUM(order.totalAmount)', 'revenue')
      .where('order.status != :cancelled', { cancelled: 'cancelled' })
      .andWhere("order.createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)")
      .groupBy("DATE_FORMAT(order.createdAt, '%Y-%m')")
      .orderBy('month', 'ASC')
      .getRawMany();
  }

  async getTopCategories() {
    return this.orderItemRepo
      .createQueryBuilder('item')
      .leftJoin('item.product', 'product')
      .leftJoin('product.category', 'category')
      .select('category.name', 'category')
      .addSelect('SUM(item.quantity)', 'totalSold')
      .addSelect('SUM(item.quantity * item.priceAtTime)', 'revenue')
      .groupBy('category.id')
      .orderBy('revenue', 'DESC')
      .getRawMany();
  }

  async getLowStockProducts() {
    return this.productRepo
      .createQueryBuilder('product')
      .where('product.stockQuantity <= product.lowStockThreshold')
      .orderBy('product.stockQuantity', 'ASC')
      .getMany();
  }

  async getInsights() {
    const [overview, topProducts, revenueByMonth, ordersByStatus, topCategories, lowStock] =
      await Promise.all([
        this.getSalesOverview(),
        this.getTopProducts(5),
        this.getRevenueByMonth(),
        this.getOrdersByStatus(),
        this.getTopCategories(),
        this.getLowStockProducts(),
      ]);

    return {
      overview,
      topProducts,
      revenueByMonth,
      ordersByStatus,
      topCategories,
      lowStock,
    };
  }
}
