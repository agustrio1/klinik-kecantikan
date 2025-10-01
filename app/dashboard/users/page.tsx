import { requireRole } from '@/actions/auth-actions';
import UsersPageClient from './users-client';

export default async function UsersPage() {
  await requireRole(['admin']);

  return <UsersPageClient />;
}