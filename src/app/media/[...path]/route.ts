import { get } from '@vercel/blob';

// Serves images uploaded to a private Vercel Blob store. Paths are the unique names saveImage()
// creates (folder/timestamp-random.ext), so responses can be cached for a long time.
const SAFE = /^(case|article|team|misc)\/[0-9]+-[0-9a-f]{12}\.(jpg|png|webp|avif)$/;

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const pathname = (await params).path.join('/');
  if (!SAFE.test(pathname)) return new Response('Not found', { status: 404 });
  try {
    const r = await get(pathname, { access: 'private' });
    if (!r || r.statusCode !== 200) return new Response('Not found', { status: 404 });
    return new Response(r.stream, {
      headers: {
        'Content-Type': r.blob.contentType || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (e) {
    console.error('media fetch failed', pathname, e);
    return new Response('Not found', { status: 404 });
  }
}
