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
import { ClassesService } from './classes.service';
import {
  CreateClassDto,
  UpdateClassDto,
  ClassQueryDto,
  CreateManyClassesDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Classes')
@Controller('classes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @ApiOperation({ summary: 'Create many classes' })
  @ApiResponse({ status: 201, description: 'Classes created successfully' })
  async createMany(
    @Request() req,
    @Body() createManyClassesDto: CreateManyClassesDto,
  ) {
    return this.classesService.createMany(
      req.user.id,
      createManyClassesDto.data,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all classes with pagination and search' })
  @ApiResponse({ status: 200, description: 'Classes retrieved successfully' })
  async findAll(@Request() req, @Query() query: ClassQueryDto) {
    return this.classesService.findAll(req.user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a class by ID' })
  @ApiResponse({ status: 200, description: 'Class retrieved successfully' })
  async findOne(@Request() req, @Param('id') id: string) {
    return this.classesService.findOne(req.user.id, +id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a class' })
  @ApiResponse({ status: 200, description: 'Class updated successfully' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateClassDto: UpdateClassDto,
  ) {
    return this.classesService.update(req.user.id, +id, updateClassDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a class' })
  @ApiResponse({ status: 200, description: 'Class deleted successfully' })
  async remove(@Request() req, @Param('id') id: string) {
    return this.classesService.remove(req.user.id, +id);
  }

  @Post(':id/students/:studentId')
  @ApiOperation({ summary: 'Add student to class' })
  @ApiResponse({
    status: 200,
    description: 'Student added to class successfully',
  })
  async addStudent(
    @Request() req,
    @Param('id') id: string,
    @Param('studentId') studentId: string,
  ) {
    return this.classesService.addStudent(req.user.id, +id, +studentId);
  }

  @Delete(':id/students/:studentId')
  @ApiOperation({ summary: 'Remove student from class' })
  @ApiResponse({
    status: 200,
    description: 'Student removed from class successfully',
  })
  async removeStudent(
    @Request() req,
    @Param('id') id: string,
    @Param('studentId') studentId: string,
  ) {
    return this.classesService.removeStudent(req.user.id, +id, +studentId);
  }
}
