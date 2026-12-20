"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

function describeAccept(accept?: string): string {
  if (!accept) {
    return "Files";
  }

  const labels = accept
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) =>
      token
        .replace(/^\./, "")
        .replace(/^application\//, "")
        .replace(/^image\//, "")
        .replace(/^text\//, "")
        .replace(/\*$/, "")
        .replace(/\/$/, ""),
    )
    .filter(Boolean)
    .map((token) => token.toUpperCase());

  return labels.length > 0 ? labels.join(", ") : "Files";
}

function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) {
    return true;
  }

  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) {
      return name.endsWith(token);
    }

    if (token.endsWith("/*")) {
      return type.startsWith(token.slice(0, -1));
    }

    return type === token;
  });
}

export function FileDropzone({
  accept,
  multiple = false,
  maxSizeMB = 50,
  onFiles,
  label = "Drop files here or click to browse",
  hint,
  disabled = false,
}: {
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFiles: (files: File[]) => void;
  label?: string;
  hint?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pulse, setPulse] = useState(false);

  const maxBytes = maxSizeMB * 1024 * 1024;
  const acceptLabel = describeAccept(accept);
  const hintText = hint ?? `${acceptLabel} up to ${maxSizeMB}MB — any normal file works`;

  const handleFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) {
      return;
    }

    const wrongType = files.filter((file) => !fileMatchesAccept(file, accept));
    const tooLarge = files.filter(
      (file) => fileMatchesAccept(file, accept) && file.size > maxBytes,
    );
    const valid = files.filter((file) => file.size <= maxBytes && fileMatchesAccept(file, accept));

    if (valid.length === 0) {
      if (tooLarge.length > 0) {
        toast.error(`File is larger than ${maxSizeMB}MB. Try a smaller file.`);
      } else if (wrongType.length > 0) {
        toast.error(`Unsupported file type. Choose ${acceptLabel} files.`);
      }
      onFiles([]);
      return;
    }

    if (tooLarge.length > 0 || wrongType.length > 0) {
      toast.info(`Skipped ${files.length - valid.length} unsupported or oversized file(s).`);
    }

    onFiles(multiple ? valid : valid.slice(0, 1));
  };

  const stateClass = disabled
    ? "border-[#e5e5e5] dark:border-[#334155] opacity-50 pointer-events-none"
    : dragging
      ? "border-[#f66213] bg-[#eff7fd] dark:bg-[#1e3a5f] scale-[1.01]"
      : "border-[#e5e5e5] dark:border-[#334155] hover:border-[#f66213] hover:bg-[#eff7fd] dark:bg-[#1e3a5f]/40";

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) {
          setDragging(true);
        }
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) {
          handleFiles(event.dataTransfer.files);
          setPulse(true);
          window.setTimeout(() => setPulse(false), 150);
        }
      }}
      className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed bg-white p-6 transition-all duration-150 sm:p-8 dark:bg-[#0f172a] ${stateClass} ${pulse ? "scale-[1.02]" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <UploadCloud className="h-8 w-8 text-[#707375] sm:h-10 sm:w-10 dark:text-[#94a3b8]" />
      <p className="text-sm font-medium text-[#333333] dark:text-[#f1f5f9]">{label}</p>
      <p className="text-xs text-[#707375] dark:text-[#94a3b8]">{hintText}</p>
    </div>
  );
}
