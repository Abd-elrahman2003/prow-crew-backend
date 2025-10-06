import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateStudentGradeDto,
  UpdateStudentGradeDto,
  StudentGradeQueryDto,
} from './dto';
import { Grade } from '@prisma/client';

@Injectable()
export class GradesService {
  constructor(private prisma: PrismaService) {}

  // Get all available grade values (enum)
  async getAvailableGrades(): Promise<Grade[]> {
    return Object.values(Grade);
  }

  // Get all student grades for a user with pagination
  async findAll(userId: number, query: StudentGradeQueryDto) {
    const { page = 1, limit = 10, studentId, grade, classId } = query;
    const skip = (page - 1) * limit;

    // Build where clause to filter by user's grades directly
    const where: any = {
      userId,
    };

    if (studentId) {
      where.studentId = studentId;
    }

    if (grade) {
      where.grade = grade;
    }

    if (classId) {
      where.classId = classId;
    }

    const [studentGrades, total] = await Promise.all([
      await this.prisma.studentGrade.findMany({
        where,
        skip,
        take: limit,
        include: {
          student: true,
          class: true,
        },
        orderBy: [{ student: { name: 'asc' } }, { grade: 'asc' }],
      }),
      await this.prisma.studentGrade.count({ where }),
    ]);

    return {
      data: studentGrades,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  // Get a specific student grade
  async findOne(userId: number, id: number) {
    return await this.prisma.studentGrade.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        student: true,
        class: true,
      },
    });
  }

  // Get all grades for a specific student
  async findByStudent(userId: number, studentId: number) {
    // Verify student belongs to user
    const student = await this.prisma.student.findFirst({
      where: { id: studentId, userId },
    });
    if (!student) {
      throw new Error('Student not found');
    }

    return await this.prisma.studentGrade.findMany({
      where: {
        studentId,
        userId,
      },
      include: {
        student: true,
        class: true,
      },
      orderBy: { grade: 'asc' },
    });
  }

  async createMany(
    userId: number,
    createStudentGradeDto: CreateStudentGradeDto[],
  ) {
    return await this.prisma.studentGrade.createMany({
      data: createStudentGradeDto.map((grade) => ({
        ...grade,
        userId,
      })),
    });
  }

  // Create a new student grade
  async create(userId: number, createStudentGradeDto: CreateStudentGradeDto) {
    // Verify student belongs to user
    const student = await this.prisma.student.findFirst({
      where: { id: createStudentGradeDto.studentId, userId },
    });
    if (!student) {
      throw new Error('Student not found');
    }

    // Verify class belongs to user
    const classEntity = await this.prisma.class.findFirst({
      where: { id: createStudentGradeDto.classId, userId },
    });
    if (!classEntity) {
      throw new Error('Class not found');
    }

    // Verify student is enrolled in the class
    const enrollment = await this.prisma.studentClass.findUnique({
      where: {
        studentId_classId: {
          studentId: createStudentGradeDto.studentId,
          classId: createStudentGradeDto.classId,
        },
      },
    });
    if (!enrollment) {
      throw new Error('Student is not enrolled in this class');
    }

    return await this.prisma.studentGrade.create({
      data: {
        ...createStudentGradeDto,
        userId,
      },
      include: {
        student: true,
        class: true,
      },
    });
  }

  // Update a student grade
  async update(
    userId: number,
    id: number,
    updateStudentGradeDto: UpdateStudentGradeDto,
  ) {
    const studentGrade = await this.findOne(userId, id);
    if (!studentGrade) {
      throw new Error('Student grade not found');
    }

    // If updating studentId, verify the new student belongs to user
    if (updateStudentGradeDto.studentId) {
      const student = await this.prisma.student.findFirst({
        where: { id: updateStudentGradeDto.studentId, userId },
      });
      if (!student) {
        throw new Error('Student not found');
      }
    }

    // If updating classId, verify the new class belongs to user
    if (updateStudentGradeDto.classId) {
      const classEntity = await this.prisma.class.findFirst({
        where: { id: updateStudentGradeDto.classId, userId },
      });
      if (!classEntity) {
        throw new Error('Class not found');
      }

      // Verify student is enrolled in the new class
      const studentId =
        updateStudentGradeDto.studentId || studentGrade.studentId;
      const enrollment = await this.prisma.studentClass.findUnique({
        where: {
          studentId_classId: {
            studentId,
            classId: updateStudentGradeDto.classId,
          },
        },
      });
      if (!enrollment) {
        throw new Error('Student is not enrolled in this class');
      }
    }

    return await this.prisma.studentGrade.update({
      where: { id },
      data: updateStudentGradeDto,
      include: {
        student: true,
        class: true,
      },
    });
  }

  // Remove a student grade
  async remove(userId: number, id: number) {
    const studentGrade = await this.findOne(userId, id);
    if (!studentGrade) {
      throw new Error('Student grade not found');
    }

    return await this.prisma.studentGrade.delete({
      where: { id },
    });
  }

  // Get grade statistics for a user's students
  async getGradeStatistics(userId: number) {
    const stats = await this.prisma.studentGrade.groupBy({
      by: ['grade'],
      where: {
        userId,
      },
      _count: {
        grade: true,
      },
    });

    return stats.reduce(
      (acc, stat) => {
        acc[stat.grade] = stat._count.grade;
        return acc;
      },
      {} as Record<Grade, number>,
    );
  }

  // Get grades by class for a user
  async findByClass(userId: number, classId: number) {
    // Verify class belongs to user
    const classEntity = await this.prisma.class.findFirst({
      where: { id: classId, userId },
    });
    if (!classEntity) {
      throw new Error('Class not found');
    }

    return await this.prisma.studentGrade.findMany({
      where: {
        classId,
        userId,
      },
      include: {
        student: true,
        class: true,
      },
      orderBy: [{ student: { name: 'asc' } }, { grade: 'asc' }],
    });
  }
}
