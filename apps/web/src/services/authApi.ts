import { apiFetch } from '@/lib/api';
import type { AdminSessionUser, StaffMemberDoc } from '@/types/rbac';

export interface AuthSession {
  user: AdminSessionUser;
  profile: StaffMemberDoc;
}

export async function fetchSession(): Promise<AuthSession> {
  return apiFetch<AuthSession>('/api/auth/me');
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<AuthSession> {
  return apiFetch<AuthSession>('/api/auth/login', {
    method: 'POST',
    json: { email: email.trim().toLowerCase(), password },
  });
}

export async function logoutAdmin(): Promise<void> {
  await apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  await apiFetch<{ ok: boolean }>('/api/auth/password', {
    method: 'PATCH',
    json: { currentPassword, newPassword },
  });
}
