import { requireRole } from '@/actions/auth-actions';
import ServicesPageClient from './services-client';

export default async function ServicesPage() {
  await requireRole(['admin', 'staff']);

  return <ServicesPageClient />;
}