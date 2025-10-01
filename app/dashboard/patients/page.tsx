import { requireRole } from '@/actions/auth-actions';
import PatientsPageClient from './patients-client';

export default async function PatientsPage() {
  await requireRole(['admin', 'staff', 'doctor']);

  return <PatientsPageClient />;
}