'use server';

import { db } from '@/db/drizzle';
import { services } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ulid } from 'ulid';
import { z } from 'zod';
import { requireRole } from '@/actions/auth-actions';
import { revalidatePath } from 'next/cache';

// Import dinamis ImageKit untuk server-side
async function getImageKit() {
  const ImageKit = (await import('imagekit')).default;
  return new ImageKit({
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY!,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT!,
  });
}

const serviceSchema = z.object({
  name: z.string().min(1, 'Nama layanan wajib diisi').max(255),
  description: z.string().optional(),
  price: z.string().min(1, 'Harga wajib diisi'),
  duration: z.string().min(1, 'Durasi wajib diisi'),
});

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  serviceId?: string;
};

// Get all services (public - anyone can view)
export async function getAllServices() {
  try {
    const allServices = await db
      .select({
        id: services.id,
        name: services.name,
        image: services.image,
        description: services.description,
        price: services.price,
        duration: services.duration,
      })
      .from(services);

    return allServices;
  } catch (error) {
    console.error('Get all services error:', error);
    return [];
  }
}

// Get service by ID (public)
export async function getServiceById(serviceId: string) {
  try {
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    return service || null;
  } catch (error) {
    console.error('Get service by ID error:', error);
    return null;
  }
}

// Upload image to ImageKit
async function uploadImageToImageKit(
  file: File,
  fileName: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const imagekit = await getImageKit();
    
    // Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to ImageKit
    const uploadResponse = await imagekit.upload({
      file: buffer,
      fileName: fileName,
      folder: '/services',
      useUniqueFileName: true,
      tags: ['service'],
    });

    return {
      success: true,
      url: uploadResponse.url,
    };
  } catch (error) {
    console.error('ImageKit upload error:', error);
    return {
      success: false,
      error: 'Gagal mengupload gambar',
    };
  }
}

// Delete image from ImageKit
async function deleteImageFromImageKit(imageUrl: string): Promise<boolean> {
  try {
    const imagekit = await getImageKit();
    
    // Extract fileId from URL
    // ImageKit URL format: https://ik.imagekit.io/your_id/services/filename.jpg
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];
    
    // List files to find the fileId
    const files = await imagekit.listFiles({
      searchQuery: `name="${fileName}"`,
    });

    if (files.length > 0) {
      await imagekit.deleteFile(files[0].fileId);
      return true;
    }

    return false;
  } catch (error) {
    console.error('ImageKit delete error:', error);
    return false;
  }
}

// Create service (admin and staff only)
export async function createService(
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin', 'staff']);

    const rawData = {
      name: formData.get('name'),
      description: formData.get('description') || '',
      price: formData.get('price'),
      duration: formData.get('duration'),
    };

    const validation = serviceSchema.safeParse(rawData);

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

    const { name, description, price, duration } = validation.data;

    // Handle image upload
    const imageFile = formData.get('image') as File | null;
    let imageUrl: string | null = null;

    if (imageFile && imageFile.size > 0) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(imageFile.type)) {
        return {
          success: false,
          message: 'Format gambar tidak valid. Hanya JPG, PNG, dan WebP yang diperbolehkan.',
        };
      }

      // Validate file size (max 5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return {
          success: false,
          message: 'Ukuran gambar terlalu besar. Maksimal 5MB.',
        };
      }

      const uploadResult = await uploadImageToImageKit(imageFile, imageFile.name);

      if (!uploadResult.success) {
        return {
          success: false,
          message: uploadResult.error || 'Gagal mengupload gambar',
        };
      }

      imageUrl = uploadResult.url!;
    }

    const serviceId = ulid();

    await db.insert(services).values({
      id: serviceId,
      name,
      description: description || null,
      price,
      duration: parseInt(duration),
      image: imageUrl,
    });

    revalidatePath('/dashboard/services');
    revalidatePath('/services');

    return {
      success: true,
      message: 'Layanan berhasil ditambahkan',
      serviceId,
    };
  } catch (error) {
    console.error('Create service error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Update service (admin and staff only)
export async function updateService(
  serviceId: string,
  prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    await requireRole(['admin', 'staff']);

    // Get existing service
    const [existingService] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    if (!existingService) {
      return {
        success: false,
        message: 'Layanan tidak ditemukan',
      };
    }

    const rawData = {
      name: formData.get('name'),
      description: formData.get('description') || '',
      price: formData.get('price'),
      duration: formData.get('duration'),
    };

    const validation = serviceSchema.safeParse(rawData);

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

    const { name, description, price, duration } = validation.data;

    // Handle image upload
    const imageFile = formData.get('image') as File | null;
    const removeImage = formData.get('removeImage') === 'true';
    let imageUrl = existingService.image;

    // Remove old image if requested
    if (removeImage && existingService.image) {
      await deleteImageFromImageKit(existingService.image);
      imageUrl = null;
    }

    // Upload new image
    if (imageFile && imageFile.size > 0) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(imageFile.type)) {
        return {
          success: false,
          message: 'Format gambar tidak valid. Hanya JPG, PNG, dan WebP yang diperbolehkan.',
        };
      }

      // Validate file size (max 5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return {
          success: false,
          message: 'Ukuran gambar terlalu besar. Maksimal 5MB.',
        };
      }

      // Delete old image if exists
      if (existingService.image) {
        await deleteImageFromImageKit(existingService.image);
      }

      const uploadResult = await uploadImageToImageKit(imageFile, imageFile.name);

      if (!uploadResult.success) {
        return {
          success: false,
          message: uploadResult.error || 'Gagal mengupload gambar',
        };
      }

      imageUrl = uploadResult.url!;
    }

    await db
      .update(services)
      .set({
        name,
        description: description || null,
        price,
        duration: parseInt(duration),
        image: imageUrl,
      })
      .where(eq(services.id, serviceId));

    revalidatePath('/dashboard/services');
    revalidatePath('/services');

    return {
      success: true,
      message: 'Layanan berhasil diupdate',
    };
  } catch (error) {
    console.error('Update service error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Delete service (admin only)
export async function deleteService(serviceId: string): Promise<ActionResponse> {
  try {
    await requireRole(['admin']);

    // Get service to delete image
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.id, serviceId))
      .limit(1);

    if (!service) {
      return {
        success: false,
        message: 'Layanan tidak ditemukan',
      };
    }

    // Delete image from ImageKit if exists
    if (service.image) {
      await deleteImageFromImageKit(service.image);
    }

    // Delete service from database
    await db.delete(services).where(eq(services.id, serviceId));

    revalidatePath('/dashboard/services');
    revalidatePath('/services');

    return {
      success: true,
      message: 'Layanan berhasil dihapus',
    };
  } catch (error) {
    console.error('Delete service error:', error);
    return {
      success: false,
      message: 'Terjadi kesalahan pada server',
    };
  }
}

// Get ImageKit upload auth parameters (for client-side upload if needed)
export async function getImageKitAuthParams() {
  try {
    await requireRole(['admin', 'staff']);

    const imagekit = await getImageKit();
    const authenticationParameters = imagekit.getAuthenticationParameters();

    return {
      success: true,
      ...authenticationParameters,
      publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY,
    };
  } catch (error) {
    console.error('Get ImageKit auth params error:', error);
    return {
      success: false,
      message: 'Gagal mendapatkan parameter autentikasi',
    };
  }
}