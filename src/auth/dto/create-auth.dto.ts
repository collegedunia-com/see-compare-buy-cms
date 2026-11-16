import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { CreateAuthorDto } from '../../authors/dto/create-author.dto';
export class CreateAuthDto extends CreateAuthorDto {
  @ApiProperty()
  @IsString()
  @Length(4, 100)
  @Matches(/^[a-zA-Z0-9_.-]+$/)
  username: string;

  @ApiProperty()
  @IsEmail()
  @Length(3, 255)
  email: string;

  @ApiProperty({ minLength: 8, maxLength: 72 })
  @IsString()
  @Length(8, 72)
  @Matches(/^(?=.{8,72}$)(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).*$/)
  password: string;

  @ApiPropertyOptional({ enum: ['admin', 'user'], default: 'user' })
  @IsOptional()
  @IsIn(['admin', 'user'])
  role?: 'admin' | 'user';
}
