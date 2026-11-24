import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { SavedBlog } from '../blogs/models/saved-blog.model';
import { WebsiteUser } from './models/website-user.model';
import { WebsiteUsersController } from './website-users.controller';
import { WebsiteUsersService } from './website-users.service';
import { Brand } from '../brands/models/brand.model';
import { SavedBrand } from '../brands/models/saved-brand.model';
@Module({
  imports: [
    SequelizeModule.forFeature([
      WebsiteUser,
      SavedBlog,
      Blog,
      SavedBrand,
      Brand,
    ]),
  ],
  controllers: [WebsiteUsersController],
  providers: [WebsiteUsersService],
})
export class WebsiteUsersModule {}
