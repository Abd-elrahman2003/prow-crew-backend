import { Module } from '@nestjs/common';
import { ExcelReaderService } from './excel-reader.service';
import { ExcelController } from './excel-reader.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { UsersModule } from 'src/users/users.module';
import { StudentsModule } from 'src/students/students.module';
import { GradesModule } from 'src/grades/grades.module';
import { ClassesModule } from 'src/classes/classes.module';

@Module({
  controllers: [ExcelController],
  providers: [ExcelReaderService],
  imports: [
    PrismaModule,
    UsersModule,
    StudentsModule,
    GradesModule,
    ClassesModule,
  ],
})
export class ExcelReaderModule {}
