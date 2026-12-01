import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { CrudService } from '../common/crud.service';
import { RootRouteSlugService } from '../country-sites/root-route-slug.service';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { MajorCategory } from './models/major-category.model';
@Injectable()
export class MajorCategoryService extends CrudService<MajorCategory> {
  constructor(
    @InjectModel(MajorCategory) majors: typeof MajorCategory,
    @InjectModel(MinorCategory) private readonly minors: typeof MinorCategory,
    @InjectModel(Blog) private readonly blogs: typeof Blog,
    private readonly rootRoutes: RootRouteSlugService,
  ) {
    super(majors, 'Major category');
  }
  protected async beforeWrite(data: Record<string, unknown>) {
    await this.rootRoutes.assertAvailableForContent(String(data.slug));
  }
  protected async beforeRemove(row: MajorCategory) {
    const counts = await Promise.all([
      this.minors.count({ where: { majorCategoryId: row.id } }),
      this.blogs.count({ where: { majorCategoryId: row.id } }),
    ]);
    if (counts.some(Boolean))
      throw new BadRequestException(
        'Remove or reassign linked minor categories and blogs first',
      );
  }
}
