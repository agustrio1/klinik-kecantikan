import { requireAuth } from '@/actions/auth-actions';
import { LogoutButton } from '@/components/logout-button';

export default async function DashboardPage() {
  const user = await requireAuth();

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Selamat datang, {user.name}!</p>
          <p className="text-sm text-gray-500">Role: {user.role}</p>
        </div>
        
        <LogoutButton />
      </div>

      {/* Konten dashboard */}
    </div>
  );
}