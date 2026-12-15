"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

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
  const hintText = hint ?? `${describeAccept(accept)} up to ${maxSizeMB}MB`;

  const handleFiles = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    const valid = files.filter((file) => file.size <= maxBytes && fileMatchesAccept(file, accept));

    if (valid.length === 0) {
      onFiles([]);
      return;
    }

    onFiles(multiple ? valid : valid.slice(0, 1));
  };

  const stateClass = disabled
    ? "border-line opacity-50 pointer-events-none"
    : dragging
      ? "border-line-strong bg-secondary/60 scale-[1.01]"
      : "border-line hover:border-line-strong hover:bg-secondary/40";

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
      className={`bg-card flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed p-8 transition-all duration-150 ${stateClass} ${pulse ? "scale-[1.02]" : ""}`}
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

      <UploadCloud className="text-muted-foreground h-6 w-6" />
      <p className="text-foreground text-sm font-medium">{label}</p>
      <p className="text-muted-foreground text-xs">{hintText}</p>
    </div>
  );
}
