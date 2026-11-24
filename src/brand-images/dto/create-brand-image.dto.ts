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
import { RELATIVE_CDN_PATH_PATTERN } from '../../common/validation/asset-path';

export class CreateBrandImageDto {
  @ApiProperty({
    description: 'Relative CDN path, for example brands/12-image%20(1).jpg',
  })
  @IsString()
  @Length(1, 255)
  @Matches(RELATIVE_CDN_PATH_PATTERN)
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
  isActive?: boolean;
}
export class UpdateBrandImageDto extends PartialType(CreateBrandImageDto, {
  skipNullProperties: false,
}) {}
