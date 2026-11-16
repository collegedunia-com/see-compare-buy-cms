import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsString,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';
import { CreateAuthorDto } from '../../authors/dto/create-author.dto';
export class UpdateUserDto extends PartialType(CreateAuthorDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional()
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @Length(4, 100)
  @Matches(/^[a-zA-Z0-9_.-]+$/)
  username?: string;
  @ApiPropertyOptional()
  @ValidateIf((_, v) => v !== undefined)
  @IsEmail()
  @Length(3, 255)
  email?: string;
  @ApiPropertyOptional({ enum: ['admin', 'user'] })
  @ValidateIf((_, v) => v !== undefined)
  @IsIn(['admin', 'user'])
  role?: 'admin' | 'user';
}
