import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, IsBoolean } from 'class-validator';

export class ReadDto {
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  userId: number;
  @ApiProperty({
    description: 'Excel file URL',
    example: 'https://example.com/file.xlsx',
  })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({
    description: 'Grade column name',
    example: 'Grade',
  })
  @IsString()
  @IsNotEmpty()
  gradeColumnName: string;

  @ApiProperty({
    description: 'Class column name',
    example: 'Class',
  })
  @IsString()
  @IsNotEmpty()
  classNameColumnName: string;

  @ApiProperty({
    description: 'Student name column name',
    example: 'Student Name',
  })
  @IsString()
  @IsNotEmpty()
    studentNameColumnName: string;

  @ApiProperty({
    description: 'Student ID number column name',
    example: 'Student ID Number',
  })
  @IsString()
  @IsNotEmpty()
  studentIdNumberColumnName: string;

  @ApiProperty({
    description: 'Sheet name',
    example: 'Sheet1',
  })
  @IsString()
  @IsNotEmpty()
  sheetName: string;

  @ApiProperty({
    description: 'Skip header',
    example: true,
  })
  @IsBoolean()
  @IsNotEmpty()
  skipHeader: boolean;
}
