import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { Brand } from '../brands/models/brand.model';
import { Blog } from '../blogs/models/blog.model';
import { Author } from '../authors/models/author.model';
import { WebsiteUser } from '../website-users/models/website-user.model';
import { ActivityLog } from '../activity-logs/models/activity-logs.model';
import { HomeService } from './home.service';
import { HomeController } from './home.controller';
@Module({
  imports: [
    SequelizeModule.forFeature([
      MajorCategory,
      MinorCategory,
      Brand,
      Blog,
      Author,
      WebsiteUser,
      ActivityLog,
    ]),
  ],
  controllers: [HomeController],
  providers: [HomeService],
})
export class HomeModule {}
