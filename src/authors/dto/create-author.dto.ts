import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { CDN_PATH_OR_HTTP_URL_PATTERN } from '../../common/validation/asset-path';

export class CreateAuthorDto {
  @ApiProperty()
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  name: string;
  @ApiProperty()
  @IsString()
  @Length(1, 140)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug: string;
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(65000)
  bio?: string | null;
  @ApiPropertyOptional({
    nullable: true,
    description: 'Absolute HTTP(S) URL or a path relative to the CDN',
  })
  @IsOptional()
  @IsString()
  @Matches(CDN_PATH_OR_HTTP_URL_PATTERN)
  @MaxLength(2048)
  avatarUrl?: string | null;
}
export class UpdateAuthorDto extends PartialType(CreateAuthorDto, {
  skipNullProperties: false,
}) {}
