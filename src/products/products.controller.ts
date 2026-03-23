import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto, FilterProductsDto } from './dto/product.dto';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { Roles } from '../common/decorators';

@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  // GET /api/products?search=&categoryId=&minPrice=&maxPrice=&minRating=&sortBy=&page=&limit=
  @Get()
  findAll(@Query() filters: FilterProductsDto) {
    return this.productsService.findAll(filters);
  }

  // GET /api/products/featured
  @Get('featured')
  findFeatured() {
    return this.productsService.findFeatured();
  }

  // GET /api/products/top-rated
  @Get('top-rated')
  findTopRated() {
    return this.productsService.findTopRated();
  }

  // GET /api/products/alerts  [Admin]
  @Get('alerts')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  getAlerts() {
    return this.productsService.getAlerts();
  }

  // GET /api/products/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // POST /api/products  [Admin]
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // PATCH /api/products/:id  [Admin]
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  // DELETE /api/products/:id  [Admin]
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  // PATCH /api/products/alerts/:id/acknowledge  [Admin]
  @Patch('alerts/:id/acknowledge')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'super_admin')
  acknowledgeAlert(@Param('id') id: string) {
    return this.productsService.acknowledgeAlert(id);
  }
}
