import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Brand } from '../brands/models/brand.model';
import { BrandImage } from '../brands/models/brand-image.model';
import {
  CreateBrandImageDto,
  UpdateBrandImageDto,
} from './dto/create-brand-image.dto';
@Injectable()
export class BrandImagesService {
  constructor(
    @InjectModel(BrandImage) private readonly images: typeof BrandImage,
    @InjectModel(Brand) private readonly brands: typeof Brand,
  ) {}
  private async parent(brandId: number) {
    if (!(await this.brands.findByPk(brandId)))
      throw new NotFoundException('Brand not found');
  }
  async findAll(brandId: number) {
    await this.parent(brandId);
    return this.images.findAll({ where: { brandId }, order: [['id', 'ASC']] });
  }
  async findOne(brandId: number, id: number) {
    await this.parent(brandId);
    const row = await this.images.findOne({ where: { id, brandId } });
    if (!row) throw new NotFoundException('Brand image not found');
    return row;
  }
  async create(brandId: number, dto: CreateBrandImageDto) {
    await this.parent(brandId);
    return this.images.create({
      ...dto,
      isActive: dto.isActive ?? true,
      brandId,
    });
  }
  async update(brandId: number, id: number, dto: UpdateBrandImageDto) {
    return (await this.findOne(brandId, id)).update(dto);
  }
  async remove(brandId: number, id: number) {
    await (await this.findOne(brandId, id)).destroy();
    return { message: 'Brand image deleted successfully' };
  }
}
