import { requireAuth } from '@/actions/auth-actions';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { DashboardHeader } from '@/components/dashboard-header';
import { SidebarProvider } from '@/components/ui/sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex h-screen bg-gray-50">
        <DashboardSidebar user={user} />
        <div className="flex-1 flex flex-col overflow-hidden w-full">
          <DashboardHeader user={user} />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}