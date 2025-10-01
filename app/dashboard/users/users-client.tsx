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
import { getAllUsers, createUser, updateUser, deleteUser } from '@/actions/user-actions';
import { getCurrentUser } from '@/actions/auth-actions';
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
import { useToast } from '@/components/ui/sonner';
import { Skeleton } from '@/components/ui/skeleton';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const translateRole = (role: string): string => {
  const roleMap: Record<string, string> = {
    'admin': 'Administrator',
    'staff': 'Staff',
    'doctor': 'Dokter',
    'patient': 'Pasien',
  };
  return roleMap[role] || role;
};

const getRoleBadgeColor = (role: string): string => {
  const colorMap: Record<string, string> = {
    'admin': 'bg-purple-100 text-purple-800',
    'doctor': 'bg-green-100 text-green-800',
    'staff': 'bg-blue-100 text-blue-800',
    'patient': 'bg-orange-100 text-orange-800',
  };
  return colorMap[role] || 'bg-gray-100 text-gray-800';
};

export default function UsersPageClient() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  const { toast } = useToast();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    const [usersData, userData] = await Promise.all([
      getAllUsers(),
      getCurrentUser(),
    ]);
    setUsers(usersData);
    setCurrentUser(userData);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreateSuccess = useCallback(() => {
    loadUsers();
    toast.success('User berhasil ditambahkan');
  }, [loadUsers, toast]);

  const handleEditSuccess = useCallback(() => {
    loadUsers();
    toast.success('User berhasil diupdate');
  }, [loadUsers, toast]);

  const handleDeleteSuccess = useCallback(() => {
    loadUsers();
    toast.success('User berhasil dihapus');
  }, [loadUsers, toast]);

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <div className="min-w-[150px]">
          <div className="font-medium text-gray-900 truncate">{row.original.name}</div>
          <div className="text-sm text-gray-500 truncate">{row.getValue('email')}</div>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => {
        const role = row.getValue('role') as string;
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getRoleBadgeColor(role)}`}>
            {translateRole(role)}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => {
        const user = row.original;
        const isCurrentUser = currentUser?.id === user.id;
        const isAdminUser = user.role === 'admin';
        
        //Disable edit/delete untuk admin atau user sendiri
        const canModify = !isAdminUser && !isCurrentUser;

        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedUser(user);
                setIsEditModalOpen(true);
              }}
              disabled={!canModify}
              className="text-xs px-3 py-1 h-8"
              title={!canModify ? 'Admin tidak dapat diedit' : 'Edit user'}
            >
              Edit
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                setSelectedUser(user);
                setIsDeleteModalOpen(true);
              }}
              disabled={!canModify}
              className="text-xs px-3 py-1 h-8 bg-red-600 hover:bg-red-700"
              title={!canModify ? 'Admin tidak dapat dihapus' : 'Hapus user'}
            >
              Hapus
            </Button>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: users,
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Manajemen User</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1">Kelola semua user di sistem</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mb-4 sm:mb-6 gap-3">
        <Input
          placeholder="Cari user..."
          value={globalFilter ?? ''}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="w-full sm:max-w-sm focus-visible:ring-pink-600"
        />
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white font-medium shadow-sm"
        >
          Tambah User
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
                        Tidak ada data user.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 gap-3">
            <div className="text-sm text-gray-600 text-center sm:text-left">
              Menampilkan {table.getRowModel().rows.length} dari {users.length} user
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

      <CreateUserModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={handleCreateSuccess}
      />

      {selectedUser && (
        <EditUserModal
          user={selectedUser}
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedUser && (
        <DeleteUserModal
          user={selectedUser}
          open={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onSuccess={handleDeleteSuccess}
        />
      )}
    </div>
  );
}

function CreateUserModal({
  open,
  onOpenChange,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [state, formAction, isPending] = useActionState(createUser, null);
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

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Tambah User Baru</AlertDialogTitle>
          <AlertDialogDescription>
            Isi form di bawah untuk menambahkan user baru
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="name">Nama</Label>
            <Input 
              id="name" 
              name="name" 
              required 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.name && (
              <p className="text-sm text-red-600 mt-1">{state.errors.name[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              required 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.email && (
              <p className="text-sm text-red-600 mt-1">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              required 
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.password && (
              <p className="text-sm text-red-600 mt-1">{state.errors.password[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              name="role"
              required
              disabled={isPending}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-transparent"
            >
              <option value="staff">Staff</option>
              <option value="doctor">Dokter</option>
              <option value="admin">Administrator</option>
            </select>
            {state?.errors?.role && (
              <p className="text-sm text-red-600 mt-1">{state.errors.role[0]}</p>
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

function EditUserModal({
  user,
  open,
  onOpenChange,
  onSuccess,
}: {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const updateUserWithId = updateUser.bind(null, user.id);
  const [state, formAction, isPending] = useActionState(updateUserWithId, null);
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

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md mx-4 sm:mx-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Edit User</AlertDialogTitle>
          <AlertDialogDescription>
            Update informasi user (kosongkan password jika tidak ingin mengubahnya)
          </AlertDialogDescription>
        </AlertDialogHeader>

        <form action={formAction} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="edit-name">Nama</Label>
            <Input
              id="edit-name"
              name="name"
              defaultValue={user.name}
              required
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.name && (
              <p className="text-sm text-red-600 mt-1">{state.errors.name[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-email">Email</Label>
            <Input
              id="edit-email"
              name="email"
              type="email"
              defaultValue={user.email}
              required
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.email && (
              <p className="text-sm text-red-600 mt-1">{state.errors.email[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-password">Password Baru (opsional)</Label>
            <Input
              id="edit-password"
              name="password"
              type="password"
              placeholder="Kosongkan jika tidak ingin mengubah"
              disabled={isPending}
              className="focus-visible:ring-pink-600"
            />
            {state?.errors?.password && (
              <p className="text-sm text-red-600 mt-1">{state.errors.password[0]}</p>
            )}
          </div>

          <div>
            <Label htmlFor="edit-role">Role</Label>
            <select
              id="edit-role"
              name="role"
              defaultValue={user.role}
              required
              disabled={isPending}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-transparent"
            >
              <option value="staff">Staff</option>
              <option value="doctor">Dokter</option>
              <option value="admin">Administrator</option>
            </select>
            {state?.errors?.role && (
              <p className="text-sm text-red-600 mt-1">{state.errors.role[0]}</p>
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

function DeleteUserModal({
  user,
  open,
  onOpenChange,
  onSuccess,
}: {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (isDeleting) return;
    
    setIsDeleting(true);
    const result = await deleteUser(user.id);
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
          <AlertDialogTitle>Hapus User</AlertDialogTitle>
          <AlertDialogDescription>
            Apakah Anda yakin ingin menghapus user <strong>{user.name}</strong>? Tindakan ini tidak
            dapat dibatalkan.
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