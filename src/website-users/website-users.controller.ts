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
