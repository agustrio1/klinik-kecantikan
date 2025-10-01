'use client';

import { useState, useEffect, useActionState, useCallback, useRef } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { 
  getAllPatients,
  createPatientByStaff,
  updatePatient,
  deletePatient,
} from '@/actions/patient-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { User, Users } from 'lucide-react';

type Patient = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  address?: string | null;
  birthDate?: Date | null;
  gender?: 'male' | 'female' | null;
  source: 'self' | 'staff';
  userId?: string | null;
};

export default function PatientsPageClient() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  const { toast } = useToast();

  const loadPatients = useCallback(async () => {
    setLoading(true);
    const data = await getAllPatients();
    setPatients(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const handleCreateSuccess = useCallback(() => {
    loadPatients();
    toast.success('Pasien berhasil ditambahkan');
  }, [loadPatients, toast]);

  const handleEditSuccess = useCallback(() => {
    loadPatients();
    toast.success('Pasien berhasil diupdate');
  }, [loadPatients, toast]);

  const handleDeleteSuccess = useCallback(() => {
    loadPatients();
    toast.success('Pasien berhasil dihapus');
  }, [loadPatients, toast]);

  const columns: ColumnDef<Patient>[] = [
    {
      accessorKey: 'fullName',
      header: 'Pasien',
      cell: ({ row }) => (
        <div className="min-w-[200px]">
          <div className="font-medium text-gray-900 truncate flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            {row.getValue('fullName')}
          </div>
          <div className="text-sm text-gray-500 truncate">
            {row.original.email || 'Tidak ada email'}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Telepon',
      cell: ({ row }) => (
        <div className="min-w-[120px] font-mono text-sm">
          {row.getValue('phone')}
        </div>
      ),
    },
    {
      accessorKey: 'gender',
      header: 'Jenis Kelamin',
      cell: ({ row }) => {
        const gender = row.getValue('gender') as string | null;
        return (
          <div className="min-w-[100px]">
            {gender === 'male' ? 'Laki-laki' : gender === 'female' ? 'Perempuan' : '-'}
          </div>
        );
      },
    },
    {
      accessorKey: 'source',
      header: 'Sumber',
      cell: ({ row }) => {
        const source = row.getValue('source') as string;
        return (
          <div className="min-w-[100px]">
            <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              source === 'self' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-blue-100 text-blue-800'
            }`}>
              {source === 'self' ? 'Self Register' : 'Walk-in'}
            </span>
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const patient = row.original;
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedPatient(patient);
                setIsEditModalOpen(true);
              }}
              className="text-xs px-3 py-1 h-8"
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                setSelectedPatient(patient);
                setIsDeleteModalOpen(true);
              }}
              className="text-xs px-3 py-1 h-8 bg-red-600 hover:bg-red-700"
            >
              Hapus
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: patients,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="h-8 w-8 text-pink-600" />
          Manajemen Pasien
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">
          Kelola data pasien walk-in dan self-register
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mb-4 sm:mb-6 gap-3">
        <Input
          placeholder="Cari pasien..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="w-full sm:max-w-sm focus-visible:ring-pink-600"
        />
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white font-medium shadow-sm"
        >
          Tambah Pasien Walk-in
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <>
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="whitespace-nowrap">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id}>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center">
                        Tidak ada data pasien.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-3">
            <div className="text-sm text-gray-600 text-center sm:text-left">
              Menampilkan {table.getRowModel().rows.length} dari {patients.length} pasien
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="flex-1 sm:flex-none"
              >
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="flex-1 sm:flex-none"
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        </>
      )}

      <CreatePatientModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={handleCreateSuccess}
      />

      {selectedPatient && (
        <EditPatientModal
          patient={selectedPatient}
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedPatient && (
        <DeletePatientModal
          patient={selectedPatient}
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

function CreatePatientModal({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [state, formAction, isPending] = useActionState(createPatientByStaff, null);
  const hasCalledSuccessRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success && !hasCalledSuccessRef.current) {
      hasCalledSuccessRef.current = true;
      onOpenChange(false);
      onSuccess();
      formRef.current?.reset();
    }
  }, [state, onOpenChange, onSuccess]);

  useEffect(() => {
    if (!open) {
      hasCalledSuccessRef.current = false;
      formRef.current?.reset();
    }
  }, [open]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Tambah Pasien Walk-in</AlertDialogTitle>
          <AlertDialogDescription>
            Input data pasien yang datang langsung ke klinik
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form ref={formRef} action={formAction} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="fullName">Nama Lengkap *</Label>
            <Input 
              id="fullName" 
              name="fullName" 
              required 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
              placeholder="Nama lengkap pasien"
            />
            {state?.errors?.fullName && (
              <p className="text-sm text-red-600 mt-1">{state.errors.fullName[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone">Nomor Telepon *</Label>
            <Input 
              id="phone" 
              name="phone" 
              required 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
              placeholder="+62812345678"
            />
            {state?.errors?.phone && (
              <p className="text-sm text-red-600 mt-1">{state.errors.phone[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              name="email" 
              type="email"
              disabled={isPending}
              className="focus-visible:ring-pink-600"
              placeholder="email@example.com (opsional)"
            />
            {state?.errors?.email && (
              <p className="text-sm text-red-600 mt-1">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="gender">Jenis Kelamin</Label>
            <Select name="gender" disabled={isPending}>
              <SelectTrigger className="focus:ring-pink-600">
                <SelectValue placeholder="Pilih jenis kelamin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Laki-laki</SelectItem>
                <SelectItem value="female">Perempuan</SelectItem>
              </SelectContent>
            </Select>
            {state?.errors?.gender && (
              <p className="text-sm text-red-600 mt-1">{state.errors.gender[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="birthDate">Tanggal Lahir</Label>
            <Input 
              id="birthDate" 
              name="birthDate" 
              type="date"
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.birthDate && (
              <p className="text-sm text-red-600 mt-1">{state.errors.birthDate[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="address">Alamat</Label>
            <Input 
              id="address" 
              name="address" 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
              placeholder="Alamat lengkap (opsional)"
            />
            {state?.errors?.address && (
              <p className="text-sm text-red-600 mt-1">{state.errors.address[0]}</p>
            )}
          </div>

          {state?.message && !state.success && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{state.message}</div>
          )}

          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel 
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className="w-full sm:w-auto"
            >
              Batal
            </AlertDialogCancel>
            <Button 
              type="submit" 
              disabled={isPending}
              className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700"
            >
              {isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function EditPatientModal({
  patient,
  open,
  onOpenChange,
  onSuccess,
}: {
  patient: Patient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const updatePatientWithId = updatePatient.bind(null, patient.id);
  const [state, formAction, isPending] = useActionState(updatePatientWithId, null);
  const hasCalledSuccessRef = useRef(false);

  useEffect(() => {
    if (state?.success && !hasCalledSuccessRef.current) {
      hasCalledSuccessRef.current = true;
      onOpenChange(false);
      onSuccess();
    }
  }, [state, onOpenChange, onSuccess]);

  useEffect(() => {
    if (!open) {
      hasCalledSuccessRef.current = false;
    }
  }, [open]);

  const formatDateForInput = (date: Date | null | undefined) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Pasien</AlertDialogTitle>
          <AlertDialogDescription>
            Update informasi pasien
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="edit-fullName">Nama Lengkap *</Label>
            <Input
              id="edit-fullName"
              name="fullName"
              defaultValue={patient.fullName}
              required
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.fullName && (
              <p className="text-sm text-red-600 mt-1">{state.errors.fullName[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-phone">Nomor Telepon *</Label>
            <Input
              id="edit-phone"
              name="phone"
              defaultValue={patient.phone}
              required
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.phone && (
              <p className="text-sm text-red-600 mt-1">{state.errors.phone[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-email">Email</Label>
            <Input
              id="edit-email"
              name="email"
              type="email"
              defaultValue={patient.email || ''}
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.email && (
              <p className="text-sm text-red-600 mt-1">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-gender">Jenis Kelamin</Label>
            <Select name="gender" defaultValue={patient.gender || undefined} disabled={isPending}>
              <SelectTrigger className="focus:ring-pink-600">
                <SelectValue placeholder="Pilih jenis kelamin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Laki-laki</SelectItem>
                <SelectItem value="female">Perempuan</SelectItem>
              </SelectContent>
            </Select>
            {state?.errors?.gender && (
              <p className="text-sm text-red-600 mt-1">{state.errors.gender[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-birthDate">Tanggal Lahir</Label>
            <Input
              id="edit-birthDate"
              name="birthDate"
              type="date"
              defaultValue={formatDateForInput(patient.birthDate)}
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.birthDate && (
              <p className="text-sm text-red-600 mt-1">{state.errors.birthDate[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-address">Alamat</Label>
            <Input
              id="edit-address"
              name="address"
              defaultValue={patient.address || ''}
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.address && (
              <p className="text-sm text-red-600 mt-1">{state.errors.address[0]}</p>
            )}
          </div>

          {state?.message && !state.success && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{state.message}</div>
          )}

          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel 
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className="w-full sm:w-auto"
            >
              Batal
            </AlertDialogCancel>
            <Button 
              type="submit" 
              disabled={isPending}
              className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeletePatientModal({
  patient,
  open,
  onOpenChange,
  onSuccess,
}: {
  patient: Patient;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (isDeleting) return;
    
    setIsDeleting(true);
    const result = await deletePatient(patient.id);
    setIsDeleting(false);

    if (result.success) {
      onOpenChange(false);
      onSuccess();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Pasien</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus pasien <strong>{patient.fullName}</strong>? 
            Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait pasien ini.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel 
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="w-full sm:w-auto"
          >
            Batal
          </AlertDialogCancel>
          <Button 
            variant="destructive" 
            onClick={handleDelete} 
            disabled={isDeleting}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? 'Menghapus...' : 'Hapus'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}