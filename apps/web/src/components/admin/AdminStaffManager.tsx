'use client';

import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Pencil,
  Trash2,
  Check,
  X,
  Search,
  Phone,
  MapPin,
  Briefcase,
  Eye,
  AlertTriangle,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  PERMISSION_LABELS,
  ROLE_TEMPLATES,
  StaffMemberDoc,
  StaffPermission,
  StaffRole,
} from '../../types/rbac';

const BRANCH_OPTIONS = [
  'Head Office · Dhaka',
  'Jamuna Future Park (Level 4)',
  'Bashundhara City (Level 5)',
  'Cumilla Showroom',
  'Rajshahi Showroom',
  'Remote / Dispatch Hub',
];

interface AdminStaffManagerProps {
  staffMembers: StaffMemberDoc[];
  currentAdminEmail: string;
  onSaveStaff: (input: {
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
  }) => Promise<void>;
  onRemoveStaff: (email: string) => Promise<void>;
  onSimulateRole: (role: StaffRole | null) => void;
  simulatedRole: StaffRole | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AG';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const AdminStaffManager: React.FC<AdminStaffManagerProps> = ({
  staffMembers,
  currentAdminEmail,
  onSaveStaff,
  onRemoveStaff,
  onSimulateRole,
  simulatedRole,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('Catalog Executive');
  const [phone, setPhone] = useState('');
  const [branch, setBranch] = useState(BRANCH_OPTIONS[0]);
  const [department, setDepartment] = useState('Merchandising & Product Studio');
  const [role, setRole] = useState<StaffRole>('catalog_specialist');
  const [permissions, setPermissions] = useState<StaffPermission[]>(['manage_products']);
  const [notes, setNotes] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Filter, Profile Drawer, & Removal Confirmation States
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [profileMember, setProfileMember] = useState<StaffMemberDoc | null>(null);
  const [confirmRemoveMember, setConfirmRemoveMember] = useState<StaffMemberDoc | null>(null);
  const [removingBusy, setRemovingBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const openEditor = (member: StaffMemberDoc | null) => {
    setErrMsg(null);
    setActionError(null);
    if (member) {
      setEditingEmail(member.email);
      setEmail(member.email);
      setName(member.name);
      setDesignation(member.designation || '');
      setPhone(member.phone || '');
      setBranch(member.branch || BRANCH_OPTIONS[0]);
      setDepartment(member.department);
      setRole(member.role);
      setPermissions([...member.permissions]);
      setNotes(member.notes || '');
      setActive(member.active);
    } else {
      setEditingEmail(null);
      setEmail('');
      setName('');
      setPhone('');
      setBranch(BRANCH_OPTIONS[0]);
      setNotes('');
      const tmpl = ROLE_TEMPLATES[1];
      setRole(tmpl.role);
      setDesignation(tmpl.label);
      setDepartment(tmpl.department);
      setPermissions([...tmpl.defaultPermissions]);
      setActive(true);
    }
    setModalOpen(true);
  };

  const handleRoleSelect = (nextRole: StaffRole) => {
    setRole(nextRole);
    const tmpl = ROLE_TEMPLATES.find((t) => t.role === nextRole);
    if (tmpl) {
      setDepartment(tmpl.department);
      if (!editingEmail || !designation.trim()) {
        setDesignation(tmpl.label);
      }
      setPermissions([...tmpl.defaultPermissions]);
    }
  };

  const togglePermission = (perm: StaffPermission) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      setErrMsg('Please enter a valid email address.');
      return;
    }
    if (name.trim().length < 2) {
      setErrMsg('Employee full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        email: cleanEmail,
        name: name.trim(),
        department: department.trim() || 'Operations',
        designation: designation.trim(),
        phone: phone.trim(),
        branch: branch.trim(),
        notes: notes.trim(),
        role,
        permissions,
        active,
      };
      await onSaveStaff(payload);
      if (profileMember?.email === cleanEmail) {
        setProfileMember({
          ...profileMember,
          ...payload,
        });
      }
      setModalOpen(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Failed to save staff member.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: StaffMemberDoc): Promise<boolean> => {
    setActionError(null);
    try {
      const nextActive = !member.active;
      await onSaveStaff({
        email: member.email,
        name: member.name,
        department: member.department,
        designation: member.designation || '',
        phone: member.phone || '',
        branch: member.branch || '',
        notes: member.notes || '',
        role: member.role,
        permissions: member.permissions,
        active: nextActive,
      });
      if (profileMember?.email === member.email) {
        setProfileMember({ ...member, active: nextActive });
      }
      return true;
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update staff account status.'
      );
      return false;
    }
  };

