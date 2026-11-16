import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BlogsController } from './blogs.controller';
import { BlogsService } from './blogs.service';
import { Blog } from '../blogs/models/blog.model';
import { Author } from '../authors/models/author.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Brand } from '../brands/models/brand.model';
@Module({
  imports: [
    SequelizeModule.forFeature([
      Blog,
      Author,
      MajorCategory,
      MinorCategory,
      Brand,
    ]),
  ],
  controllers: [BlogsController],
  providers: [BlogsService],
  exports: [BlogsService],
})
export class BlogsModule {}
