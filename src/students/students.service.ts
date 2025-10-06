import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto, UpdateStudentDto, StudentQueryDto } from './dto';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number, query: StudentQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { idNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [students, total] = await Promise.all([
      await this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        include: {
          StudentClass: {
            include: {
              class: {
                include: {
                  studentGrade: true,
                },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
      }),
      await this.prisma.student.count({ where }),
    ]);

    return {
      data: students,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async findOne(userId: number, id: number) {
    return await this.prisma.student.findFirst({
      where: { id, userId },
      include: {
        StudentClass: {
          include: {
            class: {
              include: {
                studentGrade: true,
              },
            },
          },
        },
      },
    });
  }

  async createMany(userId: number, createStudentsDto: CreateStudentDto[]) {
    // Check for duplicate idNumbers within the batch
    const idNumbers = createStudentsDto.map((dto) => dto.idNumber);
    const duplicatesInBatch = idNumbers.filter(
      (item, index) => idNumbers.indexOf(item) !== index,
    );
    if (duplicatesInBatch.length > 0) {
      throw new Error(
        `Duplicate ID numbers in batch: ${duplicatesInBatch.join(', ')}`,
      );
    }

    // Check for existing students with these idNumbers
    const existingStudents = await this.prisma.student.findMany({
      where: {
        idNumber: { in: idNumbers },
        userId,
      },
    });

    if (existingStudents.length > 0) {
      const existingIdNumbers = existingStudents.map((s) => s.idNumber);
      throw new Error(
        `Students with these ID numbers already exist: ${existingIdNumbers.join(', ')}`,
      );
    }

    return await this.prisma.student.createMany({
      data: createStudentsDto.map((student) => ({
        ...student,
        userId,
      })),
    });
  }

  async create(userId: number, createStudentDto: CreateStudentDto) {
    const existingStudent = await this.prisma.student.findFirst({
      where: {
        idNumber: createStudentDto.idNumber,
        userId,
      },
    });

    if (existingStudent) {
      throw new Error('Student with this ID number already exists');
    }

    return await this.prisma.student.create({
      data: {
        ...createStudentDto,
        userId,
      },
      include: {
        StudentClass: {
          include: {
            class: {
              include: {
                studentGrade: true,
              },
            },
          },
        },
      },
    });
  }

  async update(userId: number, id: number, updateStudentDto: UpdateStudentDto) {
    const student = await this.findOne(userId, id);
    if (!student) {
      throw new Error('Student not found');
    }

    if (
      updateStudentDto.idNumber &&
      updateStudentDto.idNumber !== student.idNumber
    ) {
      const existingStudent = await this.prisma.student.findFirst({
        where: {
          idNumber: updateStudentDto.idNumber,
          userId,
          id: { not: id },
        },
      });

      if (existingStudent) {
        throw new Error('Student with this ID number already exists');
      }
    }

    return await this.prisma.student.update({
      where: { id },
      data: updateStudentDto,
      include: {
        StudentClass: {
          include: {
            class: {
              include: {
                studentGrade: true,
              },
            },
          },
        },
      },
    });
  }

  async remove(userId: number, id: number) {
    const student = await this.findOne(userId, id);
    if (!student) {
      throw new Error('Student not found');
    }

    return await this.prisma.student.delete({
      where: { id },
    });
  }
}
