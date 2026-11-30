import 'server-only';
import { randomBytes } from 'node:crypto';

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Stores an image in Vercel Blob (production) or public/uploads (local dev). Returns its public URL. */
export async function saveImage(file: File, folder: string): Promise<{ url: string } | { error: string }> {
  const ext = TYPES[file.type];
  if (!ext) return { error: 'Use a JPG, PNG, WebP or AVIF image.' };
  if (file.size > MAX_UPLOAD_BYTES) return { error: 'Images must be 4 MB or smaller.' };
  const name = `${folder}/${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  // Vercel Blob connects either with a read-write token or keylessly (BLOB_STORE_ID + the deployment's OIDC token).
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    const { put } = await import('@vercel/blob');
    try {
      const blob = await put(name, file, { access: 'public', contentType: file.type });
      return { url: blob.url };
    } catch (e) {
      // A private store rejects public uploads: store privately and serve through /media/ (see app/media/[...path]).
      if (!/private access/i.test(e instanceof Error ? e.message : String(e))) throw e;
      await put(name, file, { access: 'private', contentType: file.type });
      return { url: `/media/${name}` };
    }
  }
  if (process.env.NODE_ENV === 'production') return { error: 'Image storage is not set up yet (connect Vercel Blob).' };
  const { mkdir, writeFile } = await import('node:fs/promises');
  const path = await import('node:path');
  const dest = path.join(process.cwd(), 'public', 'uploads', name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${name}` };
}
