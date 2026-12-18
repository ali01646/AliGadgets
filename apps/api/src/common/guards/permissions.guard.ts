import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission, User } from '@prisma/client';
import {
  ADMIN_ONLY_KEY,
  PERMISSIONS_KEY,
} from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    const required =
      this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, targets) ??
      [];
    const adminOnly =
      this.reflector.getAllAndOverride<boolean>(ADMIN_ONLY_KEY, targets) ??
      false;

    const request = context
      .switchToHttp()
      .getRequest<{ user?: User }>();
    const user = request.user;
    if (!user) {
      throw new UnauthorizedException('Authentication required.');
    }

    if (user.role === 'admin') {
      return true;
    }
    if (adminOnly) {
      throw new ForbiddenException('Super Admin access required.');
    }

    const missing = required.filter((perm) => !user.permissions.includes(perm));
    if (missing.length > 0) {
      throw new ForbiddenException(
        `Your role does not include the required permission: ${missing.join(', ')}.`,
      );
    }
    return true;
  }
}
