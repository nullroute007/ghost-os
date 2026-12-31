export interface ExifResult {
  name: string;
  mime: string;
  sizeKB: number;
  width: number;
  height: number;
  hasExifMarker: boolean;
  cleanDataUrl: string;
}

export async function inspectAndStripImage(file: File): Promise<ExifResult> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const hasExifMarker = bytes.length > 12 && bytes[0] === 0xff && bytes[1] === 0xd8 &&
    String.fromCharCode(...bytes.slice(6, 10)) === 'Exif';

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const cleanDataUrl = canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.92);
  return {
    name: file.name,
    mime: file.type || 'image/jpeg',
    sizeKB: Number((file.size / 1024).toFixed(1)),
    width: canvas.width,
    height: canvas.height,
    hasExifMarker,
    cleanDataUrl,
  };
}
