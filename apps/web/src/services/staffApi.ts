import { apiFetch } from '@/lib/api';
import type {
  StaffMemberDoc,
  StaffPermission,
  StaffRole,
} from '@/types/rbac';

export interface SaveStaffInput {
  email: string;
  name: string;
  department: string;
  designation?: string;
  phone?: string;
  branch?: string;
  notes?: string;
  role: StaffRole;
  permissions: StaffPermission[];
  active: boolean;
}

export interface SaveStaffResult {
  member: StaffMemberDoc;
  temporaryPassword?: string;
}

export async function fetchStaff(): Promise<StaffMemberDoc[]> {
  const list = await apiFetch<StaffMemberDoc[]>('/api/staff');
  return Array.isArray(list) ? list : [];
}

export async function saveStaff(input: SaveStaffInput): Promise<SaveStaffResult> {
  return apiFetch<SaveStaffResult>('/api/staff', {
    method: 'POST',
    json: input,
  });
}

export async function deleteStaff(email: string): Promise<void> {
  await apiFetch<{ ok: boolean }>(
    `/api/staff/${encodeURIComponent(email.trim().toLowerCase())}`,
    { method: 'DELETE' }
  );
}
