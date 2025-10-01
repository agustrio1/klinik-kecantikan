'use server';

import { db } from '@/db/drizzle';
import { patients, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ulid } from 'ulid';
import { z } from 'zod';
import { requireRole, getCurrentUser } from '@/actions/auth-actions';
import { revalidatePath } from 'next/cache';

const patientSchema = z.object({
  fullName: z.string().min(1, 'Nama lengkap wajib diisi').max(255),
  phone: z.string().min(1, 'Nomor telepon wajib diisi').max(20),
  email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
  address: z.string().optional(),
  birthDate: z.string().optional(),
  gender: z.enum(['male', 'female']).optional(),
});

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  patientId?: string;
};

// Get all patients (admin and staff only)
export async function getAllPatients() {
  try {
    await requireRole(['admin', 'staff']);

    const allPatients = await db
      .select({
        id: patients.id,
        fullName: patients.fullName,
        phone: patients.phone,
        email: patients.email,
        address: patients.address,
        birthDate: patients.birthDate,
        gender: patients.gender,
        source: patients.source,
        userId: patients.userId,
      })
      .from(patients);

    return allPatients;
  } catch (error) {
    console.error('Get all patients error:', error);
    return [];
  }
}

// Create patient by STAFF for walk-in (admin and staff only)
export async function createPatientByStaff(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const currentUser = await requireRole(['admin', 'staff']);

    const rawData = {
      fullName: formData.get('fullName'),
      phone: formData.get('phone'),
      email: formData.get('email') || '',
      address: formData.get('address') || '',
      birthDate: formData.get('birthDate') || '',
      gender: formData.get('gender') || undefined,
    };

    const validation = patientSchema.safeParse(rawData);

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

    const { fullName, phone, email, address, birthDate, gender } = validation.data;

    // Cek phone duplikat
    const [existingPatient] = await db
      .select()
      .from(patients)
      .where(eq(patients.phone, phone))
      .limit(1);

    if (existingPatient) {
      return {
        success: false,
        message: 'Nomor telepon sudah terdaftar',
        errors: { phone: ['Nomor telepon sudah digunakan'] },
      };
    }

    const patientId = ulid();
    
    await db.insert(patients).values({
      id: patientId,
      userId: null, // Walk-in patient tidak punya user account
      fullName,
      phone,
      email: email || null,
      address: address || null,
      birthDate: birthDate ? new Date(birthDate) : null,
      gender: gender || null,
      registeredBy: currentUser.id, // ID staff yang input
      source: 'staff', // Sumber: staff input
    });

    revalidatePath('/dashboard/patients');

    return {
      success: true,
      message: 'Pasien berhasil ditambahkan',
      patientId,
    };
  } catch (error) {
    console.error('Create patient by staff error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Create patient by PATIENT themselves (self-registration)
export async function createPatientSelf(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    // User harus login dengan role patient
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'patient') {
      return {
        success: false,
        message: 'Anda harus login sebagai pasien',
      };
    }

    const rawData = {
      fullName: formData.get('fullName'),
      phone: formData.get('phone'),
      email: formData.get('email') || currentUser.email, // Default dari user email
      address: formData.get('address') || '',
      birthDate: formData.get('birthDate') || '',
      gender: formData.get('gender') || undefined,
    };

    const validation = patientSchema.safeParse(rawData);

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

    const { fullName, phone, email, address, birthDate, gender } = validation.data;

    // Cek apakah user sudah punya patient record
    const [existingPatient] = await db
      .select()
      .from(patients)
      .where(eq(patients.userId, currentUser.id))
      .limit(1);

    if (existingPatient) {
      return {
        success: false,
        message: 'Anda sudah terdaftar sebagai pasien',
      };
    }

    // Cek phone duplikat
    const [existingPhone] = await db
      .select()
      .from(patients)
      .where(eq(patients.phone, phone))
      .limit(1);

    if (existingPhone) {
      return {
        success: false,
        message: 'Nomor telepon sudah terdaftar',
        errors: { phone: ['Nomor telepon sudah digunakan'] },
      };
    }

    const patientId = ulid();
    
    await db.insert(patients).values({
      id: patientId,
      userId: currentUser.id, // Link ke user account
      fullName,
      phone,
      email: email || null,
      address: address || null,
      birthDate: birthDate ? new Date(birthDate) : null,
      gender: gender || null,
      registeredBy: null, // Self registration
      source: 'self', // Sumber: pasien sendiri
    });

    revalidatePath('/');
    revalidatePath('/dashboard/patients');

    return {
      success: true,
      message: 'Profil pasien berhasil dibuat',
      patientId,
    };
  } catch (error) {
    console.error('Create patient self error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Update patient (admin and staff only)
export async function updatePatient(
  patientId: string,
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin', 'staff']);

    const rawData = {
      fullName: formData.get('fullName'),
      phone: formData.get('phone'),
      email: formData.get('email') || '',
      address: formData.get('address') || '',
      birthDate: formData.get('birthDate') || '',
      gender: formData.get('gender') || undefined,
    };

    const validation = patientSchema.safeParse(rawData);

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

    const { fullName, phone, email, address, birthDate, gender } = validation.data;

    // Cek phone duplikat (kecuali patient yang sedang diedit)
    const [existingPhone] = await db
      .select()
      .from(patients)
      .where(eq(patients.phone, phone))
      .limit(1);

    if (existingPhone && existingPhone.id !== patientId) {
      return {
        success: false,
        message: 'Nomor telepon sudah digunakan pasien lain',
        errors: { phone: ['Nomor telepon sudah digunakan'] },
      };
    }

    await db
      .update(patients)
      .set({
        fullName,
        phone,
        email: email || null,
        address: address || null,
        birthDate: birthDate ? new Date(birthDate) : null,
        gender: gender || null,
      })
      .where(eq(patients.id, patientId));

    revalidatePath('/dashboard/patients');

    return {
      success: true,
      message: 'Pasien berhasil diupdate',
    };
  } catch (error) {
    console.error('Update patient error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Update patient profile by patient themselves
export async function updatePatientSelf(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'patient') {
      return {
        success: false,
        message: 'Anda harus login sebagai pasien',
      };
    }

    // Get patient record by userId
    const [patientRecord] = await db
      .select()
      .from(patients)
      .where(eq(patients.userId, currentUser.id))
      .limit(1);

    if (!patientRecord) {
      return {
        success: false,
        message: 'Profil pasien tidak ditemukan',
      };
    }

    const rawData = {
      fullName: formData.get('fullName'),
      phone: formData.get('phone'),
      email: formData.get('email') || '',
      address: formData.get('address') || '',
      birthDate: formData.get('birthDate') || '',
      gender: formData.get('gender') || undefined,
    };

    const validation = patientSchema.safeParse(rawData);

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

    const { fullName, phone, email, address, birthDate, gender } = validation.data;

    // Cek phone duplikat
    const [existingPhone] = await db
      .select()
      .from(patients)
      .where(eq(patients.phone, phone))
      .limit(1);

    if (existingPhone && existingPhone.id !== patientRecord.id) {
      return {
        success: false,
        message: 'Nomor telepon sudah digunakan pasien lain',
        errors: { phone: ['Nomor telepon sudah digunakan'] },
      };
    }

    await db
      .update(patients)
      .set({
        fullName,
        phone,
        email: email || null,
        address: address || null,
        birthDate: birthDate ? new Date(birthDate) : null,
        gender: gender || null,
      })
      .where(eq(patients.id, patientRecord.id));

    revalidatePath('/profile');

    return {
      success: true,
      message: 'Profil berhasil diupdate',
    };
  } catch (error) {
    console.error('Update patient self error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Delete patient (admin only)
export async function deletePatient(patientId: string): Promise<ActionResponse> {
  try {
    await requireRole(['admin']);

    await db.delete(patients).where(eq(patients.id, patientId));

    revalidatePath('/dashboard/patients');

    return {
      success: true,
      message: 'Pasien berhasil dihapus',
    };
  } catch (error) {
    console.error('Delete patient error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Get patient by ID (admin and staff only)
export async function getPatientById(patientId: string) {
  try {
    await requireRole(['admin', 'staff']);

    const [patient] = await db
      .select()
      .from(patients)
      .where(eq(patients.id, patientId))
      .limit(1);

    return patient || null;
  } catch (error) {
    console.error('Get patient by ID error:', error);
    return null;
  }
}

// Get current patient profile (for logged in patient)
export async function getCurrentPatientProfile() {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'patient') {
      return null;
    }

    const [patient] = await db
      .select()
      .from(patients)
      .where(eq(patients.userId, currentUser.id))
      .limit(1);

    return patient || null;
  } catch (error) {
    console.error('Get current patient profile error:', error);
    return null;
  }
}

// Check if current user has patient profile
export async function hasPatientProfile(): Promise<boolean> {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'patient') {
      return false;
    }

    const [patient] = await db
      .select()
      .from(patients)
      .where(eq(patients.userId, currentUser.id))
      .limit(1);

    return !!patient;
  } catch (error) {
    console.error('Check patient profile error:', error);
    return false;
  }
}