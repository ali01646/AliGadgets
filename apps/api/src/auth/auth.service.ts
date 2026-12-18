import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import {
  SessionUserDto,
  StaffProfileDto,
  toSessionUser,
  toStaffProfile,
} from '../common/mappers';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePasswordDto, LoginDto } from './dto/auth.dto';

export interface AuthSessionResponse {
  user: SessionUserDto;
  profile: StaffProfileDto;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<{
    accessToken: string;
    user: SessionUserDto;
    profile: StaffProfileDto;
  }> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    if (!user.active) {
      throw new ForbiddenException(
        'This staff account has been suspended. Contact a Super Admin.',
      );
    }

    const passwordOk = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordOk) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: toSessionUser(user),
      profile: toStaffProfile(user),
    };
  }

  me(user: User): AuthSessionResponse {
    return { user: toSessionUser(user), profile: toStaffProfile(user) };
  }

  async changePassword(user: User, dto: ChangePasswordDto): Promise<void> {
    const passwordOk = await bcrypt.compare(
      dto.currentPassword,
      user.passwordHash,
    );
    if (!passwordOk) {
      throw new UnauthorizedException('Current password is incorrect.');
    }
    if (dto.newPassword.length < 8 || !/[A-Za-z]/.test(dto.newPassword) || !/\d/.test(dto.newPassword)) {
      throw new ForbiddenException(
        'New password must be at least 8 characters and include a letter and a number.',
      );
    }
    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
  }
}
