import { Injectable, Logger } from '@nestjs/common';
import { Class, Grade, Prisma, Student } from '@prisma/client';
import axios from 'axios';
import * as ExcelJS from 'exceljs';
import { ClassesService } from 'src/classes/classes.service';
import { GradesService } from 'src/grades/grades.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { StudentsService } from 'src/students/students.service';
import { UsersService } from 'src/users/users.service';

interface StudentRow {
  studentIdNumber: string;
  studentName: string;
  grade: string;
  className: string;
}

interface StreamOptions {
  sheetName?: string;
  skipHeader?: boolean;
  studentIdNumberColumnName: string;
  studentNameColumnName: string;
  gradeColumnName: string;
  classNameColumnName: string;
}

@Injectable()
export class ExcelReaderService {
//   private readonly logger = new Logger(ExcelReaderService.name);
//   constructor(
//     private readonly prisma: PrismaService,
//     private readonly usersService: UsersService,
//     private readonly studentsService: StudentsService,
//     private readonly gradesService: GradesService,
//     private readonly classesService: ClassesService,
//   ) {}
//   async streamAndProcess(url: string, opts: StreamOptions, userId: number) {
//     const response = await axios.get(url, {
//       responseType: 'stream',
//       timeout: 0,
//     });

//     const grades = await this.prisma.grade.findMany({ where: { userId } });
//     const classes = await this.prisma.class.findMany({
//       where: { userId },
//       include: {
//         grade: true,
//       },
//     });
//     const students = await this.prisma.student.findMany({ where: { userId } });

//     const reader = new ExcelJS.stream.xlsx.WorkbookReader(response.data, {
//       entries: 'emit',
//       sharedStrings: 'cache',
//       hyperlinks: 'ignore',
//       worksheets: 'emit',
//       styles: 'ignore',
//     });

//     let processed = 0;
//     let metaIndexes: Record<keyof StudentRow, number> = {
//       studentIdNumber: -1,
//       studentName: -1,
//       grade: -1,
//       className: -1,
//     };

//     let rowResponse: {
//       studentsToCreate: { name: string; idNumber: string; userId: number }[];
//       gradesToCreate: { name: string; userId: number }[];
//       classesToCreate: { name: string; grade: string; userId: number }[];
//     }[] = [];
//     try {
//       for await (const worksheetReader of reader) {
//         let isFirstRow = true;

//         for await (const row of worksheetReader) {
//           const values = Array.isArray(row.values)
//             ? row.values.slice(1)
//             : [row.values];

//           if (opts.skipHeader && isFirstRow) {
//             isFirstRow = false;
//             values.forEach((cellValue, index) => {
//               const cell = String(cellValue).trim().toLowerCase();

//               if (cell == opts.studentIdNumberColumnName.toLowerCase()) {
//                 metaIndexes.studentIdNumber = index;
//               }
//               if (cell == opts.studentNameColumnName.toLowerCase()) {
//                 metaIndexes.studentName = index;
//               }
//               if (cell == opts.gradeColumnName.toLowerCase()) {
//                 metaIndexes.grade = index;
//               }
//               if (cell == opts.classNameColumnName.toLowerCase()) {
//                 metaIndexes.className = index;
//               }
//             });

//             const missing = Object.entries(metaIndexes)
//               .filter(([, i]) => i === -1)
//               .map(([key]) => key);
//             if (missing.length) {
//               throw new Error(`Missing columns: ${missing.join(', ')}`);
//             }

//             continue;
//           }

//           isFirstRow = false;

//           const rowData: StudentRow = {
//             studentIdNumber: String(values[metaIndexes.studentIdNumber] ?? ''),
//             studentName: String(values[metaIndexes.studentName] ?? '')
//               .trim()
//               .toLowerCase(),
//             grade: String(values[metaIndexes.grade] ?? '')
//               .trim()
//               .toLowerCase(),
//             className: String(values[metaIndexes.className] ?? '')
//               .trim()
//               .toLowerCase(),
//           };

//           let result = await this.onRow(
//             rowData as StudentRow,
//             grades,
//             classes,
//             students,
//             userId,
//           );
//           rowResponse.push(result);
//           processed++;
//         }
//       }

//       await this.prisma.$transaction(async (tx) => {
//         await tx.grade.createMany({
//           data: rowResponse.flatMap((row) => row.gradesToCreate),
//         });
//         await tx.student.createManyAndReturn({
//           data: rowResponse.flatMap((row) => row.studentsToCreate),
//         });

//         let students = await tx.student.findMany({
//           where: {
//             userId,
//           },
//         });

//         let grades = await tx.grade.findMany({
//           where: {
//             userId,
//           },
//         });

//         await this.createClasses(
//           rowResponse.flatMap((row) => row.classesToCreate),
//           grades,
//           tx,
//         );
//       });

//       this.logger.log(`✅ Processed ${processed} rows successfully.`);
//       return { processed };
//     } catch (error) {
//       this.logger.error('❌ Error while streaming Excel:', error.message);
//       throw error;
//     }
//   }

//   async onRow(
//     rowValues: {
//       studentIdNumber: string;
//       studentName: string;
//       grade: string;
//       className: string;
//     },
//     grades: Grade[],
//     classes: (Class & { grade: Grade })[],
//     students: Student[],
//     userId: number,
//   ): Promise<{
//     studentsToCreate: { name: string; idNumber: string; userId: number }[];
//     gradesToCreate: { name: string; userId: number }[];
//     classesToCreate: { name: string; grade: string; userId: number }[];
//   }> {
//     let gradesToCreate: { name: string; userId: number }[] = [];
//     let classesToCreate: { name: string; grade: string; userId: number }[] = [];
//     let studentsToCreate: { name: string; idNumber: string; userId: number }[] =
//       [];

//     const grade = grades.find((grade) => grade.name == rowValues.grade);
//     const classEntity = classes.find(
//       (classEntity) =>
//         classEntity.name == rowValues.className &&
//         classEntity.grade.name == rowValues.grade,
//     );
//     const student = students.find(
//       (student) => student.idNumber == rowValues.studentIdNumber,
//     );

//     if (!grade) {
//       gradesToCreate.push({ name: rowValues.grade, userId });
//     }
//     if (!classEntity) {
//       classesToCreate.push({
//         name: rowValues.className,
//         grade: rowValues.grade,
//         userId,
//       });
//     }
//     if (!student) {
//       studentsToCreate.push({
//         name: rowValues.studentName,
//         idNumber: rowValues.studentIdNumber,
//         userId,
//       });
//     }

//     return {
//       studentsToCreate,
//       gradesToCreate,
//       classesToCreate,
//     };
//   }

//   async createClasses(
//     classesToCreate: { name: string; grade: string; userId: number }[],
//     grades: Grade[],
//     tx: Prisma.TransactionClient,
//   ) {
//     return await tx.class.createMany({
//       data: classesToCreate.map((classToCreate) => {
//         const grade = grades.find(
//           (grade) => grade.name == classToCreate.grade,
//         )!;
//         return {
//           name: classToCreate.name,
//           userId: classToCreate.userId,
//           gradeId: grade.id,
//         };
//       }),
//     });
//   }

// //   async createStudentClasses(
// //     students:Student[],
// //     classes:Class[],
// //     data:{}
// //     tx: Prisma.TransactionClient,
// //   ) {
// //     return await tx.studentClass.createMany({
// //       data: students.map((student) => ({
// //         studentId: student.id,
// //         classId: classes.find((classEntity) => classEntity.name == student.className && classEntity.grade.name == student.grade)?.id,
// //       })),
// //     });
// //   }
}
