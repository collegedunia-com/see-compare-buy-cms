import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Author } from '../authors/models/author.model';
import { Brand } from '../brands/models/brand.model';
import { CrudService } from '../common/crud.service';
import { RootRouteSlugService } from '../country-sites/root-route-slug.service';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Blog } from './models/blog.model';
@Injectable()
export class BlogsService extends CrudService<Blog> {
  protected filters = [
    'majorCategoryId',
    'minorCategoryId',
    'brandId',
    'authorId',
  ];
  protected includes = [Author, MajorCategory, MinorCategory, Brand];
  constructor(
    @InjectModel(Blog) blogs: typeof Blog,
    @InjectModel(Author) private readonly authors: typeof Author,
    @InjectModel(MajorCategory) private readonly majors: typeof MajorCategory,
    @InjectModel(MinorCategory) private readonly minors: typeof MinorCategory,
    @InjectModel(Brand) private readonly brands: typeof Brand,
    private readonly rootRoutes: RootRouteSlugService,
  ) {
    super(blogs, 'Blog', 'title');
  }
  protected async beforeWrite(data: any) {
    const [author, major, minor, brand] = await Promise.all([
      this.authors.findByPk(data.authorId),
      this.majors.findByPk(data.majorCategoryId),
      data.minorCategoryId ? this.minors.findByPk(data.minorCategoryId) : null,
      data.brandId ? this.brands.findByPk(data.brandId) : null,
    ]);
    if (!author) throw new NotFoundException('Author not found');
    if (!major) throw new NotFoundException('Major category not found');
    if (data.minorCategoryId && !minor)
      throw new NotFoundException('Minor category not found');
    if (data.brandId && !brand) throw new NotFoundException('Brand not found');
    if (minor && minor.majorCategoryId !== major.id)
      throw new BadRequestException(
        'Minor category must belong to the selected major category',
      );
    if (brand && (!minor || brand.minorCategoryId !== minor.id))
      throw new BadRequestException(
        'Brand must belong to the selected minor category',
      );
    if (
      data.isActive &&
      (!major.isActive ||
        (minor && !minor.isActive) ||
        (brand && !brand.isActive))
    ) {
      throw new BadRequestException(
        'Activate the linked categories and brand before publishing this blog',
      );
    }
    await this.rootRoutes.assertAvailableForContent(String(data.slug));
  }
}
