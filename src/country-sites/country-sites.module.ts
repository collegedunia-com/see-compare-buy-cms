import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { Brand } from '../brands/models/brand.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { CountrySiteContentService } from './country-site-content.service';
import { CountrySitesController } from './country-sites.controller';
import { CountrySitesService } from './country-sites.service';
import { CountrySite } from './models/country-site.model';
import { CountrySiteBlog } from './models/country-site-blog.model';
import { CountrySiteBrand } from './models/country-site-brand.model';
import { CountrySiteMajorCategory } from './models/country-site-major-category.model';
import { CountrySiteMinorCategory } from './models/country-site-minor-category.model';
import { RootRouteSlugService } from './root-route-slug.service';

@Module({
  imports: [
    SequelizeModule.forFeature([
      CountrySite,
      CountrySiteMajorCategory,
      CountrySiteMinorCategory,
      CountrySiteBrand,
      CountrySiteBlog,
      MajorCategory,
      MinorCategory,
      Brand,
      Blog,
    ]),
  ],
  controllers: [CountrySitesController],
  providers: [
    CountrySitesService,
    CountrySiteContentService,
    RootRouteSlugService,
  ],
  exports: [CountrySitesService, CountrySiteContentService],
})
export class CountrySitesModule {}
