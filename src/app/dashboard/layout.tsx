import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import Sidebar from '@/app/components/Sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) redirect('/');

  const user = await verifyToken(token);
  if (!user) redirect('/');

  return (
    <div className="flex min-h-screen bg-[#0d0f18]">
      <Sidebar user={{ name: user.name, role: user.role }} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
