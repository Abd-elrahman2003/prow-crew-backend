import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { BulkUploadService } from './bulk-upload.service';
import { CreateBulkUploadDto, BulkUploadResultDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Bulk Upload')
@Controller('bulk-upload')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, ThrottlerGuard)
export class BulkUploadController {
  constructor(private readonly bulkUploadService: BulkUploadService) {}

  @Post()
  @Throttle({ bulk: { limit: 3, ttl: 60000 } }) // 3 requests per minute
  @ApiOperation({
    summary: 'Bulk upload students, classes, and grades',
    description: `
    Bulk upload data containing student names, student IDs, class names, and grades.
    - Creates students if they don't exist
    - Creates classes if they don't exist  
    - Enrolls students in classes automatically
    - Creates grades for students in specific classes
    - Handles duplicates gracefully
    - Rate limited: 3 uploads per minute per user
    `,
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bulk upload processed successfully',
    type: BulkUploadResultDto,
  })
  @ApiResponse({
    status: HttpStatus.TOO_MANY_REQUESTS,
    description: 'Rate limit exceeded - maximum 3 uploads per minute',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async uploadBulkData(
    @Request() req,
    @Body() createBulkUploadDto: CreateBulkUploadDto,
  ): Promise<BulkUploadResultDto> {
    return await this.bulkUploadService.processBulkUpload(
      req.user.id,
      createBulkUploadDto.data,
    );
  }
}
