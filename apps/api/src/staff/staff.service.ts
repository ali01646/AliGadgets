import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'node:crypto';
import { StaffProfileDto, toStaffProfile } from '../common/mappers';
import { clampStr } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import { SaveStaffDto } from './dto/staff.dto';

const DEFAULT_ROOT_ADMIN_EMAIL = 'alihossen0646@gmail.com';

@Injectable()
export class StaffService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private rootAdminEmail(): string {
    return (
      this.config.get<string>('ADMIN_EMAIL') || DEFAULT_ROOT_ADMIN_EMAIL
    )
      .trim()
      .toLowerCase();
  }

  async list(): Promise<StaffProfileDto[]> {
    const rootEmail = this.rootAdminEmail();
    const users = await this.prisma.user.findMany({
      where: { email: { not: rootEmail } },
      orderBy: [{ createdAt: 'asc' }],
    });
    return users.map(toStaffProfile);
  }

  async save(
    dto: SaveStaffDto,
    actor: User,
  ): Promise<{ member: StaffProfileDto; temporaryPassword?: string }> {
    const email = dto.email.trim().toLowerCase();
    if (email === this.rootAdminEmail()) {
      throw new ForbiddenException(
        'The root Super Admin account cannot be modified from the staff desk.',
      );
    }

    const permissions = Array.from(new Set(dto.permissions || []));
    const base = {
      name: clampStr(dto.name, 80),
      department: clampStr(dto.department, 80) || 'Operations',
      designation: clampStr(dto.designation, 80) || null,
      phone: clampStr(dto.phone, 32) || null,
      branch: clampStr(dto.branch, 80) || null,
      notes: clampStr(dto.notes, 240) || null,
      role: dto.role,
      permissions,
      active: Boolean(dto.active),
      assignedBy: clampStr(actor.email, 128),
    };

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (existing.id === actor.id && (!base.active || base.role !== existing.role)) {
        throw new BadRequestException(
          'You cannot suspend or change the role of your own account.',
        );
      }
      const updated = await this.prisma.user.update({
        where: { email },
        data: base,
      });
      return { member: toStaffProfile(updated) };
    }

    const temporaryPassword = `AliGadgets@${randomInt(1000, 9999)}`;
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);
    const created = await this.prisma.user.create({
      data: { email, passwordHash, ...base },
    });
    return { member: toStaffProfile(created), temporaryPassword };
  }

  async remove(
    emailParam: string,
    actor: User,
  ): Promise<{ ok: true }> {
    const email = emailParam.trim().toLowerCase();
    if (email === this.rootAdminEmail()) {
      throw new ForbiddenException(
        'The root Super Admin account cannot be removed.',
      );
    }
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new NotFoundException('Staff member not found.');
    }
    if (user.id === actor.id) {
      throw new BadRequestException('You cannot remove your own account.');
    }
    await this.prisma.user.delete({ where: { id: user.id } });
    return { ok: true };
  }
}
