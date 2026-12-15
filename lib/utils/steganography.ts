async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

export async function encodeTextInImage(imageFile: File, text: string): Promise<Blob> {
  const img = await loadImage(imageFile);

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const textBytes = new TextEncoder().encode(text);
  const payload = new Uint8Array(4 + textBytes.length);
  const view = new DataView(payload.buffer);
  view.setUint32(0, textBytes.length, false);
  payload.set(textBytes, 4);

  const totalBits = payload.length * 8;
  const capacity = Math.floor(data.length / 4) * 3;
  if (totalBits > capacity) {
    throw new Error("Image is too small to hide this text");
  }

  let bitIndex = 0;
  for (let i = 0; i < data.length && bitIndex < totalBits; i++) {
    if (i % 4 === 3) continue; // skip alpha
    const byteIndex = Math.floor(bitIndex / 8);
    const bitPos = 7 - (bitIndex % 8);
    const bit = (payload[byteIndex] >> bitPos) & 1;
    data[i] = (data[i] & 0xfe) | bit;
    bitIndex++;
  }

  ctx.putImageData(imageData, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode image"));
    }, "image/png");
  });
}

export async function decodeTextFromImage(imageFile: File): Promise<string> {
  const img = await loadImage(imageFile);

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const channelBits: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i % 4 === 3) continue;
    channelBits.push(data[i] & 1);
  }

  const capacityBytes = Math.floor(channelBits.length / 8);
  if (channelBits.length < 32) {
    throw new Error("No hidden message found");
  }

  let length = 0;
  for (let i = 0; i < 32; i++) {
    length = (length << 1) | channelBits[i];
  }

  if (length <= 0 || length > capacityBytes - 4) {
    throw new Error("No hidden message found");
  }

  const totalBitsNeeded = 32 + length * 8;
  if (totalBitsNeeded > channelBits.length) {
    throw new Error("No hidden message found");
  }

  const bytes = new Uint8Array(length);
  for (let b = 0; b < length; b++) {
    let byte = 0;
    for (let bit = 0; bit < 8; bit++) {
      byte = (byte << 1) | channelBits[32 + b * 8 + bit];
    }
    bytes[b] = byte;
  }

  try {
    return new TextDecoder().decode(bytes);
  } catch {
    throw new Error("No hidden message found");
  }
}
