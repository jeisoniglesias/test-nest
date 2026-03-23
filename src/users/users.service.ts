import {
  Injectable, NotFoundException, ConflictException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserRole, RoleType } from './entities/user-role.entity';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class AssignRoleDto {
  @IsString() role: RoleType;
}

export class UpdateUserDto {
  @IsEmail() @IsOptional() email?: string;
  @IsString() @IsOptional() fullName?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(UserRole)
    private roleRepo: Repository<UserRole>,
  ) {}

  async findAll() {
    const users = await this.userRepo.find({
      relations: ['roles'],
      order: { createdAt: 'DESC' },
    });

    // Omitir contraseñas en la respuesta
    return users.map(({ password, ...u }) => u);
  }

  async findOne(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['roles'],
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    const { password, ...rest } = user;
    return rest;
  }

  async assignRole(userId: string, dto: AssignRoleDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const validRoles: RoleType[] = ['customer', 'admin', 'manager', 'super_admin'];
    if (!validRoles.includes(dto.role)) {
      throw new BadRequestException('Rol inválido');
    }

    const exists = await this.roleRepo.findOne({
      where: { userId, role: dto.role },
    });
    if (exists) throw new ConflictException('El usuario ya tiene ese rol');

    const role = this.roleRepo.create({ userId, role: dto.role });
    await this.roleRepo.save(role);

    return this.findOne(userId);
  }

  async removeRole(userId: string, role: RoleType) {
    const roleRecord = await this.roleRepo.findOne({ where: { userId, role } });
    if (!roleRecord) throw new NotFoundException('El usuario no tiene ese rol');

    // Prevenir que quede sin roles
    const allRoles = await this.roleRepo.find({ where: { userId } });
    if (allRoles.length === 1) {
      throw new BadRequestException('El usuario debe tener al menos un rol');
    }

    await this.roleRepo.remove(roleRecord);
    return this.findOne(userId);
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (dto.email && dto.email !== user.email) {
      const taken = await this.userRepo.findOne({ where: { email: dto.email } });
      if (taken) throw new ConflictException('El email ya está en uso');
    }

    await this.userRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    await this.userRepo.remove(user);
    return { message: 'Usuario eliminado correctamente' };
  }

  async getStats() {
    const total = await this.userRepo.count();
    const byRole = await this.roleRepo
      .createQueryBuilder('role')
      .select('role.role', 'role')
      .addSelect('COUNT(*)', 'count')
      .groupBy('role.role')
      .getRawMany();

    return { total, byRole };
  }
}
