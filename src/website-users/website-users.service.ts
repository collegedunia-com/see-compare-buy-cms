import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Blog } from '../blogs/models/blog.model';
import { SavedBlog } from '../blogs/models/saved-blog.model';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { WebsiteUser } from './models/website-user.model';
import { UpdateWebsiteUserDto } from './dto/update-website-user.dto';
import { Brand } from '../brands/models/brand.model';
import { SavedBrand } from '../brands/models/saved-brand.model';
@Injectable()
export class WebsiteUsersService {
  constructor(
    @InjectModel(WebsiteUser) private readonly users: typeof WebsiteUser,
    @InjectModel(SavedBlog) private readonly saves: typeof SavedBlog,
    @InjectModel(SavedBrand)
    private readonly savedBrandsModel: typeof SavedBrand,
  ) {}
  async findAll(query: ListQueryDto) {
    const where: any = {};
    if (query.q) {
      where[Op.or] = ['name', 'email'].map((field) => ({
        [field]: { [Op.like]: `%${query.q}%` },
      }));
    }
    if (query.name) where.name = { [Op.like]: `%${query.name}%` };
    if (query.email) where.email = { [Op.like]: `%${query.email}%` };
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
  async findOne(id: number) {
    const row = await this.users.findByPk(id);
    if (!row) throw new NotFoundException('Website user not found');
    return row;
  }
  async update(id: number, dto: UpdateWebsiteUserDto) {
    return (await this.findOne(id)).update(dto);
  }
  async remove(id: number) {
    await (await this.findOne(id)).destroy();
    return { message: 'Website user deactivated successfully' };
  }
  async savedBlogs(id: number, query: ListQueryDto) {
    await this.findOne(id);
    const { count, rows } = await this.saves.findAndCountAll({
      where: { userId: id },
      include: [
        { model: Blog, attributes: ['id', 'title', 'slug', 'isActive'] },
      ],
      limit: query.limit,
      offset: query.offset,
      order: [['createdAt', 'DESC']],
    });
    return {
      total_count: count,
      count: rows.length,
      limit: query.limit,
      offset: query.offset,
      data: rows,
    };
  }

  async removeSavedBlog(id: number, blogId: number) {
    await this.findOne(id);
    const removed = await this.saves.destroy({ where: { userId: id, blogId } });
    if (!removed) throw new NotFoundException('Saved blog not found');
    return { message: 'Saved blog removed successfully' };
  }

  async savedBrands(id: number, query: ListQueryDto) {
    await this.findOne(id);
    const { count, rows } = await this.savedBrandsModel.findAndCountAll({
      where: { userId: id },
      include: [
        {
          model: Brand,
          attributes: ['id', 'name', 'slug', 'isActive', 'minorCategoryId'],
        },
      ],
      limit: query.limit,
      offset: query.offset,
      order: [['createdAt', 'DESC']],
    });
    return {
      total_count: count,
      count: rows.length,
      limit: query.limit,
      offset: query.offset,
      data: rows,
    };
  }

  async removeSavedBrand(id: number, brandId: number) {
    await this.findOne(id);
    const removed = await this.savedBrandsModel.destroy({
      where: { userId: id, brandId },
    });
    if (!removed) throw new NotFoundException('Saved brand not found');
    return { message: 'Saved brand removed successfully' };
  }
}
