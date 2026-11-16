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
  CreateMajorCategoryDto,
  UpdateMajorCategoryDto,
} from './dto/create-major-category.dto';
import { MajorCategoryService } from './major-category.service';
@ApiTags('major-category')
@ApiBearerAuth()
@Controller('major-category')
export class MajorCategoryController {
  constructor(private readonly service: MajorCategoryService) {}
  @Post()
  create(@Body() dto: CreateMajorCategoryDto) {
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
  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.service.findBySlug(slug);
  }
  @Patch(':id')
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateMajorCategoryDto,
  ) {
    return this.service.update(id, dto);
  }
  @Delete('id/:id')
  removeById(@Param('id', PositiveIdPipe) id: number) {
    return this.service.remove(id);
  }
  @Delete(':slug')
  async remove(@Param('slug') slug: string) {
    return this.service.remove((await this.service.findBySlug(slug)).id);
  }
}
