import type { Metadata } from 'next';
import { AdminGate } from '@/components/admin/AdminGate';

export const metadata: Metadata = {
  title: 'Admin Workspace | AliGadgets',
  description:
    'AliGadgets staff and admin workspace for catalog, inventory, taxonomy, orders, and staff roles.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminGate />;
}
