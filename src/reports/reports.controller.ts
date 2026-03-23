import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { Roles } from '../common/decorators';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'manager', 'super_admin')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  // GET /api/reports/overview
  @Get('overview')
  getSalesOverview() {
    return this.reportsService.getSalesOverview();
  }

  // GET /api/reports/top-products?limit=10
  @Get('top-products')
  getTopProducts(@Query('limit') limit?: string) {
    return this.reportsService.getTopProducts(limit ? parseInt(limit) : 10);
  }

  // GET /api/reports/recent-orders?limit=20
  @Get('recent-orders')
  getRecentOrders(@Query('limit') limit?: string) {
    return this.reportsService.getRecentOrders(limit ? parseInt(limit) : 20);
  }

  // GET /api/reports/orders-by-status
  @Get('orders-by-status')
  getOrdersByStatus() {
    return this.reportsService.getOrdersByStatus();
  }

  // GET /api/reports/revenue-by-month
  @Get('revenue-by-month')
  getRevenueByMonth() {
    return this.reportsService.getRevenueByMonth();
  }

  // GET /api/reports/top-categories
  @Get('top-categories')
  getTopCategories() {
    return this.reportsService.getTopCategories();
  }

  // GET /api/reports/low-stock
  @Get('low-stock')
  getLowStockProducts() {
    return this.reportsService.getLowStockProducts();
  }

  // GET /api/reports/insights  (todo en una sola llamada)
  @Get('insights')
  getInsights() {
    return this.reportsService.getInsights();
  }
}
