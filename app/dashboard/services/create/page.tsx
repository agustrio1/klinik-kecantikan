import { requireRole } from '@/actions/auth-actions';
import ServiceForm from '../service-form';

export default async function CreateServicePage() {
  await requireRole(['admin', 'staff']);

  return (
    <div className=" max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Tambah Layanan Baru
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Tambahkan layanan baru ke klinik Anda
        </p>
      </div>

      <ServiceForm mode="create" />
    </div>
  );
}