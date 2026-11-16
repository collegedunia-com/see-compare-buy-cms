import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { Brand } from '../brands/models/brand.model';
import { CrudService } from '../common/crud.service';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from './models/minor-category.model';
@Injectable()
export class MinorCategoryService extends CrudService<MinorCategory> {
  protected filters = ['majorCategoryId'];
  protected includes = [
    { model: MajorCategory, attributes: ['id', 'name', 'slug', 'isActive'] },
  ];
  constructor(
    @InjectModel(MinorCategory) minors: typeof MinorCategory,
    @InjectModel(MajorCategory) private readonly majors: typeof MajorCategory,
    @InjectModel(Brand) private readonly brands: typeof Brand,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
  ) {
    super(minors, 'Minor category', 'name', ['majorCategoryId']);
  }
  protected async beforeWrite(data: any, existing?: MinorCategory) {
    if (!(await this.majors.findByPk(data.majorCategoryId)))
      throw new NotFoundException('Major category not found');
    if (existing && data.majorCategoryId !== existing.majorCategoryId)
      await this.beforeRemove(existing);
  }
  protected async beforeRemove(row: MinorCategory) {
    const counts = await Promise.all([
      this.brands.count({ where: { minorCategoryId: row.id } }),
      this.blogs.count({ where: { minorCategoryId: row.id } }),
    ]);
    if (counts.some(Boolean))
      throw new BadRequestException(
        'Remove or reassign linked brands and blogs first',
      );
  }
}
