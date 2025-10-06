import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtPayload } from './strategy/jwt.strategy';
import { SignUpDto, SignInDto, AuthResponseDto, UserResponseDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
  ) {}

  async validateUser(id: number): Promise<User | null> {
    const user = await this.prismaService.user.findUnique({
      where: { id },
    });
    return user;
  }

  async signUp(signUpDto: SignUpDto): Promise<AuthResponseDto> {
    const { email, password } = signUpDto;

    // Check if user already exists
    const existingUser = await this.prismaService.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    try {
      // Create new user
      const user = await this.prismaService.user.create({
        data: {
          email,
          password: hashedPassword,
        },
        select: {
          id: true,
          email: true,
        },
      });

      // Generate JWT token
      const accessToken = await this.generateToken(user.id, user.email);

      return {
        accessToken,
        tokenType: 'Bearer',
        expiresIn: this.getTokenExpirationSeconds(),
        user: {
          id: user.id,
          email: user.email,
        },
      };
    } catch (error) {
      throw new BadRequestException('Failed to create user account');
    }
  }

  async signIn(signInDto: SignInDto): Promise<AuthResponseDto> {
    const { email, password } = signInDto;

    // Find user by email
    const user = await this.prismaService.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const accessToken = await this.generateToken(user.id, user.email);

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.getTokenExpirationSeconds(),
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }

  async getProfile(userId: number): Promise<UserResponseDto> {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  async generateToken(userId: number, email?: string): Promise<string> {
    const payload: JwtPayload = { sub: userId, email };
    return this.jwtService.sign(payload);
  }

  private getTokenExpirationSeconds(): number {
    return 7 * 24 * 60 * 60;
  }
}
