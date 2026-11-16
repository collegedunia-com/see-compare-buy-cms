import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { BrandImagesService } from './brand-images.service';
import {
  CreateBrandImageDto,
  UpdateBrandImageDto,
} from './dto/create-brand-image.dto';

@ApiTags('brand-images')
@ApiBearerAuth()
@Controller(['brands/:brandId/images', 'brand/:brandId/images'])
export class BrandImagesController {
  constructor(private readonly images: BrandImagesService) {}
  @Get()
  findAll(@Param('brandId', PositiveIdPipe) brandId: number) {
    return this.images.findAll(brandId);
  }
  @Get(':id')
  findOne(
    @Param('brandId', PositiveIdPipe) brandId: number,
    @Param('id', PositiveIdPipe) id: number,
  ) {
    return this.images.findOne(brandId, id);
  }
  @Post()
  create(
    @Param('brandId', PositiveIdPipe) brandId: number,
    @Body() dto: CreateBrandImageDto,
  ) {
    return this.images.create(brandId, dto);
  }
  @Patch(':id')
  update(
    @Param('brandId', PositiveIdPipe) brandId: number,
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateBrandImageDto,
  ) {
    return this.images.update(brandId, id, dto);
  }
  @Delete(':id')
  remove(
    @Param('brandId', PositiveIdPipe) brandId: number,
    @Param('id', PositiveIdPipe) id: number,
  ) {
    return this.images.remove(brandId, id);
  }
}
