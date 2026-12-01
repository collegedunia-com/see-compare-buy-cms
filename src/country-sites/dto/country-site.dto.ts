import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { booleanValue, ListQueryDto } from '../../common/dto/list-query.dto';
import { RELATIVE_CDN_PATH_PATTERN } from '../../common/validation/asset-path';

const SITE_KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCALE_PATTERN = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;

export class CreateCountrySiteDto {
  @ApiProperty({ example: 'pl' })
  @IsString()
  @Length(2, 32)
  @Matches(SITE_KEY_PATTERN)
  siteKey: string;

  @ApiPropertyOptional({ nullable: true, example: 'pl' })
  @IsOptional()
  @IsString()
  @Length(2, 32)
  @Matches(SITE_KEY_PATTERN)
  routeSlug?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'PL' })
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  countryCode?: string | null;

  @ApiProperty({ example: 'Poland' })
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  name: string;

  @ApiPropertyOptional({ nullable: true, example: 'Polska' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  nativeName?: string | null;

  @ApiProperty({ example: 'pl-PL' })
  @IsString()
  @Length(2, 35)
  @Matches(LOCALE_PATTERN)
  locale: string;

  @ApiProperty({ example: 'pl' })
  @IsString()
  @Length(2, 10)
  @Matches(/^[a-z]{2,3}(?:-[a-z0-9]{2,6})*$/)
  languageCode: string;

  @ApiProperty({ example: 'PLN' })
  @IsString()
  @Matches(/^[A-Z]{3}$/)
  currencyCode: string;

  @ApiPropertyOptional({ default: 'UTC', example: 'Europe/Warsaw' })
  @IsOptional()
  @IsString()
  @Length(1, 64)
  @Matches(/^[A-Za-z0-9_+./-]+$/)
  timezone?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  seoTitle?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(320)
  seoDescription?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Relative CDN path, for example country-sites/pl/logo.png',
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  @Matches(RELATIVE_CDN_PATH_PATTERN)
  logoPath?: string | null;

  @ApiPropertyOptional({ default: false })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(booleanValue)
  @IsBoolean()
  inheritGlobalContent?: boolean;

  @ApiPropertyOptional({ default: false })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(booleanValue)
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ default: false })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(booleanValue)
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCountrySiteDto extends PartialType(CreateCountrySiteDto, {
  skipNullProperties: false,
}) {}

export class CountrySiteListQueryDto extends ListQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  siteKey?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(32)
  routeSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  countryCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(booleanValue)
  @IsBoolean()
  isDefault?: boolean;
}
