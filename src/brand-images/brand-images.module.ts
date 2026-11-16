import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Brand } from '../brands/models/brand.model';
import { BrandImage } from '../brands/models/brand-image.model';
import { BrandImagesController } from './brand-images.controller';
import { BrandImagesService } from './brand-images.service';

@Module({
  imports: [SequelizeModule.forFeature([Brand, BrandImage])],
  controllers: [BrandImagesController],
  providers: [BrandImagesService],
})
export class BrandImagesModule {}
