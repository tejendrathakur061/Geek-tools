"use client";

import { useState } from "react";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { toast } from "sonner";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { Copy, Download } from "lucide-react";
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
  const [urlState, setUrlState] = useUrlState({
    input: "The quick brown fox jumps over the lazy dog",
  });
  const input = urlState.input;
  const setInput = (value: string) => setUrlState({ input: value });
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
    toast.success("Downloaded as converted.txt");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    toast.success("Cleared");
  };

  const handleTryExample = () => {
    setInput("the quick brown fox jumps over the lazy dog");
    setOutput("");
  };

  const handleShare = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success("Link copied — paste it anywhere");
    } else {
      toast.error("Copy failed");
    }
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="TEXT"
        action={
          <div className="flex items-center gap-3">
            <TryExample onLoad={handleTryExample} />
            <button
              type="button"
              onClick={handleShare}
              className="border-line bg-card hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Share
            </button>
          </div>
        }
      >
        <TextareaInput
          value={input}
          onChange={setInput}
          placeholder="Type or paste the text you want to change…"
          hint="Then pick a letter style below."
          mono={false}
          minRows={8}
          label="Text to convert"
          id="case-converter-input"
        />

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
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
      </InputPanel>

      <OutputPanel
        state={output !== "" ? "success" : "idle"}
        status="READY"
        emptyIcon="Aa"
        emptyTitle="Converted text will appear here"
        emptyHint="Pick a case above — or paste text to start"
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleDownload} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        <textarea
          readOnly
          value={output}
          rows={8}
          className="border-line bg-background text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
        />
      </OutputPanel>
    </div>
  );
}
