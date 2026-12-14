export const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024;
export const WARN_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export const SUPPORTED_IMAGE_MIMES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

async function readMagicBytes(file: File): Promise<Uint8Array> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  return new Uint8Array(buffer);
}

function hasPngMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  );
}

function hasJpegMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function hasWebpMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const riff =
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46; // F
  const webp =
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50; // P
  return riff && webp;
}

export async function isImageFile(file: File): Promise<boolean> {
  if (file.size > MAX_IMAGE_SIZE_BYTES) return false;

  const mimeOk = SUPPORTED_IMAGE_MIMES.includes(file.type.toLowerCase());
  const nameOk = /\.(png|jpe?g|webp)$/i.test(file.name);
  if (!mimeOk && !nameOk) return false;

  let bytes: Uint8Array;
  try {
    bytes = await readMagicBytes(file);
  } catch {
    return false;
  }

  if (hasPngMagic(bytes)) return true;
  if (hasJpegMagic(bytes)) return true;
  if (hasWebpMagic(bytes)) return true;

  return false;
}

export async function validateImageFiles(
  files: File[],
): Promise<{ valid: File[]; rejected: { file: File; reason: string }[] }> {
  const valid: File[] = [];
  const rejected: { file: File; reason: string }[] = [];

  for (const file of files) {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      rejected.push({ file, reason: "File too large (20MB limit)" });
      continue;
    }

    const ok = await isImageFile(file);
    if (!ok) {
      rejected.push({ file, reason: "Not a supported image (PNG, JPEG, or WebP)" });
      continue;
    }

    valid.push(file);
  }

  return { valid, rejected };
}

export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      if (image.naturalWidth === 0 || image.naturalHeight === 0) {
        reject(new Error("Image has zero dimensions"));
        return;
      }
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    image.src = url;
  });
}

export function getImageExtensionFromMime(mime: string): string {
  const normalized = mime.toLowerCase();
  if (normalized === "image/png") return "png";
  if (normalized === "image/jpeg" || normalized === "image/jpg") return "jpg";
  if (normalized === "image/webp") return "webp";
  return "png";
}
