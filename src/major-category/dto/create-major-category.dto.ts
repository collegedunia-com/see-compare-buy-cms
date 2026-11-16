import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { NamedContentDto } from '../../common/dto/content.dto';

export class FaqDto {
  @ApiProperty()
  @IsString()
  @Length(1, 500)
  question: string;
  @ApiProperty()
  @IsString()
  @Length(1, 10000)
  answer: string;
}

export class CreateMajorCategoryDto extends NamedContentDto {
  @ApiPropertyOptional({ type: [FaqDto], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => FaqDto)
  faqData?: FaqDto[] | null;
}

export class UpdateMajorCategoryDto extends PartialType(
  CreateMajorCategoryDto,
  { skipNullProperties: false },
) {}
