import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import {
  BRAND_IMAGE_TYPES,
  BrandImageType,
} from '../../brands/models/brand-image.model';
import { booleanValue } from '../../common/dto/list-query.dto';

export class CreateBrandImageDto {
  @ApiProperty({ description: 'Relative media path or HTTPS URL' })
  @IsString()
  @Length(1, 255)
  @Matches(/^(?:https?:\/\/[^\s]+|[a-zA-Z0-9_-][a-zA-Z0-9_./-]*)$/)
  imagePath: string;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @Length(0, 255)
  altText?: string | null;
  @ApiProperty({ enum: BRAND_IMAGE_TYPES })
  @IsIn(BRAND_IMAGE_TYPES)
  imageType: BrandImageType;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(booleanValue)
  @IsBoolean()
  isActive?: boolean | null;
}
export class UpdateBrandImageDto extends PartialType(CreateBrandImageDto, {
  skipNullProperties: false,
}) {}
