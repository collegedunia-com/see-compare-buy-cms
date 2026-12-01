import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BlogsController } from './blogs.controller';
import { BlogsService } from './blogs.service';
import { Blog } from '../blogs/models/blog.model';
import { Author } from '../authors/models/author.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Brand } from '../brands/models/brand.model';
import { CountrySite } from '../country-sites/models/country-site.model';
import { RootRouteSlugService } from '../country-sites/root-route-slug.service';
@Module({
  imports: [
    SequelizeModule.forFeature([
      Blog,
      Author,
      MajorCategory,
      MinorCategory,
      Brand,
      CountrySite,
    ]),
  ],
  controllers: [BlogsController],
  providers: [BlogsService, RootRouteSlugService],
  exports: [BlogsService],
})
export class BlogsModule {}
