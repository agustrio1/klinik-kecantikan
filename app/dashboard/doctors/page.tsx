import { requireRole } from '@/actions/auth-actions';
import DoctorsPageClient from './doctors-client';

export default async function DoctorsPage() {
  await requireRole(['admin', 'staff']);

  return <DoctorsPageClient />;
}