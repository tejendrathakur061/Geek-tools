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
  id,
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
  id?: string;
  ariaInvalid?: boolean;
}) {
  const errorId = id ? `${id}-error` : undefined;

  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={id} className="text-muted-foreground mb-2 block text-xs font-medium">
          {label}
        </label>
      ) : null}

      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={minRows}
        disabled={disabled}
        aria-invalid={ariaInvalid ?? Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`text-foreground placeholder:text-muted-foreground bg-card focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed transition-colors outline-none disabled:opacity-50 ${
          error ? "border-destructive" : "border-line"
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
