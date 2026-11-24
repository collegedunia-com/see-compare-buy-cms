import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { User } from './models/user.model';
import { CreateAuthDto } from '../auth/dto/create-auth.dto';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto';
export function safeCmsUser(user: User) {
  const safe = { ...user.get({ plain: true }) };
  delete safe.passwordHash;
  return safe;
}
@Injectable()
export class UserService {
  constructor(@InjectModel(User) private readonly users: typeof User) {}
  private async unique(data: any, id?: number) {
    for (const field of ['username', 'email', 'slug']) {
      if (data[field] === undefined) continue;
      const where: any = { [field]: data[field] };
      if (id) where.id = { [Op.ne]: id };
      if (await this.users.findOne({ where, paranoid: false }))
        throw new ConflictException(`${field} already exists`);
    }
  }
  async create(dto: CreateAuthDto) {
    await this.unique(dto);
    const { password, ...profile } = dto;
    this.validatePasswordBytes(password);
    const user = await this.users.create({
      ...profile,
      role: dto.role ?? 'user',
      passwordHash: await bcrypt.hash(password, 12),
    });
    return {
      message: 'CMS account created successfully',
      data: safeCmsUser(user),
    };
  }
  async loginUsingUsername(username: string, password: string) {
    this.validatePasswordBytes(password);
    const user = await this.users
      .unscoped()
      .findOne({ where: { username, deactivatedAt: null } });
    if (
      !user?.passwordHash ||
      !(await bcrypt.compare(password, user.passwordHash))
    )
      throw new UnauthorizedException('Invalid credentials');
    await user.update({ lastLoginAt: new Date() });
    return user;
  }
  async findOneById(id: number) {
    const user = await this.users.findByPk(id);
    if (!user) throw new NotFoundException('CMS author not found');
    return user;
  }
  async findAll(query: ListQueryDto) {
    const where: any = {};
    if (query.q) {
      where[Op.or] = ['name', 'email', 'username'].map((field) => ({
        [field]: { [Op.like]: `%${query.q}%` },
      }));
    }
    for (const field of ['name', 'email', 'username'])
      if (query[field]) where[field] = { [Op.like]: `%${query[field]}%` };
    if (query.role) where.role = query.role;
    const { count, rows } = await this.users.findAndCountAll({
      where,
      limit: query.limit,
      offset: query.offset,
      order: [['id', 'DESC']],
    });
    return {
      total_count: count,
      count: rows.length,
      limit: query.limit,
      offset: query.offset,
      data: rows,
    };
  }
  async update(id: number, dto: UpdateUserDto, actorId: number) {
    const user = await this.findOneById(id);
    if (id === actorId && dto.role && dto.role !== user.role)
      throw new BadRequestException('You cannot change your own role');
    await this.unique(dto, id);
    await user.update(dto);
    return {
      message: 'CMS author updated successfully',
      data: safeCmsUser(user),
    };
  }
  async deactive(id: number, actorId: number) {
    if (id === actorId)
      throw new BadRequestException('You cannot deactivate your own account');
    await (await this.findOneById(id)).update({ deactivatedAt: new Date() });
    return { message: 'CMS account deactivated successfully' };
  }
  async activate(id: number) {
    await (await this.findOneById(id)).update({ deactivatedAt: null });
    return { message: 'CMS account activated successfully' };
  }
  private validatePasswordBytes(password: string) {
    if (Buffer.byteLength(password, 'utf8') > 72)
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
  }
  private async setPassword(id: number, password: string) {
    this.validatePasswordBytes(password);
    await (
      await this.findOneById(id)
    ).update({ passwordHash: await bcrypt.hash(password, 12) });
    return { message: 'Password changed successfully; sign in again' };
  }
  async changePassword(id: number, dto: ChangePasswordDto) {
    const user = await this.users.unscoped().findByPk(id);
    if (
      !user?.passwordHash ||
      !(await bcrypt.compare(dto.current_password, user.passwordHash))
    )
      throw new UnprocessableEntityException('Current password does not match');
    return this.setPassword(id, dto.new_password);
  }
  async changeUserPassword(id: number, dto: ChangeUserPasswordDto) {
    return this.setPassword(id, dto.new_password);
  }
}
