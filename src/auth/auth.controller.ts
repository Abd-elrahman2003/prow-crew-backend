import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import {
  SignUpDto,
  SignInDto,
  AuthResponseDto,
  UserResponseDto,
  AuthErrorResponseDto,
  Public,
} from './dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('signup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Creates a new user account with email, password, and full name',
  })
  @ApiBody({ type: SignUpDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User successfully created and authenticated',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'User with this email already exists',
    type: AuthErrorResponseDto,
    example: {
      statusCode: 409,
      message: 'User with this email already exists',
      error: 'Conflict',
      timestamp: '2023-10-05T12:00:00.000Z',
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error or account creation failed',
    type: AuthErrorResponseDto,
    example: {
      statusCode: 400,
      message: [
        'email must be a valid email address',
        'password must be at least 8 characters long',
        'password must contain at least one letter, one number, and one special character',
      ],
      error: 'Bad Request',
      timestamp: '2023-10-05T12:00:00.000Z',
    },
  })
  async signUp(@Body() signUpDto: SignUpDto): Promise<AuthResponseDto> {
    return this.authService.signUp(signUpDto);
  }

  @Public()
  @Post('signin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Authenticate user',
    description:
      'Authenticates user with email and password, returns JWT token',
  })
  @ApiBody({ type: SignInDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User successfully authenticated',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials',
    type: AuthErrorResponseDto,
    example: {
      statusCode: 401,
      message: 'Invalid email or password',
      error: 'Unauthorized',
      timestamp: '2023-10-05T12:00:00.000Z',
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation error',
    type: AuthErrorResponseDto,
    example: {
      statusCode: 400,
      message: ['email must be a valid email address', 'password is required'],
      error: 'Bad Request',
      timestamp: '2023-10-05T12:00:00.000Z',
    },
  })
  async signIn(@Body() signInDto: SignInDto): Promise<AuthResponseDto> {
    return this.authService.signIn(signInDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get user profile',
    description: 'Returns the authenticated user profile information',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Profile retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token',
    type: AuthErrorResponseDto,
    example: {
      statusCode: 401,
      message: 'Invalid or missing token',
      error: 'Unauthorized',
      timestamp: '2023-10-05T12:00:00.000Z',
    },
  })
  async getProfile(@Request() req): Promise<UserResponseDto> {
    return this.authService.getProfile(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user info',
    description: 'Returns current authenticated user information from token',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Current user info retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid or missing token',
    type: AuthErrorResponseDto,
  })
  getCurrentUser(@Request() req): UserResponseDto {
    return {
      id: req.user.id,
      email: req.user.email,
    };
  }
}
