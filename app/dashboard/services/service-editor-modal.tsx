'use client';

import { useState, useEffect, useActionState, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { createService, updateService } from '@/actions/service-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { editorExtensions } from '@/lib/editor-config';
import { MenuBar } from '@/components/tiptap/menu-bar';
import { EditorStyles } from '@/components/tiptap/editor-styles';

type Service = {
  id: string;
  name: string;
  description: string | null;
  price: string;
  duration: number;
  image: string | null;
};

type ServiceEditorModalProps = {
  mode: 'create' | 'edit';
  service?: Service;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
};

export function ServiceEditorModal({
  mode,
  service,
  open,
  onOpenChange,
  onSuccess,
}: ServiceEditorModalProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(
    mode === 'edit' && service?.image ? service.image : null
  );
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const hasCalledSuccessRef = useRef(false);

  // Initialize editor with service description or empty content
  const editor = useEditor({
    extensions: editorExtensions,
    content: mode === 'edit' && service?.description ? service.description : '<p>Masukkan deskripsi layanan...</p>',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-sm focus:outline-none max-w-none min-h-[200px] p-4',
      },
    },
  });

  // Setup form action based on mode
  const actionFn = mode === 'create' 
    ? createService 
    : updateService.bind(null, service!.id);

  const [state, formAction, isPending] = useActionState(actionFn, null);

  // Handle success
  useEffect(() => {
    if (state?.success && !hasCalledSuccessRef.current) {
      hasCalledSuccessRef.current = true;
      onOpenChange(false);
      onSuccess();
      formRef.current?.reset();
      editor?.commands.setContent('<p>Masukkan deskripsi layanan...</p>');
      setImagePreview(null);
      setRemoveImage(false);
    }
  }, [state, onOpenChange, onSuccess, editor]);

  // Reset on modal close
  useEffect(() => {
    if (!open) {
      hasCalledSuccessRef.current = false;
      formRef.current?.reset();
      if (mode === 'edit' && service?.description) {
        editor?.commands.setContent(service.description);
      } else {
        editor?.commands.setContent('<p>Masukkan deskripsi layanan...</p>');
      }
      setImagePreview(mode === 'edit' && service?.image ? service.image : null);
      setRemoveImage(false);
    }
  }, [open, mode, service, editor]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Format gambar tidak valid. Hanya JPG, PNG, dan WebP yang diperbolehkan.');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran gambar terlalu besar. Maksimal 5MB.');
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
    // Add description from editor
    const description = editor?.getHTML() || '';
    formData.append('description', description);

    // Add removeImage flag
    if (removeImage) {
      formData.append('removeImage', 'true');
    }

    formAction(formData);
  };

  return (
    <>
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent className="max-w-3xl mx-4 sm:mx-auto max-h-[90vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {mode === 'create' ? 'Tambah Layanan' : 'Edit Layanan'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {mode === 'create' 
                ? 'Tambahkan layanan baru ke klinik Anda'
                : 'Update informasi layanan'}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <form ref={formRef} action={handleSubmit} className="space-y-4 mt-4">
            {/* Image Upload */}
            <div>
              <Label>Gambar Layanan</Label>
              <div className="mt-2">
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full hover:bg-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-pink-600 transition-colors"
                  >
                    <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Klik untuk upload gambar</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP (Max 5MB)</p>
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
                className="focus-visible:ring-pink-600"
                placeholder="Contoh: Facial Treatment"
              />
              {state?.errors?.name && (
                <p className="text-sm text-red-600 mt-1">{state.errors.name[0]}</p>
              )}
            </div>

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
                className="focus-visible:ring-pink-600"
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
                className="focus-visible:ring-pink-600"
                placeholder="60"
              />
              {state?.errors?.duration && (
                <p className="text-sm text-red-600 mt-1">{state.errors.duration[0]}</p>
              )}
            </div>

            {/* Description with Tiptap Editor */}
            <div>
              <Label>Deskripsi Layanan</Label>
              <div className="mt-2 border rounded-lg overflow-hidden bg-white">
                <MenuBar editor={editor} />
                <div className="min-h-[200px]">
                  <EditorContent editor={editor} />
                </div>
              </div>
              {state?.errors?.description && (
                <p className="text-sm text-red-600 mt-1">{state.errors.description[0]}</p>
              )}
            </div>

            {state?.message && !state.success && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                {state.message}
              </div>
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
                {isPending ? 'Menyimpan...' : mode === 'create' ? 'Simpan' : 'Simpan Perubahan'}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      <EditorStyles />
    </>
  );
}