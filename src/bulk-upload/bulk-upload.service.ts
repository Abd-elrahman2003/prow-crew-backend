import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BulkUploadRowDto, BulkUploadResultDto } from './dto';
import { Grade } from '@prisma/client';

interface ProcessingContext {
  userId: number;
  existingStudents: Map<string, number>;
  existingClasses: Map<string, number>;
  existingGrades: Set<string>;
  existingEnrollments: Set<string>;
  createdStudents: Map<string, number>;
  createdClasses: Map<string, number>;
  result: BulkUploadResultDto;
}

@Injectable()
export class BulkUploadService {
  constructor(private prisma: PrismaService) {}

  async processBulkUpload(
    userId: number,
    data: BulkUploadRowDto[],
  ): Promise<BulkUploadResultDto> {
    const context: ProcessingContext = {
      userId,
      existingStudents: new Map(),
      existingClasses: new Map(),
      existingGrades: new Set(),
      existingEnrollments: new Set(),
      createdStudents: new Map(),
      createdClasses: new Map(),
      result: {
        totalProcessed: data.length,
        studentsCreated: 0,
        classesCreated: 0,
        gradesCreated: 0,
        duplicatesSkipped: 0,
        errors: [],
        details: [],
      },
    };

    await this.loadExistingData(context, data);

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        await this.processRow(context, row, i + 1);
      } catch (error) {
        context.result.errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    return context.result;
  }

  private async loadExistingData(
    context: ProcessingContext,
    data: BulkUploadRowDto[],
  ): Promise<void> {
    const studentIds = [...new Set(data.map((row) => row.studentNumberId))];
    const classNames = [...new Set(data.map((row) => row.className))];

    const existingStudents = await this.prisma.student.findMany({
      where: {
        userId: context.userId,
        idNumber: { in: studentIds },
      },
    });

    existingStudents.forEach((student) => {
      context.existingStudents.set(student.idNumber, student.id);
    });

    const existingClasses = await this.prisma.class.findMany({
      where: {
        userId: context.userId,
        name: { in: classNames },
      },
    });

    existingClasses.forEach((cls) => {
      context.existingClasses.set(cls.name, cls.id);
    });

    const studentClassIds = existingStudents.map((s) => s.id);
    const classIds = existingClasses.map((c) => c.id);

    if (studentClassIds.length > 0 && classIds.length > 0) {
      const existingEnrollments = await this.prisma.studentClass.findMany({
        where: {
          studentId: { in: studentClassIds },
          classId: { in: classIds },
        },
      });

      existingEnrollments.forEach((enrollment) => {
        context.existingEnrollments.add(
          `${enrollment.studentId}:${enrollment.classId}`,
        );
      });

      const existingGrades = await this.prisma.studentGrade.findMany({
        where: {
          userId: context.userId,
          studentId: { in: studentClassIds },
          classId: { in: classIds },
        },
      });

      existingGrades.forEach((grade) => {
        context.existingGrades.add(
          `${grade.studentId}:${grade.classId}:${grade.grade}`,
        );
      });
    }
  }

  private async processRow(
    context: ProcessingContext,
    row: BulkUploadRowDto,
    rowNumber: number,
  ): Promise<void> {
    const studentId = await this.getOrCreateStudent(context, row);
    const classId = await this.getOrCreateClass(context, row);
    await this.ensureStudentEnrollment(context, studentId, classId);
    await this.createGradeIfNotExists(
      context,
      studentId,
      classId,
      row.grade,
      rowNumber,
    );
  }

  private async getOrCreateStudent(
    context: ProcessingContext,
    row: BulkUploadRowDto,
  ): Promise<number> {
    if (context.existingStudents.has(row.studentNumberId)) {
      return context.existingStudents.get(row.studentNumberId)!;
    }

    if (context.createdStudents.has(row.studentNumberId)) {
      return context.createdStudents.get(row.studentNumberId)!;
    }

    const student = await this.prisma.student.create({
      data: {
        name: row.studentName,
        idNumber: row.studentNumberId,
        userId: context.userId,
      },
    });

    context.createdStudents.set(row.studentNumberId, student.id);
    context.result.studentsCreated++;
    context.result.details.push(
      `Created student: ${row.studentName} (${row.studentNumberId})`,
    );

    return student.id;
  }

  private async getOrCreateClass(
    context: ProcessingContext,
    row: BulkUploadRowDto,
  ): Promise<number> {
    if (context.existingClasses.has(row.className)) {
      return context.existingClasses.get(row.className)!;
    }

    if (context.createdClasses.has(row.className)) {
      return context.createdClasses.get(row.className)!;
    }

    const cls = await this.prisma.class.create({
      data: {
        name: row.className,
        userId: context.userId,
      },
    });

    context.createdClasses.set(row.className, cls.id);
    context.result.classesCreated++;
    context.result.details.push(`Created class: ${row.className}`);

    return cls.id;
  }

  private async ensureStudentEnrollment(
    context: ProcessingContext,
    studentId: number,
    classId: number,
  ): Promise<void> {
    const enrollmentKey = `${studentId}:${classId}`;

    if (context.existingEnrollments.has(enrollmentKey)) {
      return;
    }

    await this.prisma.studentClass.create({
      data: {
        studentId,
        classId,
      },
    });

    context.existingEnrollments.add(enrollmentKey);
    context.result.details.push(
      `Enrolled student ID ${studentId} in class ID ${classId}`,
    );
  }

  private async createGradeIfNotExists(
    context: ProcessingContext,
    studentId: number,
    classId: number,
    grade: Grade,
    rowNumber: number,
  ): Promise<void> {
    const gradeKey = `${studentId}:${classId}:${grade}`;

    if (context.existingGrades.has(gradeKey)) {
      context.result.duplicatesSkipped++;
      context.result.details.push(
        `Row ${rowNumber}: Skipped duplicate grade ${grade} for student ID ${studentId} in class ID ${classId}`,
      );
      return;
    }

    await this.prisma.studentGrade.create({
      data: {
        studentId,
        classId,
        grade,
        userId: context.userId,
      },
    });

    context.existingGrades.add(gradeKey);
    context.result.gradesCreated++;
    context.result.details.push(
      `Row ${rowNumber}: Created grade ${grade} for student ID ${studentId} in class ID ${classId}`,
    );
  }
}
