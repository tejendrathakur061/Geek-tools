import { MAX_FILE_SIZE_BYTES } from "./file";

const PDF_MAGIC = "%PDF-";

export async function isPdfFile(file: File): Promise<boolean> {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return false;
  }

  const hasPdfNameOrType =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!hasPdfNameOrType) {
    return false;
  }

  try {
    const header = await file.slice(0, PDF_MAGIC.length).arrayBuffer();
    const signature = new TextDecoder("ascii").decode(header);

    return signature.startsWith(PDF_MAGIC);
  } catch {
    return false;
  }
}

export async function validatePdfFiles(
  files: File[],
): Promise<{ valid: File[]; rejected: { file: File; reason: string }[] }> {
  const valid: File[] = [];
  const rejected: { file: File; reason: string }[] = [];

  for (const file of files) {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      rejected.push({ file, reason: "File too large (200MB limit)" });
      continue;
    }

    if (await isPdfFile(file)) {
      valid.push(file);
    } else {
      rejected.push({ file, reason: "Not a PDF file" });
    }
  }

  return { valid, rejected };
}
