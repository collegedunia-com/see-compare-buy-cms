import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Blog } from '../blogs/models/blog.model';
import { SavedBlog } from '../blogs/models/saved-blog.model';
import { WebsiteUser } from './models/website-user.model';
import { WebsiteUsersController } from './website-users.controller';
import { WebsiteUsersService } from './website-users.service';
@Module({
  imports: [SequelizeModule.forFeature([WebsiteUser, SavedBlog, Blog])],
  controllers: [WebsiteUsersController],
  providers: [WebsiteUsersService],
})
export class WebsiteUsersModule {}
