'use client';

import { useState, useEffect, useActionState, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { createService, updateService } from '@/actions/service-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { X, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { editorExtensions } from '@/lib/editor-config';
import { MenuBar } from '@/components/tiptap/menu-bar';
import { EditorStyles } from '@/components/tiptap/editor-styles';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/sonner';
import Link from 'next/link';

type Service = {
  id: string;
  name: string;
  description: string | null;
  price: string;
  duration: number;
  image: string | null;
};

type ServiceFormProps = {
  mode: 'create' | 'edit';
  service?: Service;
};

export default function ServiceForm({ mode, service }: ServiceFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(
    mode === 'edit' && service?.image ? service.image : null
  );
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hasRedirectedRef = useRef(false);
  const router = useRouter();
  const { toast } = useToast();

  // Initialize editor
  const editor = useEditor({
    extensions: editorExtensions,
    content: mode === 'edit' && service?.description ? service.description : '<p>Masukkan deskripsi layanan...</p>',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-sm focus:outline-none max-w-none min-h-[300px] p-4',
      },
    },
  });

  // Setup form action
  const actionFn = mode === 'create' 
    ? createService 
    : updateService.bind(null, service!.id);

  const [state, formAction, isPending] = useActionState(actionFn, null);

  // Handle success - dengan flag untuk prevent multiple redirects
  useEffect(() => {
    if (state?.success && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true;
      toast.success(state.message);
      router.push('/dashboard/services');
    } else if (state?.message && !state.success) {
      toast.error(state.message);
    }
  }, [state?.success, state?.message]); // Hanya dependency yang spesifik

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Format gambar tidak valid. Hanya JPG, PNG, dan WebP yang diperbolehkan.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ukuran gambar terlalu besar. Maksimal 5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setRemoveImage(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setRemoveImage(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (formData: FormData) => {
    const description = editor?.getHTML() || '';
    formData.append('description', description);

    if (removeImage) {
      formData.append('removeImage', 'true');
    }

    formAction(formData);
  };

  return (
    <>
      <Card>
        <CardContent className="p-6">
          <form ref={formRef} action={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <Label>Gambar Layanan</Label>
              <div className="mt-2">
                {imagePreview ? (
                  <div className="relative inline-block w-full">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 shadow-lg"
                      disabled={isPending}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => !isPending && fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-pink-600 transition-colors"
                  >
                    <ImageIcon className="w-16 h-16 mx-auto text-gray-400 mb-3" />
                    <p className="text-base text-gray-600 font-medium">Klik untuk upload gambar</p>
                    <p className="text-sm text-gray-400 mt-2">JPG, PNG, WebP (Max 5MB)</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  name="image"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Name */}
            <div>
              <Label htmlFor="name">Nama Layanan *</Label>
              <Input
                id="name"
                name="name"
                defaultValue={mode === 'edit' ? service?.name : ''}
                required
                disabled={isPending}
                className="focus-visible:ring-pink-600 mt-2"
                placeholder="Contoh: Facial Treatment"
              />
              {state?.errors?.name && (
                <p className="text-sm text-red-600 mt-1">{state.errors.name[0]}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Price */}
              <div>
                <Label htmlFor="price">Harga (IDR) *</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  defaultValue={mode === 'edit' ? service?.price : ''}
                  required
                  disabled={isPending}
                  className="focus-visible:ring-pink-600 mt-2"
                  placeholder="150000"
                />
                {state?.errors?.price && (
                  <p className="text-sm text-red-600 mt-1">{state.errors.price[0]}</p>
                )}
              </div>

              {/* Duration */}
              <div>
                <Label htmlFor="duration">Durasi (menit) *</Label>
                <Input
                  id="duration"
                  name="duration"
                  type="number"
                  defaultValue={mode === 'edit' ? service?.duration : ''}
                  required
                  disabled={isPending}
                  className="focus-visible:ring-pink-600 mt-2"
                  placeholder="60"
                />
                {state?.errors?.duration && (
                  <p className="text-sm text-red-600 mt-1">{state.errors.duration[0]}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <Label>Deskripsi Layanan</Label>
              <div className="mt-2 border rounded-lg overflow-hidden bg-white">
                <MenuBar editor={editor} />
                <div className="min-h-[300px]">
                  <EditorContent editor={editor} />
                </div>
              </div>
              {state?.errors?.description && (
                <p className="text-sm text-red-600 mt-1">{state.errors.description[0]}</p>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Link href="/dashboard/services" className="flex-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  className="w-full"
                >
                  Batal
                </Button>
              </Link>
              <Button
                type="submit"
                disabled={isPending}
                className="flex-1 bg-pink-600 hover:bg-pink-700"
              >
                {isPending ? 'Menyimpan...' : mode === 'create' ? 'Simpan' : 'Menyimpan'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <EditorStyles />
    </>
  );
}