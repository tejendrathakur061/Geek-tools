"use client";

export function TextareaInput({
  value,
  onChange,
  placeholder,
  mono = true,
  minRows = 10,
  error,
  disabled,
  label,
  hint,
  id,
  ariaLabel,
  ariaInvalid,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
  minRows?: number;
  error?: string | null;
  disabled?: boolean;
  label?: string;
  hint?: string;
  id?: string;
  ariaLabel?: string;
  ariaInvalid?: boolean;
}) {
  const errorId = id ? `${id}-error` : undefined;
  const hintId = id ? `${id}-hint` : undefined;

  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={id}
          className="mb-2 block text-xs font-medium text-[#707375] dark:text-[#94a3b8]"
        >
          {label}
        </label>
      ) : null}

      {hint ? (
        <p id={hintId} className="mb-2 text-xs text-[#707375] dark:text-[#94a3b8]">
          {hint}
        </p>
      ) : null}

      <textarea
        id={id}
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={minRows}
        disabled={disabled}
        aria-invalid={ariaInvalid ?? Boolean(error)}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        className={`w-full resize-y rounded-xl border bg-white px-3 py-2.5 text-base leading-relaxed text-[#333333] placeholder-[#707375] transition-all duration-150 outline-none focus:ring-2 disabled:opacity-50 sm:text-sm dark:bg-[#0f172a] dark:text-[#f1f5f9] ${
          error
            ? "border-[#dc2626] focus:border-[#dc2626] focus:ring-[#dc2626]/40"
            : "border-[#e5e5e5] focus:border-[#f66213] focus:ring-[#f66213]/40 dark:border-[#334155]"
        } ${mono ? "font-mono" : ""}`}
      />

      {error ? (
        <p id={errorId} className="text-destructive mt-1 text-xs">
          {error}
        </p>
      ) : null}
    </div>
  );
}
