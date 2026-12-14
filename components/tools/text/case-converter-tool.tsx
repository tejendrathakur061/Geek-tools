"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";
import {
  toAlternatingCase,
  toCamelCase,
  toConstantCase,
  toInverseCase,
  toKebabCase,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
} from "@/lib/utils/text";

export function CaseConverterTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const disabled = input.trim() === "";

  const conversions: { label: string; run: () => string }[] = [
    { label: "UPPERCASE", run: () => input.toUpperCase() },
    { label: "lowercase", run: () => input.toLowerCase() },
    { label: "Title Case", run: () => toTitleCase(input) },
    { label: "Sentence case", run: () => toSentenceCase(input) },
    { label: "camelCase", run: () => toCamelCase(input) },
    { label: "PascalCase", run: () => toPascalCase(input) },
    { label: "snake_case", run: () => toSnakeCase(input) },
    { label: "kebab-case", run: () => toKebabCase(input) },
    { label: "CONSTANT_CASE", run: () => toConstantCase(input) },
    { label: "aLtErNaTiNg", run: () => toAlternatingCase(input) },
    { label: "iNVERSE cASE", run: () => toInverseCase(input) },
  ];

  const handleConvert = (run: () => string) => {
    setOutput(run());
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(output, "converted.txt");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    toast.success("Reset");
  };

  return (
    <div className="flex flex-col gap-4">
      <TextareaInput
        value={input}
        onChange={setInput}
        placeholder="Paste text to convert…"
        mono={false}
        minRows={8}
        label="Input"
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {conversions.map((conversion) => (
          <button
            key={conversion.label}
            type="button"
            onClick={() => handleConvert(conversion.run)}
            disabled={disabled}
            className="border-line bg-card hover:border-line-strong hover:bg-secondary rounded-md border px-3 py-2 text-left font-mono text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            {conversion.label}
          </button>
        ))}
      </div>

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {output !== "" ? (
          <textarea
            readOnly
            value={output}
            rows={8}
            className="border-line bg-card text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
          />
        ) : (
          <OutputEmpty
            message="Converted text will appear here."
            hint="Pick a case above — or paste text to start."
          />
        )}
      </div>

      <ActionBar
        onCopy={output ? handleCopy : undefined}
        onDownload={output ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={!output}
        downloadDisabled={!output}
      />
    </div>
  );
}
