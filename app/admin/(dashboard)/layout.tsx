import { redirect } from 'next/navigation';
import { getPageAdmin } from '@/lib/auth/admin';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const found = await getPageAdmin();
  if (!found) redirect('/admin/login');

  return (
    <AdminShell admin={found.admin} csrfToken={found.session.csrfToken}>
      {children}
    </AdminShell>
  );
}
