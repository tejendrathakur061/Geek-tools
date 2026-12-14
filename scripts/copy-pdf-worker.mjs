import { copyFile, mkdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const targetDir = join(root, "public");
const target = join(targetDir, "pdf.worker.min.mjs");

try {
  const sourceStat = await stat(source);

  if (!sourceStat.isFile()) {
    throw new Error(`Not a file: ${source}`);
  }

  await mkdir(targetDir, { recursive: true });
  await copyFile(source, target);

  const targetStat = await stat(target);
  const sizeKb = Math.round(targetStat.size / 1024);

  console.log(`pdf.worker.min.mjs ready (${sizeKb} KB)`);
} catch (error) {
  console.error(
    `Failed to copy the PDF.js worker from ${source}: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}
