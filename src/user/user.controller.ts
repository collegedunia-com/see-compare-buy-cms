import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/guards/admin.guard';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto';
import { UserService } from './user.service';
@ApiTags('CMS users (authors)')
@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly users: UserService) {}
  @Get('details')
  details(@Req() req: any) {
    return this.users.findOneById(req.user.id);
  }
  @Post('change-password')
  password(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.users.changePassword(req.user.id, dto);
  }
  @Get()
  @UseGuards(AdminGuard)
  findAll(@Query() query: ListQueryDto) {
    return this.users.findAll(query);
  }
  @Get('id/:id')
  @UseGuards(AdminGuard)
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.users.findOneById(id);
  }
  @Patch(':id')
  @UseGuards(AdminGuard)
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateUserDto,
    @Req() req: any,
  ) {
    return this.users.update(id, dto, req.user.id);
  }
  @Delete('deactive/:id')
  @UseGuards(AdminGuard)
  deactivate(@Param('id', PositiveIdPipe) id: number, @Req() req: any) {
    return this.users.deactive(id, req.user.id);
  }
  @Post('activate/:id')
  @UseGuards(AdminGuard)
  activate(@Param('id', PositiveIdPipe) id: number) {
    return this.users.activate(id);
  }
  @Post('change-user-password/:id')
  @UseGuards(AdminGuard)
  resetPassword(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: ChangeUserPasswordDto,
  ) {
    return this.users.changeUserPassword(id, dto);
  }
}
