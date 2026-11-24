import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { Author } from '../authors/models/author.model';
import { Blog } from '../blogs/models/blog.model';
import { Brand } from '../brands/models/brand.model';
import { BrandImage } from '../brands/models/brand-image.model';
import { BrandSpecification } from '../brands/models/brand-specification.model';
import { MajorCategory } from '../major-category/models/major-category.model';
import { MinorCategory } from '../minor-category/models/minor-category.model';
import { SavedBlog } from '../blogs/models/saved-blog.model';
import { WebsiteUser } from '../website-users/models/website-user.model';
import { ActivityLog } from '../activity-logs/models/activity-logs.model';
import { SavedBrand } from '../brands/models/saved-brand.model';
@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'mysql',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.get('DB_PORT') ?? 3306),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_DATABASE'),
        models: [
          Author,
          Blog,
          Brand,
          BrandImage,
          BrandSpecification,
          MajorCategory,
          MinorCategory,
          SavedBlog,
          WebsiteUser,
          ActivityLog,
          SavedBrand,
        ],
        autoLoadModels: true,
        synchronize: false,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
