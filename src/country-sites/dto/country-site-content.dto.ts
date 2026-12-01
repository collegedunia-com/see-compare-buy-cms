import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsInt,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const MAX_ASSIGNMENTS = 10000;

export class ReplaceCountrySiteContentDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMaxSize(MAX_ASSIGNMENTS)
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  majorCategoryIds: number[];

  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMaxSize(MAX_ASSIGNMENTS)
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  minorCategoryIds: number[];

  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMaxSize(MAX_ASSIGNMENTS)
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  brandIds: number[];

  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMaxSize(MAX_ASSIGNMENTS)
  @ArrayUnique()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  blogIds: number[];
}
