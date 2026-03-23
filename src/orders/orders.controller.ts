import { Controller, Get, Post, Patch, Body, Param, UseGuards } from '@nestjs/common';
import { OrdersService, CheckoutDto } from './orders.service';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { GetUser, Roles } from '../common/decorators';
import { User } from '../users/entities/user.entity';
import { IsString } from 'class-validator';

class UpdateStatusDto {
  @IsString() status: string;
}

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  // POST /api/orders/checkout
  @Post('checkout')
  checkout(@GetUser() user: User, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(user.id, dto);
  }

  // GET /api/orders/my-orders
  @Get('my-orders')
  getMyOrders(@GetUser() user: User) {
    return this.ordersService.getMyOrders(user.id);
  }

  // GET /api/orders  [Admin / Manager]
  @Get()
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager', 'super_admin')
  findAll() {
    return this.ordersService.findAll();
  }

  // GET /api/orders/:id
  @Get(':id')
  findOne(@GetUser() user: User, @Param('id') id: string) {
    const roles = user.roles.map((r) => r.role);
    const isAdmin = roles.includes('admin') || roles.includes('super_admin') || roles.includes('manager');
    return this.ordersService.findOne(id, isAdmin ? undefined : user.id);
  }

  // PATCH /api/orders/:id/status  [Admin]
  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('admin', 'super_admin')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.ordersService.updateStatus(id, dto.status);
  }
}
