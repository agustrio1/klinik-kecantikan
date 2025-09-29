'use server';

import { db } from '@/db/drizzle';
import { doctors, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ulid } from 'ulid';
import { z } from 'zod';
import { requireRole } from '@/actions/auth-actions';
import { revalidatePath } from 'next/cache';

const doctorSchema = z.object({
  userId: z.string().min(1, 'User ID wajib diisi'),
  specialization: z.string().min(1, 'Spesialisasi wajib diisi').max(255),
  phone: z.string().min(1, 'Nomor telepon wajib diisi').max(20),
});

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

// Get all doctors
export async function getAllDoctors() {
  try {
    await requireRole(['admin', 'staff']);

    const allDoctors = await db
      .select({
        id: doctors.id,
        name: doctors.name,
        specialization: doctors.specialization,
        phone: doctors.phone,
        email: doctors.email,
        userId: users.id,
        userName: users.name,
      })
      .from(doctors)
      .leftJoin(users, eq(doctors.name, users.name))
      .where(eq(users.role, 'doctor'));

    return allDoctors;
  } catch (error) {
    console.error('Get all doctors error:', error);
    return [];
  }
}

// Get users with doctor role for dropdown
export async function getDoctorUsers() {
  try {
    await requireRole(['admin', 'staff']);

    const doctorUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
      })
      .from(users)
      .where(eq(users.role, 'doctor'));

    return doctorUsers;
  } catch (error) {
    console.error('Get doctor users error:', error);
    return [];
  }
}

// Create doctor (admin and staff only)
export async function createDoctor(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin', 'staff']);

    const rawData = {
      userId: formData.get('userId'),
      specialization: formData.get('specialization'),
      phone: formData.get('phone'),
    };

    const validation = doctorSchema.safeParse(rawData);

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

    const { userId, specialization, phone } = validation.data;

    // Ambil nama dan email dari user yang dipilih
    const [selectedUser] = await db
      .select({ 
        name: users.name,
        email: users.email 
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!selectedUser) {
      return {
        success: false,
        message: 'User tidak ditemukan',
        errors: { userId: ['User tidak ditemukan'] },
      };
    }

    // Cek apakah user sudah menjadi doctor
    const [existingDoctor] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.name, selectedUser.name))
      .limit(1);

    if (existingDoctor) {
      return {
        success: false,
        message: 'User ini sudah terdaftar sebagai doctor',
        errors: { userId: ['User sudah terdaftar sebagai doctor'] },
      };
    }

    // Cek email duplikat
    const [existingEmail] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.email, selectedUser.email))
      .limit(1);

    if (existingEmail) {
      return {
        success: false,
        message: 'Email user ini sudah digunakan doctor lain',
        errors: { userId: ['Email user ini sudah digunakan doctor lain'] },
      };
    }

    await db.insert(doctors).values({
      id: ulid(),
      name: selectedUser.name,
      specialization,
      phone,
      email: selectedUser.email,
    });

    revalidatePath('/dashboard/doctors');

    return {
      success: true,
      message: 'Doctor berhasil ditambahkan',
    };
  } catch (error) {
    console.error('Create doctor error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Update doctor (admin and staff only)
export async function updateDoctor(
  doctorId: string,
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin', 'staff']);

    const rawData = {
      userId: formData.get('userId'),
      specialization: formData.get('specialization'),
      phone: formData.get('phone'),
    };

    const validation = doctorSchema.safeParse(rawData);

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

    const { userId, specialization, phone } = validation.data;

    // Ambil nama dan email dari user yang dipilih
    const [selectedUser] = await db
      .select({ 
        name: users.name,
        email: users.email 
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!selectedUser) {
      return {
        success: false,
        message: 'User tidak ditemukan',
        errors: { userId: ['User tidak ditemukan'] },
      };
    }

    // Cek email duplikat (kecuali doctor yang sedang diedit)
    const [existingEmail] = await db
      .select()
      .from(doctors)
      .where(eq(doctors.email, selectedUser.email))
      .limit(1);

    if (existingEmail && existingEmail.id !== doctorId) {
      return {
        success: false,
        message: 'Email sudah digunakan doctor lain',
        errors: { email: ['Email sudah digunakan'] },
      };
    }

    await db
      .update(doctors)
      .set({
        name: selectedUser.name,
        specialization,
        phone,
        email: selectedUser.email,
      })
      .where(eq(doctors.id, doctorId));

    revalidatePath('/dashboard/doctors');

    return {
      success: true,
      message: 'Doctor berhasil diupdate',
    };
  } catch (error) {
    console.error('Update doctor error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Delete doctor (admin only)
export async function deleteDoctor(doctorId: string): Promise<ActionResponse> {
  try {
    await requireRole(['admin']);

    await db.delete(doctors).where(eq(doctors.id, doctorId));

    revalidatePath('/dashboard/doctors');

    return {
      success: true,
      message: 'Doctor berhasil dihapus',
    };
  } catch (error) {
    console.error('Delete doctor error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Get doctor by ID
export async function getDoctorById(doctorId: string) {
  try {
    await requireRole(['admin', 'staff']);

    const [doctor] = await db
      .select({
        id: doctors.id,
        name: doctors.name,
        specialization: doctors.specialization,
        phone: doctors.phone,
        email: doctors.email,
        userId: users.id,
      })
      .from(doctors)
      .leftJoin(users, eq(doctors.name, users.name))
      .where(eq(doctors.id, doctorId))
      .limit(1);

    return doctor || null;
  } catch (error) {
    console.error('Get doctor by ID error:', error);
    return null;
  }
}