import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsArray,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Grade } from '@prisma/client';

export class BulkUploadRowDto {
  @ApiProperty({
    description: 'Student name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  studentName: string;

  @ApiProperty({
    description: 'Student ID number',
    example: 'ST001',
  })
  @IsString()
  @IsNotEmpty()
  studentNumberId: string;

  @ApiProperty({
    description: 'Class name',
    example: 'Mathematics 101',
  })
  @IsString()
  @IsNotEmpty()
  className: string;

  @ApiProperty({
    description: 'Grade value',
    enum: Grade,
    example: Grade.A,
  })
  @IsEnum(Grade)
  @IsNotEmpty()
  grade: Grade;
}

export class CreateBulkUploadDto {
  @ApiProperty({
    description: 'Array of bulk upload data rows',
    type: [BulkUploadRowDto],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BulkUploadRowDto)
  data: BulkUploadRowDto[];
}

export class BulkUploadResultDto {
  @ApiProperty({ description: 'Number of records processed' })
  totalProcessed: number;

  @ApiProperty({ description: 'Number of students created' })
  studentsCreated: number;

  @ApiProperty({ description: 'Number of classes created' })
  classesCreated: number;

  @ApiProperty({ description: 'Number of grades created' })
  gradesCreated: number;

  @ApiProperty({ description: 'Number of records skipped due to duplicates' })
  duplicatesSkipped: number;

  @ApiProperty({
    description: 'List of any errors encountered',
    type: [String],
  })
  errors: string[];

  @ApiProperty({ description: 'Processing details', type: [String] })
  details: string[];
}
