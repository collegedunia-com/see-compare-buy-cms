import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { ReplaceSpecificationsDto } from './dto/brand-specification.dto';
import { BrandsService } from './brands.service';

@ApiTags('brand-specifications')
@ApiBearerAuth()
@Controller(['brands/:brandId/specifications', 'brand/:brandId/specifications'])
export class BrandSpecificationsController {
  constructor(private readonly brands: BrandsService) {}
  @Get()
  findAll(@Param('brandId', PositiveIdPipe) id: number) {
    return this.brands.getSpecifications(id);
  }
  @Put()
  replace(
    @Param('brandId', PositiveIdPipe) id: number,
    @Body() dto: ReplaceSpecificationsDto,
  ) {
    return this.brands.replaceSpecifications(id, dto);
  }
}
