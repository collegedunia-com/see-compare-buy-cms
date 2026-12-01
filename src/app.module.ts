import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { validateEnv } from './config/env.validation';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { AuthGuard } from './auth/guards/auth.guard';
import { ActivityLogsGuard } from './auth/guards/activity_logs.guard';
import { ActivityLog } from './activity-logs/models/activity-logs.model';
import { Author } from './authors/models/author.model';
import { MajorCategoryModule } from './major-category/major-category.module';
import { MinorCategoryModule } from './minor-category/minor-category.module';
import { AuthorsModule } from './authors/authors.module';
import { BrandsModule } from './brands/brands.module';
import { BrandImagesModule } from './brand-images/brand-images.module';
import { BlogsModule } from './blogs/blogs.module';
import { WebsiteUsersModule } from './website-users/website-users.module';
import { HomeModule } from './home/home.module';
import { FileManagerService } from './file-manager/file-manager.service';
import { FileController } from './file-manager/file.controller';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { CmsExceptionFilter } from './errors/cms-exception.filter';
import { CountrySitesModule } from './country-sites/country-sites.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    DatabaseModule,
    SequelizeModule.forFeature([ActivityLog, Author]),
    AuthModule,
    UserModule,
    AuthorsModule,
    MajorCategoryModule,
    MinorCategoryModule,
    BrandsModule,
    BrandImagesModule,
    BlogsModule,
    WebsiteUsersModule,
    HomeModule,
    ActivityLogsModule,
    CountrySitesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: ActivityLogsGuard },
    { provide: APP_FILTER, useClass: CmsExceptionFilter },
    FileManagerService,
  ],
  controllers: [FileController],
})
export class AppModule {}
