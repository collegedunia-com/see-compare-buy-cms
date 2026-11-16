import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Blog } from '../blogs/models/blog.model';
import { CrudService } from '../common/crud.service';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Brand } from './models/brand.model';
import { BrandSpecification } from './models/brand-specification.model';
import { BrandImage } from './models/brand-image.model';
import { ReplaceSpecificationsDto } from './dto/brand-specification.dto';
@Injectable()
export class BrandsService extends CrudService<Brand> {
  protected filters = ['minorCategoryId'];
  protected includes = [
    {
      model: MinorCategory,
      attributes: ['id', 'name', 'slug', 'majorCategoryId'],
    },
    {
      model: BrandSpecification,
      separate: true,
      order: [
        ['displayOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    } as any,
    { model: BrandImage, separate: true, order: [['id', 'ASC']] } as any,
  ];
  constructor(
    @InjectModel(Brand) brands: typeof Brand,
    @InjectModel(MinorCategory) private readonly minors: typeof MinorCategory,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
    @InjectModel(BrandSpecification)
    private readonly specifications: typeof BrandSpecification,
    private readonly sequelize: Sequelize,
  ) {
    super(brands, 'Brand', 'name', ['minorCategoryId']);
  }
  protected async beforeWrite(data: any, existing?: Brand) {
    if (!(await this.minors.findByPk(data.minorCategoryId)))
      throw new NotFoundException('Minor category not found');
    if (
      existing &&
      existing.minorCategoryId !== data.minorCategoryId &&
      (await this.blogs.count({ where: { brandId: existing.id } }))
    ) {
      throw new BadRequestException(
        'Reassign linked blogs before moving this brand',
      );
    }
  }
  protected async beforeRemove(row: Brand) {
    if (await this.blogs.count({ where: { brandId: row.id } })) {
      throw new BadRequestException(
        'Remove the brand link from its blogs before deleting it',
      );
    }
  }
  async getSpecifications(brandId: number) {
    await this.findOne(brandId, { include: [] });
    return this.specifications.findAll({
      where: { brandId },
      order: [
        ['displayOrder', 'ASC'],
        ['id', 'ASC'],
      ],
    });
  }
  async replaceSpecifications(brandId: number, dto: ReplaceSpecificationsDto) {
    return this.sequelize.transaction(async (transaction) => {
      await this.findOne(brandId, {
        include: [],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      await this.specifications.destroy({ where: { brandId }, transaction });
      return this.specifications.bulkCreate(
        dto.specifications.map((spec, i) => ({
          brandId,
          specKey: spec.specKey,
          specValue: spec.specValue,
          displayOrder: spec.displayOrder ?? i,
        })),
        { transaction, validate: true },
      );
    });
  }
}
