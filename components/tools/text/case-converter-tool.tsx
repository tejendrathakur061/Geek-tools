"use client";

import { useState } from "react";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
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

const EXAMPLE_TEXT = "the quick brown fox jumps over the lazy dog";

export function CaseConverterTool() {
  const [urlState, setUrlState] = useUrlState({
    input: "The quick brown fox jumps over the lazy dog",
  });
  const input = urlState.input;
  const setInput = (value: string) => setUrlState({ input: value });
  const [output, setOutput] = useState("");

  const primaryConversions: { label: string; run: (value: string) => string }[] = [
    { label: "Title Case", run: (value) => toTitleCase(value) },
    { label: "Sentence case", run: (value) => toSentenceCase(value) },
    { label: "UPPERCASE", run: (value) => value.toUpperCase() },
    { label: "lowercase", run: (value) => value.toLowerCase() },
  ];

  const extraConversions: { label: string; run: (value: string) => string }[] = [
    { label: "camelCase", run: (value) => toCamelCase(value) },
    { label: "PascalCase", run: (value) => toPascalCase(value) },
    { label: "snake_case", run: (value) => toSnakeCase(value) },
    { label: "kebab-case", run: (value) => toKebabCase(value) },
    { label: "CONSTANT_CASE", run: (value) => toConstantCase(value) },
    { label: "aLtErNaTiNg", run: (value) => toAlternatingCase(value) },
    { label: "iNVERSE cASE", run: (value) => toInverseCase(value) },
  ];

  const handleConvert = (label: string, run: (value: string) => string) => {
    if (input.trim() === "") {
      toast.error("Enter some text first, then pick a style.");
      return;
    }

    setOutput(run(input));
    toast.success(`Converted to ${label}`);
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed. Select the text and copy it yourself.");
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
    setInput(EXAMPLE_TEXT);
    setOutput(toTitleCase(EXAMPLE_TEXT));
  };

  const handleShare = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success("Link copied — paste it anywhere");
    } else {
      toast.error("Copy failed. Copy the web address from your browser.");
    }
  };

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs transition-colors";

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
              className="border-line bg-card hover:bg-secondary inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs transition-colors"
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
          hint="Click a style below to convert your text."
          mono={false}
          minRows={8}
          label="Text to convert"
          id="case-converter-input"
        />

        <div className="mt-4 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {primaryConversions.map((conversion, index) => (
              <button
                key={conversion.label}
                type="button"
                onClick={() => handleConvert(conversion.label, conversion.run)}
                className={
                  index === 0
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md px-3 text-left text-xs font-medium transition-colors"
                    : "border-line bg-card hover:border-line-strong hover:bg-secondary h-10 rounded-md border px-3 text-left text-xs transition-colors"
                }
              >
                {conversion.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <AdvancedOptions label="More options">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {extraConversions.map((conversion) => (
                  <button
                    key={conversion.label}
                    type="button"
                    onClick={() => handleConvert(conversion.label, conversion.run)}
                    className="border-line bg-card hover:border-line-strong hover:bg-secondary h-10 rounded-md border px-3 text-left font-mono text-xs transition-colors"
                  >
                    {conversion.label}
                  </button>
                ))}
              </div>
            </AdvancedOptions>

            <button
              type="button"
              onClick={handleReset}
              className="text-muted-foreground hover:text-foreground ml-auto h-9 rounded-md px-3 text-sm transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </InputPanel>

      <OutputPanel
        state={output !== "" ? "success" : "idle"}
        status="READY"
        emptyIcon="Aa"
        emptyTitle="Your result will appear here"
        emptyHint="Click Title Case or any style above to convert your text"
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
          </div>
        }
      >
        <textarea
          readOnly
          value={output}
          rows={8}
          aria-label="Converted text"
          className="border-line bg-background text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
        />
      </OutputPanel>
    </div>
  );
}
