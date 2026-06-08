import type { ExifData } from './types';

let wasmReady: Promise<void> | null = null;

async function ensureWasm(): Promise<void> {
  if (wasmReady) return wasmReady;
  wasmReady = (async () => {
    const mod = await import('../pkg/watermark_card');
    await mod.default();
  })();
  return wasmReady;
}

export async function parseExif(imageData: Uint8Array): Promise<ExifData> {
  await ensureWasm();
  const { parse_exif } = await import('../pkg/watermark_card');
  const raw = parse_exif(imageData);
  return {
    make: raw.make,
    model: raw.model,
    focal_length: raw.focal_length,
    focal_length_35mm: raw.focal_length_35mm,
    aperture: raw.aperture,
    exposure_time: raw.exposure_time,
    iso: raw.iso,
  };
}
