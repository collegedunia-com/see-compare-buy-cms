import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/guards/admin.guard';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { UpdateWebsiteUserDto } from './dto/update-website-user.dto';
import { WebsiteUsersService } from './website-users.service';
@ApiTags('website-users')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('website-users')
export class WebsiteUsersController {
  constructor(private readonly users: WebsiteUsersService) {}
  @Get()
  findAll(@Query() query: ListQueryDto) {
    return this.users.findAll(query);
  }
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.users.findOne(id);
  }
  @Get(':id/saved-blogs')
  savedBlogs(
    @Param('id', PositiveIdPipe) id: number,
    @Query() query: ListQueryDto,
  ) {
    return this.users.savedBlogs(id, query);
  }
  @Delete(':id/saved-blogs/:blogId')
  removeSavedBlog(
    @Param('id', PositiveIdPipe) id: number,
    @Param('blogId', PositiveIdPipe) blogId: number,
  ) {
    return this.users.removeSavedBlog(id, blogId);
  }
  @Get(':id/saved-brands')
  savedBrands(
    @Param('id', PositiveIdPipe) id: number,
    @Query() query: ListQueryDto,
  ) {
    return this.users.savedBrands(id, query);
  }
  @Delete(':id/saved-brands/:brandId')
  removeSavedBrand(
    @Param('id', PositiveIdPipe) id: number,
    @Param('brandId', PositiveIdPipe) brandId: number,
  ) {
    return this.users.removeSavedBrand(id, brandId);
  }
  @Patch(':id')
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateWebsiteUserDto,
  ) {
    return this.users.update(id, dto);
  }
  @Delete(':id')
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.users.remove(id);
  }
}
