import { User } from '@prisma/client';

/** Client-facing admin session user shape (maps to AdminSessionUser in the web app). */
export interface SessionUserDto {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
}

/** Client-facing staff profile shape (maps to StaffMemberDoc in the web app). */
export interface StaffProfileDto {
  email: string;
  name: string;
  department: string;
  designation?: string;
  phone?: string;
  branch?: string;
  notes?: string;
  role: User['role'];
  permissions: User['permissions'];
  active: boolean;
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
}

export function toSessionUser(user: User): SessionUserDto {
  return {
    uid: user.id,
    email: user.email,
    displayName: user.name,
    emailVerified: true,
  };
}

export function toStaffProfile(user: User): StaffProfileDto {
  return {
    email: user.email,
    name: user.name,
    department: user.department,
    designation: user.designation ?? undefined,
    phone: user.phone ?? undefined,
    branch: user.branch ?? undefined,
    notes: user.notes ?? undefined,
    role: user.role,
    permissions: user.permissions,
    active: user.active,
    assignedBy: user.assignedBy ?? '',
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}
