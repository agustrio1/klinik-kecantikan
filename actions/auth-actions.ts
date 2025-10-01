'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/db/drizzle';
import { users, sessions, loginAttempts } from '@/db/schema';
import { eq, and, gte, lt, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { ulid } from 'ulid';
import { headers } from 'next/headers';
import { z } from 'zod';

// Schema validasi dengan Zod
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid')
    .toLowerCase(),
  password: z
    .string()
    .min(6, 'Password minimal 6 karakter')
    .max(255, 'Password maksimal 255 karakter'),
});

const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'Nama wajib diisi')
    .max(255, 'Nama maksimal 255 karakter'),
  email: z
    .string()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid')
    .toLowerCase(),
  password: z
    .string()
    .min(6, 'Password minimal 6 karakter')
    .max(255, 'Password maksimal 255 karakter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
});

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  lockoutTime?: number; // dalam detik
};

// Konfigurasi Rate Limiting
const RATE_LIMIT_CONFIG = {
  MAX_ATTEMPTS: 5, // Maksimal 5 percobaan
  WINDOW_MINUTES: 15, // Dalam 15 menit
  LOCKOUT_MINUTES: 30, // Lockout selama 30 menit
  PROGRESSIVE_DELAY: true, // Aktifkan progressive delay
};

// Fungsi untuk generate session token
function generateSessionToken(): string {
  return ulid();
}

// Fungsi untuk set session cookie
async function setSessionCookie(sessionId: string, expiresAt: Date) {
  const cookieStore = await cookies();
  
  cookieStore.set('session_id', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });
}

// Fungsi untuk mendapatkan IP address dan User Agent
async function getClientInfo() {
  const headersList = await headers();
  const ipAddress = headersList.get('x-forwarded-for')?.split(',')[0] || 
                    headersList.get('x-real-ip') || 
                    'unknown';
  const userAgent = headersList.get('user-agent') || 'unknown';
  
  return { ipAddress, userAgent };
}

// Fungsi untuk mendapatkan fingerprint unik
async function getClientFingerprint(): Promise<string> {
  const { ipAddress, userAgent } = await getClientInfo();
  return `${ipAddress}-${userAgent}`;
}

// Fungsi untuk cek rate limiting
async function checkRateLimit(identifier: string): Promise<{
  allowed: boolean;
  remainingAttempts: number;
  lockoutUntil?: Date;
  resetAt?: Date;
}> {
  const now = new Date();
  const windowStart = new Date(now.getTime() - RATE_LIMIT_CONFIG.WINDOW_MINUTES * 60 * 1000);

  // Hapus attempt lama (cleanup)
  await db
    .delete(loginAttempts)
    .where(lt(loginAttempts.attemptTime, windowStart));

  // Ambil attempts dalam window time
  const attempts = await db
    .select()
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.identifier, identifier),
        gte(loginAttempts.attemptTime, windowStart)
      )
    );

  // Cek apakah masih dalam lockout period
  const lockoutAttempt = attempts.find(
    (attempt) => attempt.lockedUntil && attempt.lockedUntil > now
  );

  if (lockoutAttempt && lockoutAttempt.lockedUntil) {
    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutUntil: lockoutAttempt.lockedUntil,
    };
  }

  const attemptCount = attempts.length;
  const remainingAttempts = Math.max(0, RATE_LIMIT_CONFIG.MAX_ATTEMPTS - attemptCount);

  if (attemptCount >= RATE_LIMIT_CONFIG.MAX_ATTEMPTS) {
    // Lockout user
    const lockoutUntil = new Date(now.getTime() + RATE_LIMIT_CONFIG.LOCKOUT_MINUTES * 60 * 1000);
    
    await db.insert(loginAttempts).values({
      id: ulid(),
      identifier,
      attemptTime: now,
      success: false,
      lockedUntil: lockoutUntil,
    });

    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutUntil,
    };
  }

  const resetAt = new Date(windowStart.getTime() + RATE_LIMIT_CONFIG.WINDOW_MINUTES * 60 * 1000);

  return {
    allowed: true,
    remainingAttempts,
    resetAt,
  };
}

