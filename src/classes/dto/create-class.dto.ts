import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateClassDto {
  @ApiProperty({
    description: 'Class name',
    example: 'Math Class A',
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class CreateManyClassesDto {
  @ApiProperty({
    description: 'Array of classes to create',
    type: [CreateClassDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateClassDto)
  data: CreateClassDto[];
}
