import { requireRole } from '@/actions/auth-actions';
import { getServiceById } from '@/actions/service-actions';
import ServiceForm from '../../service-form';
import { notFound } from 'next/navigation';

export default async function EditServicePage({
  params,
}: {
  params: { id: string };
}) {
  await requireRole(['admin', 'staff']);

  const service = await getServiceById(params.id);

  if (!service) {
    notFound();
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Edit Layanan
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Update informasi layanan {service.name}
        </p>
      </div>

      <ServiceForm mode="edit" service={service} />
    </div>
  );
}