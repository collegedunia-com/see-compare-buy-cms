import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MajorCategoryController } from './major-category.controller';
import { MajorCategoryService } from './major-category.service';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Blog } from '../blogs/models/blog.model';
import { CountrySite } from '../country-sites/models/country-site.model';
import { RootRouteSlugService } from '../country-sites/root-route-slug.service';
@Module({
  imports: [
    SequelizeModule.forFeature([
      MajorCategory,
      MinorCategory,
      Blog,
      CountrySite,
    ]),
  ],
  controllers: [MajorCategoryController],
  providers: [MajorCategoryService, RootRouteSlugService],
  exports: [MajorCategoryService],
})
export class MajorCategoryModule {}
