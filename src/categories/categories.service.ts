import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { IsString, IsOptional } from 'class-validator';

export class CreateCategoryDto {
  @IsString() name: string;
  @IsString() @IsOptional() description?: string;
  @IsString() slug: string;
}

export class UpdateCategoryDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() description?: string;
  @IsString() @IsOptional() slug?: string;
}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepo: Repository<Category>,
  ) {}

  findAll() {
    return this.categoryRepo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: string) {
    const cat = await this.categoryRepo.findOne({ where: { id }, relations: ['products'] });
    if (!cat) throw new NotFoundException('Categoría no encontrada');
    return cat;
  }

  async create(dto: CreateCategoryDto) {
    const exists = await this.categoryRepo.findOne({ where: { slug: dto.slug } });
    if (exists) throw new ConflictException('El slug ya existe');
    const cat = this.categoryRepo.create(dto);
    return this.categoryRepo.save(cat);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const cat = await this.findOne(id);
    return this.categoryRepo.save({ ...cat, ...dto });
  }

  async remove(id: string) {
    const cat = await this.findOne(id);
    await this.categoryRepo.remove(cat);
    return { message: 'Categoría eliminada' };
  }
}
