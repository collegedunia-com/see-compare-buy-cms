import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { CreateBrandDto, UpdateBrandDto } from './dto/create-brand.dto';
import { BrandsService } from './brands.service';
@ApiTags('brands')
@ApiBearerAuth()
@Controller(['brands', 'brand'])
export class BrandsController {
  constructor(private readonly service: BrandsService) {}
  @Post()
  create(@Body() dto: CreateBrandDto) {
    return this.service.create(dto);
  }
  @Get()
  findAll(@Query() query: ListQueryDto) {
    return this.service.findAll(query);
  }
  @Get('search')
  search(@Query() query: ListQueryDto) {
    return this.service.search(query);
  }
  @Get('id/:id')
  findById(@Param('id', PositiveIdPipe) id: number) {
    return this.service.findOne(id);
  }
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.service.findOne(id);
  }
  @Patch(':id')
  update(@Param('id', PositiveIdPipe) id: number, @Body() dto: UpdateBrandDto) {
    return this.service.update(id, dto);
  }
  @Delete('id/:id')
  removeById(@Param('id', PositiveIdPipe) id: number) {
    return this.service.remove(id);
  }
  @Delete(':id')
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.service.remove(id);
  }
}
