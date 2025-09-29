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
  getAllDoctors, 
  getDoctorUsers, 
  createDoctor, 
  updateDoctor, 
  deleteDoctor,
  getDoctorById 
} from '@/actions/doctor-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import { useToast } from '@/components/ui/sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, User, Check } from 'lucide-react';

type Doctor = {
  id: string;
  name: string;
  specialization: string;
  phone: string;
  email: string;
  userId?: string;
  userName?: string;
};

type DoctorUser = {
  id: string;
  name: string;
  email: string;
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  
  const { toast } = useToast();

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    const data = await getAllDoctors();
    setDoctors(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleCreateSuccess = useCallback(() => {
    loadDoctors();
    toast.success('Doctor berhasil ditambahkan');
  }, [loadDoctors, toast]);

  const handleEditSuccess = useCallback(() => {
    loadDoctors();
    toast.success('Doctor berhasil diupdate');
  }, [loadDoctors, toast]);

  const handleDeleteSuccess = useCallback(() => {
    loadDoctors();
    toast.success('Doctor berhasil dihapus');
  }, [loadDoctors, toast]);

  const columns: ColumnDef<Doctor>[] = [
    {
      accessorKey: 'name',
      header: 'Dokter',
      cell: ({ row }) => (
        <div className="min-w-[200px]">
          <div className="font-medium text-gray-900 truncate flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            {row.getValue('name')}
          </div>
          <div className="text-sm text-gray-500 truncate">{row.original.email}</div>
        </div>
      ),
    },
    {
      accessorKey: 'specialization',
      header: 'Spesialisasi',
      cell: ({ row }) => (
        <div className="min-w-[150px]">
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 whitespace-nowrap">
            {row.getValue('specialization')}
          </span>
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
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const doctor = row.original;
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedDoctor(doctor);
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
                setSelectedDoctor(doctor);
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
    data: doctors,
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Manajemen Dokter</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Kelola profil dokter di sistem</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mb-4 sm:mb-6 gap-3">
        <Input
          placeholder="Cari dokter..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="w-full sm:max-w-sm focus-visible:ring-green-600"
        />
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-medium shadow-sm"
        >
          Tambah Dokter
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
                        Tidak ada data dokter.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-3">
            <div className="text-sm text-gray-600 text-center sm:text-left">
              Menampilkan {table.getRowModel().rows.length} dari {doctors.length} dokter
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

      <CreateDoctorModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={handleCreateSuccess}
      />

      {selectedDoctor && (
        <EditDoctorModal
          doctor={selectedDoctor}
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedDoctor && (
        <DeleteDoctorModal
          doctor={selectedDoctor}
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

function UserSelector({ 
  selectedUserId, 
  onSelect, 
  disabled = false 
}: { 
  selectedUserId: string; 
  onSelect: (userId: string, userName: string, userEmail: string) => void;
  disabled?: boolean;
}) {
  const [users, setUsers] = useState<DoctorUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<DoctorUser | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      const data = await getDoctorUsers();
      setUsers(data);
      
      // Set selected user if exists
      if (selectedUserId) {
        const user = data.find(u => u.id === selectedUserId);
        if (user) setSelectedUser(user);
      }
      
      setLoading(false);
    };
    loadUsers();
  }, [selectedUserId]);

  const handleSelect = (user: DoctorUser) => {
    setSelectedUser(user);
    onSelect(user.id, user.name, user.email);
    setOpen(false);
  };

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => !disabled && setOpen(true)}
        disabled={disabled}
        className="w-full justify-start text-left font-normal"
      >
        <User className="mr-2 h-4 w-4" />
        {selectedUser ? (
          <div className="flex flex-col items-start">
            <span>{selectedUser.name}</span>
            <span className="text-xs text-gray-500">{selectedUser.email}</span>
          </div>
        ) : (
          "Pilih User dengan Role Doctor"
        )}
      </Button>

      {open && (
        <div className="border rounded-lg bg-white shadow-lg">
          <Command className="w-full border-0">
            <CommandInput placeholder="Cari user doctor..." />
            <CommandList>
              <CommandEmpty>
                {loading ? "Memuat..." : "Tidak ada user doctor tersedia."}
              </CommandEmpty>
              {!loading && (
                <CommandGroup>
                  {users.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={user.name}
                      onSelect={() => handleSelect(user)}
                    >
                      <div className="flex items-center w-full">
                        {selectedUser?.id === user.id && (
                          <Check className="mr-2 h-4 w-4 text-green-600" />
                        )}
                        <div className="flex flex-col">
                          <span className="font-medium">{user.name}</span>
                          <span className="text-sm text-gray-500">{user.email}</span>
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
          <div className="p-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              className="w-full"
            >
              Tutup
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateDoctorModal({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [state, formAction, isPending] = useActionState(createDoctor, null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const hasCalledSuccessRef = useRef(false);
  
  // Hidden input ref for userId
  const userIdInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.success && !hasCalledSuccessRef.current) {
      hasCalledSuccessRef.current = true;
      onOpenChange(false);
      onSuccess();
      setSelectedUserId('');
    }
  }, [state, onOpenChange, onSuccess]);

  useEffect(() => {
    if (!open) {
      hasCalledSuccessRef.current = false;
      setSelectedUserId('');
    }
  }, [open]);

  const handleUserSelect = (userId: string, userName: string, userEmail: string) => {
    setSelectedUserId(userId);
    if (userIdInputRef.current) {
      userIdInputRef.current.value = userId;
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Tambah Dokter Baru</AlertDialogTitle>
          <AlertDialogDescription>
            Pilih user dengan role doctor dan isi informasi tambahan
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <input
            ref={userIdInputRef}
            type="hidden"
            name="userId"
            value={selectedUserId}
          />

          <div>
            <Label htmlFor="user">User Doctor</Label>
            <UserSelector
              selectedUserId={selectedUserId}
              onSelect={handleUserSelect}
              disabled={isPending}
            />
            {state?.errors?.userId && (
              <p className="text-sm text-red-600 mt-1">{state.errors.userId[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="specialization">Spesialisasi</Label>
            <Input 
              id="specialization" 
              name="specialization" 
              required 
              disabled={isPending}
              className="focus-visible:ring-green-600"
              placeholder="contoh: Cardiologist, Neurologist"
            />
            {state?.errors?.specialization && (
              <p className="text-sm text-red-600 mt-1">{state.errors.specialization[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone">Nomor Telepon</Label>
            <Input 
              id="phone" 
              name="phone" 
              required 
              disabled={isPending}
              className="focus-visible:ring-green-600"
              placeholder="contoh: +62812345678"
            />
            {state?.errors?.phone && (
              <p className="text-sm text-red-600 mt-1">{state.errors.phone[0]}</p>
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
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
            >
              {isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function EditDoctorModal({
  doctor,
  open,
  onOpenChange,
  onSuccess,
}: {
  doctor: Doctor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const updateDoctorWithId = updateDoctor.bind(null, doctor.id);
  const [state, formAction, isPending] = useActionState(updateDoctorWithId, null);
  const [selectedUserId, setSelectedUserId] = useState(doctor.userId || '');
  const hasCalledSuccessRef = useRef(false);
  
  // Hidden input ref for userId
  const userIdInputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    setSelectedUserId(doctor.userId || '');
  }, [doctor.userId]);

  const handleUserSelect = (userId: string, userName: string, userEmail: string) => {
    setSelectedUserId(userId);
    if (userIdInputRef.current) {
      userIdInputRef.current.value = userId;
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Edit Dokter</AlertDialogTitle>
          <AlertDialogDescription>
            Update informasi dokter
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <input
            ref={userIdInputRef}
            type="hidden"
            name="userId"
            defaultValue={selectedUserId}
          />

          <div>
            <Label htmlFor="edit-user">User Doctor</Label>
            <UserSelector
              selectedUserId={selectedUserId}
              onSelect={handleUserSelect}
              disabled={isPending}
            />
            {state?.errors?.userId && (
              <p className="text-sm text-red-600 mt-1">{state.errors.userId[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-specialization">Spesialisasi</Label>
            <Input
              id="edit-specialization"
              name="specialization"
              defaultValue={doctor.specialization}
              required
              disabled={isPending}
              className="focus-visible:ring-green-600"
            />
            {state?.errors?.specialization && (
              <p className="text-sm text-red-600 mt-1">{state.errors.specialization[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-phone">Nomor Telepon</Label>
            <Input
              id="edit-phone"
              name="phone"
              defaultValue={doctor.phone}
              required
              disabled={isPending}
              className="focus-visible:ring-green-600"
            />
            {state?.errors?.phone && (
              <p className="text-sm text-red-600 mt-1">{state.errors.phone[0]}</p>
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
              className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteDoctorModal({
  doctor,
  open,
  onOpenChange,
  onSuccess,
}: {
  doctor: Doctor;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (isDeleting) return;
    
    setIsDeleting(true);
    const result = await deleteDoctor(doctor.id);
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
          <AlertDialogTitle>Hapus Dokter</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus dokter <strong>{doctor.name}</strong> 
            ({doctor.specialization})? Tindakan ini tidak dapat dibatalkan.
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