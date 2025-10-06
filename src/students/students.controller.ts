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
import { StudentsService } from './students.service';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentQueryDto,
  CreateManyStudentsDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Students')
@Controller('students')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all students with pagination and search' })
  @ApiResponse({ status: 200, description: 'Students retrieved successfully' })
  async findAll(@Request() req, @Query() query: StudentQueryDto) {
    return this.studentsService.findAll(req.user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a student by ID' })
  @ApiResponse({ status: 200, description: 'Student retrieved successfully' })
  async findOne(@Request() req, @Param('id') id: string) {
    return this.studentsService.findOne(req.user.id, +id);
  }

  @Post()
  @ApiOperation({ summary: 'Create many students' })
  @ApiResponse({ status: 201, description: 'Students created successfully' })
  async createMany(
    @Request() req,
    @Body() createManyStudentsDto: CreateManyStudentsDto,
  ) {
    return this.studentsService.createMany(
      req.user.id,
      createManyStudentsDto.data,
    );
  }

  @Post()
  @ApiOperation({ summary: 'Create a new student' })
  @ApiResponse({ status: 201, description: 'Student created successfully' })
  async create(@Request() req, @Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(req.user.id, createStudentDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a student' })
  @ApiResponse({ status: 200, description: 'Student updated successfully' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(req.user.id, +id, updateStudentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a student' })
  @ApiResponse({ status: 200, description: 'Student deleted successfully' })
  async remove(@Request() req, @Param('id') id: string) {
    return this.studentsService.remove(req.user.id, +id);
  }
}