// Fungsi untuk mencatat login attempt
async function recordLoginAttempt(identifier: string, success: boolean) {
  const now = new Date();
  
  await db.insert(loginAttempts).values({
    id: ulid(),
    identifier,
    attemptTime: now,
    success,
    lockedUntil: null,
  });

  // Jika berhasil, hapus semua failed attempts untuk identifier ini
  if (success) {
    const windowStart = new Date(now.getTime() - RATE_LIMIT_CONFIG.WINDOW_MINUTES * 60 * 1000);
    await db
      .delete(loginAttempts)
      .where(
        and(
          eq(loginAttempts.identifier, identifier),
          eq(loginAttempts.success, false),
          gte(loginAttempts.attemptTime, windowStart)
        )
      );
  }
}

// Fungsi untuk progressive delay (tambahan keamanan)
async function applyProgressiveDelay(attemptCount: number) {
  if (!RATE_LIMIT_CONFIG.PROGRESSIVE_DELAY) return;
  
  // Delay progresif: 0s, 1s, 2s, 4s, 8s
  const delayMs = attemptCount > 0 ? Math.min(Math.pow(2, attemptCount - 1) * 1000, 8000) : 0;
  
  if (delayMs > 0) {
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
}

// Server Action untuk Login dengan Rate Limiting
export async function loginAction(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const fingerprint = await getClientFingerprint();

    // Cek rate limit
    const rateLimitCheck = await checkRateLimit(fingerprint);

    if (!rateLimitCheck.allowed) {
      const lockoutSeconds = rateLimitCheck.lockoutUntil
        ? Math.ceil((rateLimitCheck.lockoutUntil.getTime() - Date.now()) / 1000)
        : 0;

      return {
        success: false,
        message: `Terlalu banyak percobaan login gagal. Silakan coba lagi dalam ${Math.ceil(lockoutSeconds / 60)} menit.`,
        lockoutTime: lockoutSeconds,
      };
    }

    // Apply progressive delay
    const attemptCount = RATE_LIMIT_CONFIG.MAX_ATTEMPTS - rateLimitCheck.remainingAttempts;
    await applyProgressiveDelay(attemptCount);

    // Ambil data dari form
    const rawData = {
      email: formData.get('email'),
      password: formData.get('password'),
    };

    // Validasi dengan Zod
    const validation = loginSchema.safeParse(rawData);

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

    const { email, password } = validation.data;

    // Cari user berdasarkan email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Gunakan constant-time comparison untuk mencegah timing attack
    if (!user) {
      // Lakukan dummy bcrypt compare untuk mencegah timing attack
      await bcrypt.compare(password, '$2a$10$dummyhashtopreventtimingattack1234567890');
      await recordLoginAttempt(fingerprint, false);
      
      return {
        success: false,
        message: `Email atau password salah. Sisa percobaan: ${rateLimitCheck.remainingAttempts - 1}`,
      };
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      await recordLoginAttempt(fingerprint, false);
      
      return {
        success: false,
        message: `Email atau password salah. Sisa percobaan: ${rateLimitCheck.remainingAttempts - 1}`,
      };
    }

    // Login berhasil - catat attempt dan bersihkan failed attempts
    await recordLoginAttempt(fingerprint, true);

    // Generate session
    const sessionId = generateSessionToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    // Dapatkan info client
    const { ipAddress, userAgent } = await getClientInfo();

    // Simpan session ke database
    await db.insert(sessions).values({
      id: sessionId,
      userId: user.id,
      ipAddress,
      userAgent,
      expiresAt,
    });

    // Set session cookie
    await setSessionCookie(sessionId, expiresAt);

    return {
      success: true,
      message: 'Login berhasil',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

async function isFirstUser(): Promise<boolean> {
  const userCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(users);
  
  return Number(userCount[0]?.count || 0) === 0;
}

//  registerAction
export async function registerAction(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    // Rate limiting untuk register juga
    const fingerprint = await getClientFingerprint();
    const rateLimitCheck = await checkRateLimit(`register-${fingerprint}`);

    if (!rateLimitCheck.allowed) {
      const lockoutSeconds = rateLimitCheck.lockoutUntil
        ? Math.ceil((rateLimitCheck.lockoutUntil.getTime() - Date.now()) / 1000)
        : 0;

      return {
        success: false,
        message: `Terlalu banyak percobaan registrasi. Silakan coba lagi dalam ${Math.ceil(lockoutSeconds / 60)} menit.`,
        lockoutTime: lockoutSeconds,
      };
    }

    // Ambil data dari form
    const rawData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    };

    // Validasi dengan Zod
    const validation = registerSchema.safeParse(rawData);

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

    const { name, email, password } = validation.data;

    // Cek apakah email sudah terdaftar
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser) {
      await recordLoginAttempt(`register-${fingerprint}`, false);
      
      return {
        success: false,
        message: 'Email sudah terdaftar',
        errors: {
          email: ['Email sudah digunakan'],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const firstUser = await isFirstUser();
    const userRole = firstUser ? 'admin' : 'patient';

    const userId = ulid();
    await db.insert(users).values({
      id: userId,
      name,
      email,
      password: hashedPassword,
      role: userRole,
    });

    // Catat registrasi berhasil
    await recordLoginAttempt(`register-${fingerprint}`, true);

    // Auto login setelah register
    const sessionId = generateSessionToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const { ipAddress, userAgent } = await getClientInfo();

    await db.insert(sessions).values({
      id: sessionId,
      userId,
      ipAddress,
      userAgent,
      expiresAt,
    });

    await setSessionCookie(sessionId, expiresAt);

    return {
      success: true,
      message: firstUser 
        ? 'Registrasi berhasil! Anda adalah admin pertama.' 
        : 'Registrasi berhasil',
      user: {
        id: userId,
        name,
        email,
        role: userRole,
      },
    };
  } catch (error) {
    console.error('Register error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Server Action untuk Logout
export async function logoutAction(): Promise<ActionResponse> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session_id')?.value;

    if (sessionId) {
      await db.delete(sessions).where(eq(sessions.id, sessionId));
    }

    cookieStore.delete('session_id');

    return {
      success: true,
      message: 'Logout berhasil',
    };
  } catch (error) {
    console.error('Logout error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan saat logout',
    };
  }
}

// Server Action untuk Logout dengan redirect
export async function logoutAndRedirect() {
  await logoutAction();
  redirect('/login');
}

// Fungsi helper untuk mendapatkan user yang sedang login
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session_id')?.value;

    if (!sessionId) {
      return null;
    }

    const [session] = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (!session) {
      return null;
    }

    if (new Date() > session.expiresAt) {
      await db.delete(sessions).where(eq(sessions.id, sessionId));
      cookieStore.delete('session_id');
      return null;
    }

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    return user || null;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
}

// Middleware helper untuk proteksi route
export async function requireAuth() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return user;
}

// Helper untuk cek role
export async function requireRole(allowedRoles: string[]) {
  const user = await requireAuth();
  
  if (!allowedRoles.includes(user.role)) {
    redirect('/unauthorized');
  }
  
  return user;
}

// Hapus semua session user tertentu
export async function logoutAllSessions(userId: string): Promise<ActionResponse> {
  try {
    await db.delete(sessions).where(eq(sessions.userId, userId));
    
    const cookieStore = await cookies();
    cookieStore.delete('session_id');

    return {
      success: true,
      message: 'Berhasil logout dari semua perangkat',
    };
  } catch (error) {
    console.error('Logout all sessions error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan',
    };
  }
}

// Admin function: Reset rate limit untuk user tertentu
export async function resetRateLimit(identifier: string): Promise<ActionResponse> {
  try {
    await db.delete(loginAttempts).where(eq(loginAttempts.identifier, identifier));
    
    return {
      success: true,
      message: 'Rate limit berhasil direset',
    };
  } catch (error) {
    console.error('Reset rate limit error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan',
    };
  }
}