'use server';

import { db } from '@/db/drizzle';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { ulid } from 'ulid';
import { z } from 'zod';
import { requireRole } from '@/actions/auth-actions';
import { revalidatePath } from 'next/cache';

const userSchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi').max(255),
  email: z.string().email('Format email tidak valid').toLowerCase(),
  password: z.string().min(6, 'Password minimal 6 karakter').optional(),
  role: z.enum(['admin', 'staff', 'doctor']),
});

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

// Get all users (admin only)
export async function getAllUsers() {
  try {
    await requireRole(['admin']);

    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users);

    return allUsers;
  } catch (error) {
    console.error('Get all users error:', error);
    return [];
  }
}

// Create user (admin only)
export async function createUser(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin']);

    const rawData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      role: formData.get('role'),
    };

    const validation = userSchema.safeParse(rawData);

    if (!validation.success) {
      const errors: Record<string, string[]> = {};
      validation.error.errors.forEach((err) => {
        const path = err.path[0] as string;
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });

      return {
        success: false,
        message: 'Validasi gagal',
        errors,
      };
    }

    const { name, email, password, role } = validation.data;

    if (!password) {
      return {
        success: false,
        message: 'Password wajib diisi',
        errors: { password: ['Password wajib diisi'] },
      };
    }

    // Cek email duplikat
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      return {
        success: false,
        message: 'Email sudah terdaftar',
        errors: { email: ['Email sudah digunakan'] },
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.insert(users).values({
      id: ulid(),
      name,
      email,
      password: hashedPassword,
      role,
    });

    revalidatePath('/dashboard/users');

    return {
      success: true,
      message: 'User berhasil ditambahkan',
    };
  } catch (error) {
    console.error('Create user error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Update user (admin only)
export async function updateUser(
  userId: string,
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin']);

    const rawData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password') || undefined,
      role: formData.get('role'),
    };

    const validation = userSchema.safeParse(rawData);

    if (!validation.success) {
      const errors: Record<string, string[]> = {};
      validation.error.errors.forEach((err) => {
        const path = err.path[0] as string;
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });

      return {
        success: false,
        message: 'Validasi gagal',
        errors,
      };
    }

    const { name, email, password, role } = validation.data;

    // Cek email duplikat (kecuali user yang sedang diedit)
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser && existingUser.id !== userId) {
      return {
        success: false,
        message: 'Email sudah digunakan user lain',
        errors: { email: ['Email sudah digunakan'] },
      };
    }

    const updateData: any = {
      name,
      email,
      role,
    };

    // Update password jika diisi
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await db.update(users).set(updateData).where(eq(users.id, userId));

    revalidatePath('/dashboard/users');

    return {
      success: true,
      message: 'User berhasil diupdate',
    };
  } catch (error) {
    console.error('Update user error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Delete user (admin only)
export async function deleteUser(userId: string): Promise<ActionResponse> {
  try {
    const currentUser = await requireRole(['admin']);

    // Prevent deleting yourself
    if (currentUser.id === userId) {
      return {
        success: false,
        message: 'Anda tidak bisa menghapus akun sendiri',
      };
    }

    await db.delete(users).where(eq(users.id, userId));

    revalidatePath('/dashboard/users');

    return {
      success: true,
      message: 'User berhasil dihapus',
    };
  } catch (error) {
    console.error('Delete user error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}