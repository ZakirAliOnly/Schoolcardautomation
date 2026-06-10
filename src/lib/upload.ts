import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export async function saveImageUpload(
  file: File,
  folder: 'designs' | 'photos'
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only PNG, JPEG or WebP images are allowed.');
  }

  const ext = path.extname(file.name).toLowerCase() || '.png';
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', folder);

  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  return `/uploads/${folder}/${filename}`;
}
