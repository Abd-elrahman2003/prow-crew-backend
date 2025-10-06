import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClassDto, UpdateClassDto, ClassQueryDto } from './dto';

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: number, query: ClassQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [classes, total] = await Promise.all([
      await this.prisma.class.findMany({
        where,
        skip,
        take: limit,
        include: {
          StudentClass: {
            include: {
              student: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      }),
      await this.prisma.class.count({ where }),
    ]);

    return {
      data: classes,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }

  async findOne(userId: number, id: number) {
    return await this.prisma.class.findFirst({
      where: { id, userId },
      include: {
        StudentClass: {
          include: {
            student: true,
          },
        },
      },
    });
  }

  async createMany(userId: number, createClassesDto: CreateClassDto[]) {
    // Check for duplicate class names within the batch
    const names = createClassesDto.map((dto) => dto.name);
    const duplicatesInBatch = names.filter(
      (item, index) => names.indexOf(item) !== index,
    );
    if (duplicatesInBatch.length > 0) {
      throw new Error(
        `Duplicate class names in batch: ${duplicatesInBatch.join(', ')}`,
      );
    }

    // Check for existing classes with these names
    const existingClasses = await this.prisma.class.findMany({
      where: {
        name: { in: names },
        userId,
      },
    });

    if (existingClasses.length > 0) {
      const existingNames = existingClasses.map((c) => c.name);
      throw new Error(
        `Classes with these names already exist: ${existingNames.join(', ')}`,
      );
    }

    return await this.prisma.class.createMany({
      data: createClassesDto.map((classDto) => ({
        ...classDto,
        userId,
      })),
    });
  }

  async create(userId: number, createClassDto: CreateClassDto) {
    return await this.prisma.class.create({
      data: {
        name: createClassDto.name,
        userId,
      },
      include: {
        StudentClass: {
          include: {
            student: true,
          },
        },
      },
    });
  }

  async update(userId: number, id: number, updateClassDto: UpdateClassDto) {
    const classEntity = await this.findOne(userId, id);
    if (!classEntity) {
      throw new Error('Class not found');
    }

    return await this.prisma.class.update({
      where: { id },
      data: { name: updateClassDto.name },
      include: {
        StudentClass: {
          include: {
            student: true,
          },
        },
      },
    });
  }

  async remove(userId: number, id: number) {
    const classEntity = await this.findOne(userId, id);
    if (!classEntity) {
      throw new Error('Class not found');
    }

    return await this.prisma.class.delete({
      where: { id },
    });
  }

  async addStudent(userId: number, classId: number, studentId: number) {
    const classEntity = await this.findOne(userId, classId);
    if (!classEntity) {
      throw new Error('Class not found');
    }

    const student = await this.prisma.student.findFirst({
      where: { id: studentId, userId },
    });
    if (!student) {
      throw new Error('Student not found');
    }

    // Check if student is already in the class
    const existingRelation = await this.prisma.studentClass.findUnique({
      where: { studentId_classId: { studentId, classId } },
    });
    if (existingRelation) {
      throw new Error('Student is already in this class');
    }

    await this.prisma.studentClass.create({
      data: {
        studentId,
        classId,
      },
    });

    return await this.findOne(userId, classId);
  }

  async removeStudent(userId: number, classId: number, studentId: number) {
    const classEntity = await this.findOne(userId, classId);
    if (!classEntity) {
      throw new Error('Class not found');
    }

    const relation = await this.prisma.studentClass.findUnique({
      where: { studentId_classId: { studentId, classId } },
    });
    if (!relation) {
      throw new Error('Student is not in this class');
    }

    await this.prisma.studentClass.delete({
      where: { studentId_classId: { studentId, classId } },
    });

    return await this.findOne(userId, classId);
  }
}
