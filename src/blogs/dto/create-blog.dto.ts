import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { booleanValue } from '../../common/dto/list-query.dto';
import { BLOG_ASSET_PATH_OR_HTTP_URL_PATTERN } from '../../common/validation/asset-path';

export class CreateBlogDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  authorId: number;
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  majorCategoryId: number;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  minorCategoryId?: number | null;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  brandId?: number | null;
  @ApiProperty()
  @IsString()
  @Length(1, 255)
  @Matches(/\S/)
  title: string;
  @ApiProperty()
  @IsString()
  @Length(1, 180)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug: string;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(65000)
  excerpt?: string | null;
  @ApiProperty({ description: 'Article HTML' })
  @IsString()
  @Length(1, 5000000)
  content: string;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(65000)
  toc?: string | null;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(65000)
  additional_content?: string | null;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @Length(1, 2048)
  @Matches(BLOG_ASSET_PATH_OR_HTTP_URL_PATTERN)
  coverImageUrl?: string | null;
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Transform(booleanValue)
  @IsBoolean()
  isActive?: boolean;
}
export class UpdateBlogDto extends PartialType(CreateBlogDto, {
  skipNullProperties: false,
}) {}
