import { IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class LoginDto {
  @ApiProperty()
  @IsString()
  @Length(4, 100)
  username: string;

  @ApiProperty()
  @IsString()
  @Length(1, 72)
  password: string;
}
