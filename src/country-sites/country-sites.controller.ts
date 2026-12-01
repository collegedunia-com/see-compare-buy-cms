import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/guards/admin.guard';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import {
  CountrySiteListQueryDto,
  CreateCountrySiteDto,
  UpdateCountrySiteDto,
} from './dto/country-site.dto';
import { CountrySitesService } from './country-sites.service';
import { CountrySiteContentService } from './country-site-content.service';
import { ReplaceCountrySiteContentDto } from './dto/country-site-content.dto';

@ApiTags('country-sites')
@ApiBearerAuth()
@Controller('country-sites')
export class CountrySitesController {
  constructor(
    private readonly sites: CountrySitesService,
    private readonly content: CountrySiteContentService,
  ) {}

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateCountrySiteDto) {
    return this.sites.create(dto);
  }

  @Get()
  findAll(@Query() query: CountrySiteListQueryDto) {
    return this.sites.findAll(query);
  }

  @Get('search')
  search(@Query() query: CountrySiteListQueryDto) {
    return this.sites.search(query);
  }

  @Get('id/:id')
  findById(@Param('id', PositiveIdPipe) id: number) {
    return this.sites.findOne(id);
  }

  @Get('id/:id/content')
  @UseGuards(AdminGuard)
  getContent(@Param('id', PositiveIdPipe) id: number) {
    return this.content.getContent(id);
  }

  @Put('id/:id/content')
  @UseGuards(AdminGuard)
  replaceContent(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: ReplaceCountrySiteContentDto,
  ) {
    return this.content.replaceContent(id, dto);
  }

  @Get(':siteKey')
  findBySiteKey(@Param('siteKey') siteKey: string) {
    return this.sites.findBySiteKey(siteKey);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateCountrySiteDto,
  ) {
    return this.sites.update(id, dto);
  }

  @Delete('id/:id')
  @UseGuards(AdminGuard)
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.sites.remove(id);
  }
}
