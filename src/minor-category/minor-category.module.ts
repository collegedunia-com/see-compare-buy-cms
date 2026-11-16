import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MinorCategoryController } from './minor-category.controller';
import { MinorCategoryService } from './minor-category.service';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { Brand } from '../brands/models/brand.model';
import { Blog } from '../blogs/models/blog.model';
@Module({
  imports: [
    SequelizeModule.forFeature([MinorCategory, MajorCategory, Brand, Blog]),
  ],
  controllers: [MinorCategoryController],
  providers: [MinorCategoryService],
  exports: [MinorCategoryService],
})
export class MinorCategoryModule {}
