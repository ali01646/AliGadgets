import { SetMetadata } from '@nestjs/common';
import { Permission } from '@prisma/client';

export const PERMISSIONS_KEY = 'requiredPermissions';
export const ADMIN_ONLY_KEY = 'adminOnly';

/** Require every listed staff permission (Super Admin bypasses all checks). */
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

/** Restrict the route to the Super Admin role only. */
export const AdminOnly = () => SetMetadata(ADMIN_ONLY_KEY, true);
