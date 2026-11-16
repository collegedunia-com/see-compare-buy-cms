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
import {
  CreateMinorCategoryDto,
  UpdateMinorCategoryDto,
} from './dto/create-minor-category.dto';
import { MinorCategoryService } from './minor-category.service';
@ApiTags('minor-category')
@ApiBearerAuth()
@Controller('minor-category')
export class MinorCategoryController {
  constructor(private readonly service: MinorCategoryService) {}
  @Post()
  create(@Body() dto: CreateMinorCategoryDto) {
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
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateMinorCategoryDto,
  ) {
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
