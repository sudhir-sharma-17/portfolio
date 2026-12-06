import { supabase } from './supabase';

export interface UploadOptions {
  folder: 'profile' | 'projects' | 'resume' | 'certifications';
  maxSizeMB?: number;
  allowedTypes?: string[];
}

export const storageService = {
  /**
   * Upload a file to Supabase Storage 'portfolio-assets' bucket
   */
  uploadFile: async (
    file: File,
    options: UploadOptions
  ): Promise<{ url: string | null; error: string | null }> => {
    const { folder, maxSizeMB = 5, allowedTypes } = options;

    // 1. File size validation
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return {
        url: null,
        error: `File size exceeds ${maxSizeMB}MB limit (actual: ${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
      };
    }

    // 2. File type validation
    if (allowedTypes && allowedTypes.length > 0) {
      const isAllowed = allowedTypes.some(
        (type) => file.type.toLowerCase().includes(type) || file.name.toLowerCase().endsWith(`.${type}`)
      );
      if (!isAllowed) {
        return {
          url: null,
          error: `Invalid file format. Allowed formats: ${allowedTypes.join(', ')}`,
        };
      }
    }

    // If Supabase is not configured, simulate upload via FileReader Data URL
    if (!supabase) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            url: reader.result as string,
            error: null,
          });
        };
        reader.onerror = () => {
          resolve({
            url: null,
            error: 'Failed to read local file.',
          });
        };
        reader.readAsDataURL(file);
      });
    }

    try {
      const fileExt = file.name.split('.').pop() || 'dat';
      const cleanFileName = file.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .toLowerCase();
      const uniqueFileName = `${cleanFileName}_${Date.now()}.${fileExt}`;
      const filePath = `${folder}/${uniqueFileName}`;

      const { data, error: uploadError } = await supabase.storage
        .from('portfolio-assets')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || undefined,
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        return { url: null, error: uploadError.message };
      }

      const { data: publicUrlData } = supabase.storage
        .from('portfolio-assets')
        .getPublicUrl(data.path);

      return { url: publicUrlData.publicUrl, error: null };
    } catch (err: any) {
      console.error('Storage upload exception:', err);
      return { url: null, error: err.message || 'An unexpected error occurred during upload.' };
    }
  },
};
