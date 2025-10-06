import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsInt,
  IsEnum,
  IsString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Grade } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateStudentGradeDto {
  @ApiProperty({
    description: 'Student ID',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  studentId: number;

  @ApiProperty({
    description: 'Grade value',
    enum: Grade,
    example: Grade.A,
  })
  @IsEnum(Grade)
  @IsNotEmpty()
  grade: Grade;

  @ApiProperty({
    description: 'Class ID',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  classId: number;
}

export class CreateExcelUploadDto {
  @ApiProperty({
    description: 'Excel file URL',
    type: [CreateStudentGradeDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStudentGradeDto)
  data: CreateStudentGradeDto[];
}
