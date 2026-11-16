import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class BrandSpecificationDto {
  @ApiProperty()
  @IsString()
  @Length(1, 120)
  specKey: string;
  @ApiProperty()
  @IsString()
  @Length(1, 65000)
  specValue: string;
  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(4294967295)
  displayOrder?: number;
}
export class ReplaceSpecificationsDto {
  @ApiProperty({ type: [BrandSpecificationDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ArrayUnique((spec: BrandSpecificationDto) =>
    spec.specKey?.trim().toLowerCase(),
  )
  @ValidateNested({ each: true })
  @Type(() => BrandSpecificationDto)
  specifications: BrandSpecificationDto[];
}
