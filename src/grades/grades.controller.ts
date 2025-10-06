import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { GradesService } from './grades.service';
import {
  CreateStudentGradeDto,
  UpdateStudentGradeDto,
  StudentGradeQueryDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateExcelUploadDto } from './dto/create-grade.dto';

@ApiTags('Grades')
@Controller('grades')
@ApiBearerAuth()
export class GradesController {
  constructor(private readonly gradesService: GradesService) {}

  @Post()
  @ApiOperation({ summary: 'Create many grades' })
  @ApiResponse({ status: 200, description: 'Grades created successfully' })
  async createMany(
    @Request() req,
    @Body() createGradeDto: CreateExcelUploadDto,
  ) {
    return this.gradesService.createMany(req.user.id, createGradeDto.data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all grades with pagination and search' })
  @ApiResponse({ status: 200, description: 'Grades retrieved successfully' })
  async findAll(@Request() req, @Query() query: StudentGradeQueryDto) {
    return this.gradesService.findAll(req.user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a grade by ID' })
  @ApiResponse({ status: 200, description: 'Grade retrieved successfully' })
  async findOne(@Request() req, @Param('id') id: string) {
    return this.gradesService.findOne(req.user.id, +id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a grade' })
  @ApiResponse({ status: 200, description: 'Grade updated successfully' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateGradeDto: UpdateStudentGradeDto,
  ) {
    return this.gradesService.update(req.user.id, +id, updateGradeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a grade' })
  @ApiResponse({ status: 200, description: 'Grade deleted successfully' })
  async remove(@Request() req, @Param('id') id: string) {
    return this.gradesService.remove(req.user.id, +id);
  }
}
