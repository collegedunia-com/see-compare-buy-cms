import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AcitivityLogsService } from './activity-logs.service';
import { AdminGuard } from '../auth/guards/admin.guard';
import { ListQueryDto } from '../common/dto/list-query.dto';
@ApiTags('activity-logs')
@ApiBearerAuth()
@UseGuards(AdminGuard)
@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private readonly activities: AcitivityLogsService) {}
  @Get()
  async findAll(@Query() query: ListQueryDto) {
    const { count, rows } = await this.activities.findAll(
      query.limit,
      query.offset,
      query.method,
    );
    return {
      total_count: count,
      count: rows.length,
      limit: query.limit,
      offset: query.offset,
      data: rows,
    };
  }
}
