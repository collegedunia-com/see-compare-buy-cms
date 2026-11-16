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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { booleanValue } from './list-query.dto';

export class NamedContentDto {
  @ApiProperty()
  @IsString()
  @Length(1, 120)
  @Matches(/\S/)
  name: string;

  @ApiProperty({ example: 'travel' })
  @IsString()
  @Length(1, 140)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(65000)
  description?: string | null;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @Transform(booleanValue)
  @IsBoolean()
  isActive?: boolean;
}
