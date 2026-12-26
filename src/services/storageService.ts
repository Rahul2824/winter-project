import { supabase } from '../lib/supabase';

const BUCKET = 'donation-images';
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, WebP or GIF images are allowed.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'Each image must be smaller than 5 MB.';
  }
  return null;
}

function safeName(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? 'jpg';
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
}

/**
 * Uploads images to the donation-images bucket and returns the storage
 * paths (stored in the donation row). Paths are resolved to public URLs
 * whenever images are displayed.
 */
export async function uploadDonationImages(files: File[], userId: string): Promise<string[]> {
  const paths: string[] = [];
  for (const file of files) {
    const err = validateImageFile(file);
    if (err) throw new Error(err);
    const path = `${userId}/${safeName(file.name)}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });
    if (error) throw error;
    paths.push(path);
  }
  return paths;
}

export function resolveImageUrl(path: string): string {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export function resolveImageUrls(paths: string[]): string[] {
  return paths.map((p) => resolveImageUrl(p));
}
