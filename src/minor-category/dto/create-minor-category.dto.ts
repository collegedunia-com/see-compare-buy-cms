import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { NamedContentDto } from '../../common/dto/content.dto';

export class CreateMinorCategoryDto extends NamedContentDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  majorCategoryId: number;
}
export class UpdateMinorCategoryDto extends PartialType(
  CreateMinorCategoryDto,
  { skipNullProperties: false },
) {}
