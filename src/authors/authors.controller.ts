import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/guards/admin.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { CreateAuthorDto, UpdateAuthorDto } from './dto/create-author.dto';
import { AuthorsService } from './authors.service';
@ApiTags('authors')
@ApiBearerAuth()
@Controller('authors')
export class AuthorsController {
  constructor(private readonly service: AuthorsService) {}
  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateAuthorDto) {
    return this.service.create(dto);
  }
  @Get()
  findAll(@Query() query: ListQueryDto) {
    return this.service.findContentAll(query);
  }
  @Get('search')
  search(@Query() query: ListQueryDto) {
    return this.service.searchContent(query);
  }
  @Get('id/:id')
  findById(@Param('id', PositiveIdPipe) id: number) {
    return this.service.findContentOne(id);
  }
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.service.findContentOne(id);
  }
  @Patch(':id')
  @UseGuards(AdminGuard)
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateAuthorDto,
  ) {
    return this.service.update(id, dto);
  }
  @Delete('id/:id')
  @UseGuards(AdminGuard)
  removeById(@Param('id', PositiveIdPipe) id: number) {
    return this.service.remove(id);
  }
  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.service.remove(id);
  }
}
