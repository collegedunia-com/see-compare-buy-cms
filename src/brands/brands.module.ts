import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BrandSpecificationsController } from './brand-specifications.controller';
import { BrandsController } from './brands.controller';
import { BrandsService } from './brands.service';
import { Brand } from '../brands/models/brand.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Blog } from '../blogs/models/blog.model';
import { BrandSpecification } from '../brands/models/brand-specification.model';
import { BrandImage } from '../brands/models/brand-image.model';
@Module({
  imports: [
    SequelizeModule.forFeature([
      Brand,
      MinorCategory,
      Blog,
      BrandSpecification,
      BrandImage,
    ]),
  ],
  controllers: [BrandsController, BrandSpecificationsController],
  providers: [BrandsService],
  exports: [BrandsService],
})
export class BrandsModule {}
