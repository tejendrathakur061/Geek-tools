export type ColorBlindnessType = "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia";

const MATRICES: Record<ColorBlindnessType, number[][]> = {
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

export function colorMatrixFor(type: ColorBlindnessType): number[][] {
  return MATRICES[type].map((row) => [...row]);
}

export function applyColorMatrix(imageData: ImageData, type: ColorBlindnessType): ImageData {
  const matrix = MATRICES[type];
  const src = imageData.data;
  const out = new ImageData(imageData.width, imageData.height);
  const dst = out.data;

  for (let i = 0; i < src.length; i += 4) {
    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    const a = src[i + 3];

    const nr = matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b;
    const ng = matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b;
    const nb = matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b;

    dst[i] = Math.min(255, Math.max(0, Math.round(nr)));
    dst[i + 1] = Math.min(255, Math.max(0, Math.round(ng)));
    dst[i + 2] = Math.min(255, Math.max(0, Math.round(nb)));
    dst[i + 3] = a;
  }

  return out;
}
