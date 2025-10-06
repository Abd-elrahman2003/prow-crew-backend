import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateStudentDto {
  @ApiProperty({
    description: 'Student name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Student ID number (unique per user)',
    example: 'ST001',
  })
  @IsString()
  @IsNotEmpty()
  idNumber: string;
}

export class CreateManyStudentsDto {
  @ApiProperty({
    description: 'Array of students to create',
    type: [CreateStudentDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStudentDto)
  data: CreateStudentDto[];
}
