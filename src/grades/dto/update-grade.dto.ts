import { PartialType } from '@nestjs/swagger';
import { CreateStudentGradeDto } from './create-grade.dto';

export class UpdateStudentGradeDto extends PartialType(CreateStudentGradeDto) {}
