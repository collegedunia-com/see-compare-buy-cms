import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthorsController } from './authors.controller';
import { AuthorsService } from './authors.service';
import { Author } from '../authors/models/author.model';
import { Blog } from '../blogs/models/blog.model';
@Module({
  imports: [SequelizeModule.forFeature([Author, Blog])],
  controllers: [AuthorsController],
  providers: [AuthorsService],
  exports: [AuthorsService],
})
export class AuthorsModule {}
