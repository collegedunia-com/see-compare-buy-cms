import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';
export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @Length(1, 72)
  current_password: string;
  @ApiProperty()
  @IsString()
  @Length(8, 72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).*$/)
  new_password: string;
}