  const handleConfirmRemoval = async () => {
    if (!confirmRemoveMember) return;
    setActionError(null);
    setRemovingBusy(true);
    try {
      await onRemoveStaff(confirmRemoveMember.email);
      if (profileMember?.email === confirmRemoveMember.email) {
        setProfileMember(null);
      }
      setConfirmRemoveMember(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to remove staff member.'
      );
    } finally {
      setRemovingBusy(false);
    }
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffMembers.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (statusFilter === 'active' && !m.active) return false;
      if (statusFilter === 'suspended' && m.active) return false;
      if (q) {
        const hay =
          `${m.name} ${m.email} ${m.designation || ''} ${m.department} ${m.phone || ''} ${m.branch || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [staffMembers, searchQuery, roleFilter, statusFilter]);

  const activeCount = staffMembers.filter((m) => m.active).length + 1;
  const suspendedCount = staffMembers.filter((m) => !m.active).length;

  return (
    <div className="space-y-6">
      {/* Action Error Banner */}
      {actionError && !profileMember && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#2A1517] border border-[#FECACA] dark:border-[#7F1D1D] text-xs font-semibold text-[#DC2626] dark:text-[#FCA5A5]"
        >
          {actionError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold">
            Team Profiles &amp; Field Role Governance ({staffMembers.length + 1})
          </h2>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Create employee profiles, edit designations &amp; branches, inspect permissions, suspend, or remove staff access.{' '}
            <span className="font-mono font-semibold text-[#111318] dark:text-white">
              {activeCount} active
            </span>
            {suspendedCount > 0 && ` · ${suspendedCount} suspended`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Employee</span>
        </button>
      </div>

      {/* Role Field Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        {ROLE_TEMPLATES.map((tmpl) => {
          const isSim = simulatedRole === tmpl.role;
          return (
            <div
              key={tmpl.role}
              className="p-4 rounded-xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[#111318] dark:text-white">
                  {tmpl.label}
                </div>
                <div className="text-[11px] font-medium text-[#C84B0F] dark:text-[#FB7D42] mt-0.5">
                  {tmpl.department}
                </div>
                <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-2 leading-relaxed">
                  {tmpl.summary}
                </p>
              </div>
              {tmpl.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => onSimulateRole(isSim ? null : tmpl.role)}
                  className={`w-full py-1.5 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSim
                      ? 'bg-[#111318] dark:bg-[#F26522] border-[#111318] dark:border-[#F26522] text-white'
                      : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#374151] dark:text-[#D1D5DB] hover:border-[#F26522]'
                  }`}
                >
                  {isSim ? 'Exit Role Preview' : 'Preview View'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934]">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee name, email, phone, branch..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
        >
          <option value="all">All Field Roles</option>
          {ROLE_TEMPLATES.map((t) => (
            <option key={t.role} value={t.role}>
              {t.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
          className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
        >
          <option value="all">All Account Status</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Only</option>
        </select>
      </div>

      {/* Staff Roster Table */}
      <div className="bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] dark:border-[#242934] bg-[#F8F8F6] dark:bg-[#181C24] text-[#6B7280] dark:text-[#9CA3AF]">
                <th className="py-3 px-4 font-semibold">Employee Profile</th>
                <th className="py-3 px-4 font-semibold">Designation &amp; Branch</th>
                <th className="py-3 px-4 font-semibold">Field Permissions</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F1EE] dark:divide-[#242934]">
              {/* Bootstrapped Root Super Admin Row */}
              <tr className="bg-[#FFF9F5] dark:bg-[#1A1614]">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F26522] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      AH
                    </div>
                    <div>
                      <div className="font-semibold text-[#111318] dark:text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>Ali Hossen (Owner)</span>
                      </div>
                      <div className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                        {BOOTSTRAPPED_ADMIN_EMAIL}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="font-semibold text-[#111318] dark:text-white">Super Admin</div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    Executive Operations · Head Office
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-[11px] font-medium text-[#C84B0F] dark:text-[#FB7D42]">
                    All System &amp; Catalog Privileges
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className="text-[11px] font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                    Root Active
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-[11px] text-[#6B7280]">Protected</td>
              </tr>

              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                    {staffMembers.length === 0
                      ? 'No additional employees assigned yet. Click "Add New Employee" to create your first staff profile.'
                      : 'No employee profiles match your current search or filter.'}
                  </td>
                </tr>
              ) : (
                filteredStaff.map((m) => {
                  const tmpl = ROLE_TEMPLATES.find((t) => t.role === m.role);
                  const isSelf = m.email === currentAdminEmail.toLowerCase();
                  return (
                    <tr
                      key={m.email}
                      className="hover:bg-[#FAFAFA] dark:hover:bg-[#181C24]/60 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setProfileMember(m)}
                            className="w-9 h-9 rounded-xl bg-[#F4F3EF] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-[#2A303D] font-bold text-xs text-[#111318] dark:text-white flex items-center justify-center shrink-0 hover:border-[#F26522] cursor-pointer"
                            title="View employee profile"
                          >
                            {getInitials(m.name)}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setProfileMember(m)}
                              className="font-semibold text-[#111318] dark:text-white hover:text-[#F26522] text-left cursor-pointer truncate block"
                            >
                              {m.name}
                            </button>
                            <div className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF] truncate">
                              {m.email}
                            </div>
                            {m.phone && (
                              <div className="text-[10px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                                {m.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#111318] dark:text-white">
                          {m.designation || tmpl?.label || m.role}
                        </div>
                        <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                          {m.department}
                          {m.branch ? ` · ${m.branch}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1.5">
                          {m.permissions.map((perm) => (
                            <span
                              key={perm}
                              className="px-2 py-0.5 rounded bg-[#F4F3EF] dark:bg-[#1E222B] text-[10px] font-medium text-[#374151] dark:text-[#D1D5DB]"
                            >
                              {PERMISSION_LABELS[perm]?.fieldArea || perm}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleActive(m)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer disabled:opacity-60 ${
                            m.active
                              ? 'bg-[#DCFCE7] dark:bg-[#143320] text-[#15803D] dark:text-[#4ADE80]'
                              : 'bg-[#FEE2E2] dark:bg-[#33181A] text-[#B91C1C] dark:text-[#FCA5A5]'
                          }`}
                        >
                          {m.active ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setProfileMember(m)}
                            title={`View Profile: ${m.name}`}
                            aria-label={`View Profile ${m.name}`}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditor(m)}
                            title={`Edit Profile: ${m.name}`}
                            aria-label={`Edit ${m.name}`}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#F26522] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                setActionError(null);
                                setConfirmRemoveMember(m);
                              }}
                              title={`Remove / Dismiss ${m.name}`}
                              aria-label={`Revoke ${m.name}`}
                              className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] hover:border-[#DC2626] text-[#6B7280] hover:text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Full Profile Modal */}
      {profileMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setProfileMember(null)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-[#E5E7EB] dark:border-[#242934] flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF3ED] dark:bg-[#2B1810] border border-[#F26522]/30 text-[#F26522] font-display font-bold text-base flex items-center justify-center shrink-0">
                  {getInitials(profileMember.name)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#111318] dark:text-white">
                      {profileMember.name}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        profileMember.active
                          ? 'bg-[#DCFCE7] dark:bg-[#143320] text-[#15803D] dark:text-[#4ADE80]'
                          : 'bg-[#FEE2E2] dark:bg-[#33181A] text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {profileMember.active ? 'Active' : 'Suspended'}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#C84B0F] dark:text-[#FB7D42] mt-0.5">
                    {profileMember.designation ||
                      ROLE_TEMPLATES.find((t) => t.role === profileMember.role)?.label}
                  </div>
                  <div className="text-[11px] font-mono text-[#6B7280] dark:text-[#9CA3AF]">
                    {profileMember.email}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileMember(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {actionError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#DC2626] dark:text-[#FCA5A5]"
                >
                  {actionError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934] flex items-start gap-2.5">
                  <Briefcase className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-wider">
                      Department &amp; Role
                    </div>
                    <div className="font-semibold mt-0.5">{profileMember.department}</div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {ROLE_TEMPLATES.find((t) => t.role === profileMember.role)?.label ||
                        profileMember.role}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934] flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-wider">
                      Assigned Branch
                    </div>
                    <div className="font-semibold mt-0.5">
                      {profileMember.branch || 'Head Office · Dhaka'}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934] flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-wider">
                      Phone Contact
                    </div>
                    <div className="font-mono font-semibold mt-0.5">
                      {profileMember.phone || 'Not added yet'}
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAFAFA] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934] flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] text-[#6B7280] dark:text-[#9CA3AF] uppercase tracking-wider">
                      Assigned By
                    </div>
                    <div className="font-mono font-semibold mt-0.5 truncate max-w-[170px]">
                      {profileMember.assignedBy}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                  Authorized Field Permissions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profileMember.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF3ED] dark:bg-[#2B1810] text-[#C84B0F] dark:text-[#FB7D42] font-semibold text-[11px]"
                    >
                      {PERMISSION_LABELS[perm]?.label || perm}
                    </span>
                  ))}
                </div>
              </div>

              {profileMember.notes && (
                <div className="p-3 rounded-xl bg-[#F8F8F6] dark:bg-[#191D24] border border-[#E5E7EB] dark:border-[#242934]">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                    Admin Notes
                  </div>
                  <p className="text-xs text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
                    {profileMember.notes}
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#242934] flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = profileMember;
                    setProfileMember(null);
                    openEditor(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111318] dark:bg-white text-white dark:text-[#111318] text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile &amp; Role</span>
                </button>

                {profileMember.email !== currentAdminEmail.toLowerCase() && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(profileMember)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold hover:border-[#F26522] cursor-pointer"
                    >
                      {profileMember.active ? (
                        <>
                          <UserX className="w-3.5 h-3.5 text-[#D97706]" />
                          <span>Suspend</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span>Reactivate</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        setConfirmRemoveMember(profileMember);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#FECACA] dark:border-[#7F1D1D] text-[#DC2626] text-xs font-semibold hover:bg-[#FEF2F2] dark:hover:bg-[#2A1517] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Staff</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Employee Profile Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#242934] flex items-center justify-between shrink-0">
              <h3 className="font-display text-base font-bold">
                {editingEmail ? `Edit Employee Profile: ${editingEmail}` : 'Add New Employee & Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111318] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {errMsg && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] text-xs text-[#DC2626]">
                  {errMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Employee Email *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editingEmail)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="employee@gmail.com"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm font-mono disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tariqul Islam"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Designation / Job Title
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Senior Product Merchandiser"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Assigned Branch / Hub</label>
                  <select
                    value={BRANCH_OPTIONS.includes(branch) ? branch : BRANCH_OPTIONS[0]}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                  >
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Field Role *</label>
                  <select
                    value={role}
                    onChange={(e) => handleRoleSelect(e.target.value as StaffRole)}
                    className="w-full px-3 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-semibold"
                  >
                    {ROLE_TEMPLATES.map((t) => (
                      <option key={t.role} value={t.role}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">
                  Granular Field Permissions
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(Object.keys(PERMISSION_LABELS) as StaffPermission[]).map((perm) => {
                    const checked = permissions.includes(perm);
                    return (
                      <button
                        key={perm}
                        type="button"
                        onClick={() => togglePermission(perm)}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs cursor-pointer ${
                          checked
                            ? 'bg-[#FFF7ED] dark:bg-[#2A1810] border-[#F26522] text-[#9A3412] dark:text-[#FDBA74]'
                            : 'border-[#E5E7EB] dark:border-[#2A303D] text-[#4B5563] dark:text-[#D1D5DB]'
                        }`}
                      >
                        <span>{PERMISSION_LABELS[perm].label}</span>
                        {checked && <Check className="w-3.5 h-3.5 text-[#F26522] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Internal Admin / HR Note
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Shift schedule, showroom floor desk, or responsibilities..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs resize-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="accent-[#F26522] w-4 h-4"
                />
                <span>Account Active (uncheck to immediately suspend access)</span>
              </label>

              <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#242934] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95414] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingEmail ? 'Update Employee Profile' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Staff Dismissal / Termination Confirmation Modal */}
      {confirmRemoveMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => !removingBusy && setConfirmRemoveMember(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#13161C] rounded-2xl border border-[#E5E7EB] dark:border-[#242934] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] dark:bg-[#2A1517] text-[#DC2626] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#111318] dark:text-white">
                  Dismiss / Remove Employee?
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                  You are about to permanently remove{' '}
                  <strong className="text-[#111318] dark:text-white">
                    {confirmRemoveMember.name}
                  </strong>{' '}
                  (<span className="font-mono">{confirmRemoveMember.email}</span>) and revoke all
                  admin/staff permissions immediately.
                </p>
              </div>
            </div>

            {actionError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2A1517] border border-[#FECACA] dark:border-[#7F1D1D] text-xs text-[#DC2626] dark:text-[#FCA5A5]"
              >
                {actionError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2 border-t border-[#E5E7EB] dark:border-[#242934]">
              <button
                type="button"
                disabled={removingBusy}
                onClick={() => {
                  setActionError(null);
                  setConfirmRemoveMember(null);
                }}
                className="px-3.5 py-2 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              {confirmRemoveMember.active && (
                <button
                  type="button"
                  disabled={removingBusy}
                  onClick={async () => {
                    setActionError(null);
                    const ok = await handleToggleActive(confirmRemoveMember);
                    if (ok) setConfirmRemoveMember(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#F59E0B]/40 bg-[#FEF3C7] dark:bg-[#332709] text-[#B45309] dark:text-[#FCD34D] text-xs font-semibold cursor-pointer"
                >
                  Suspend Instead
                </button>
              )}
              <button
                type="button"
                disabled={removingBusy}
                onClick={handleConfirmRemoval}
                className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {removingBusy ? 'Removing...' : 'Confirm Permanent Removal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
