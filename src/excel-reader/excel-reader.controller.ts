import {
  Body,
  Controller,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ExcelReaderService } from './excel-reader.service';
import { ReadDto } from './dto/read.dto';
import { Request } from 'express';

@Controller('excel')
export class ExcelController {
//   constructor(private readonly excelReader: ExcelReaderService) {}

//   @Post('stream-process')
//   async streamProcess(@Body() dto: ReadDto, @Req() req: Request) {
//     if (!req.user) {
//       throw new UnauthorizedException('User not found');
//     }
//     const result = await this.excelReader.streamAndProcess(
//       dto.url,
//       {
//         sheetName: dto.sheetName,
//         skipHeader: dto.skipHeader,
//         studentIdNumberColumnName: dto.studentIdNumberColumnName,
//         studentNameColumnName: dto.studentNameColumnName,
//         gradeColumnName: dto.gradeColumnName,
//         classNameColumnName: dto.classNameColumnName,
//       },
//       req.user['id'],
//     );

//     return { message: 'processed', processed: result.processed };
//   }
}