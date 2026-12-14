"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { ErrorPanel } from "@/components/tools/shared/error-panel";
import { OutputEmpty } from "@/components/tools/shared/output-empty";
import { ProcessingIndicator } from "@/components/tools/shared/processing-indicator";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";
import { countCharacters, countWords } from "@/lib/utils/text";

const LOREM_WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(
    " ",
  );

const STARTER = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeSentence(): string {
  const length = randomInt(8, 20);
  const words: string[] = [];
  for (let i = 0; i < length; i += 1) {
    words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  }
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return `${words.join(" ")}.`;
}

function generateParagraphs(count: number, startWithLorem: boolean): string {
  const paragraphs: string[] = [];
  for (let p = 0; p < count; p += 1) {
    const sentenceCount = randomInt(3, 6);
    const sentences: string[] = [];
    for (let s = 0; s < sentenceCount; s += 1) {
      if (p === 0 && s === 0 && startWithLorem) {
        sentences.push(STARTER);
      } else {
        sentences.push(makeSentence());
      }
    }
    paragraphs.push(sentences.join(" "));
  }
  return paragraphs.join("\n\n");
}

function generateSentences(count: number, startWithLorem: boolean): string {
  const sentences: string[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i === 0 && startWithLorem) {
      sentences.push(STARTER);
    } else {
      sentences.push(makeSentence());
    }
  }
  return sentences.join(" ");
}

function generateWords(count: number, startWithLorem: boolean): string {
  const words: string[] = [];
  for (let i = 0; i < count; i += 1) {
    words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
  }
  if (startWithLorem) {
    const prefix = "lorem ipsum dolor sit amet consectetur adipiscing elit".split(" ");
    if (count >= prefix.length) {
      for (let i = 0; i < prefix.length; i += 1) {
        words[i] = prefix[i];
      }
    }
  }
  return words.join(" ");
}

const UNIT_DEFAULTS: Record<string, number> = {
  paragraphs: 3,
  sentences: 5,
  words: 50,
};

const UNIT_MAX: Record<string, number> = {
  paragraphs: 20,
  sentences: 50,
  words: 500,
};

export function LoremIpsumTool() {
  const [unit, setUnit] = useState<"paragraphs" | "sentences" | "words">("paragraphs");
  const [count, setCount] = useState(UNIT_DEFAULTS.paragraphs);
  const [startWithLorem, setStartWithLorem] = useState(true);

  const { state, result, error, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const output = typeof result === "string" ? result : "";

  const maxCount = UNIT_MAX[unit];
  const invalid = count < 1 || count > maxCount || Number.isNaN(count);

  const handleUnitChange = (next: "paragraphs" | "sentences" | "words") => {
    setUnit(next);
    setCount(UNIT_DEFAULTS[next]);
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
    downloadText(output, "lorem-ipsum.txt");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    reset();
    toast.success("Reset");
  };

  const handleTryExample = () => {
    setUnit("sentences");
    setCount(3);
    setStartWithLorem(true);
  };

  useEffect(() => {
    if (invalid) return;
    const timer = setTimeout(() => {
      run(() => {
        if (unit === "paragraphs") return generateParagraphs(count, startWithLorem);
        if (unit === "sentences") return generateSentences(count, startWithLorem);
        return generateWords(count, startWithLorem);
      });
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, count, startWithLorem]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleTryExample}
          className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-4"
        >
          Try an example
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["paragraphs", "sentences", "words"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => handleUnitChange(option)}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              unit === option
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <div className="border-line bg-card flex flex-col gap-4 rounded-md border p-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">How many? (max {maxCount})</span>
          <input
            type="number"
            value={count}
            min={1}
            max={maxCount}
            onChange={(e) => setCount(Number(e.target.value))}
            className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
            disabled={isProcessing}
          />
          {invalid ? (
            <span className="text-destructive text-xs">Count must be between 1 and {maxCount}</span>
          ) : null}
        </label>

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={startWithLorem}
            onChange={(e) => setStartWithLorem(e.target.checked)}
            className="border-line bg-card accent-primary h-4 w-4 rounded border"
            disabled={isProcessing}
          />
          Start with &quot;Lorem ipsum…&quot;
        </label>
      </div>

      <ActionBar
        onCopy={output ? handleCopy : undefined}
        onDownload={output ? handleDownload : undefined}
        onReset={handleReset}
        copyDisabled={isProcessing || !output}
        downloadDisabled={isProcessing || !output}
      />

      <div>
        <p className="text-muted-foreground mb-2 font-mono text-[11px] tracking-[0.14em] uppercase">
          Output
        </p>
        {state === "processing" ? (
          <ProcessingIndicator />
        ) : state === "error" ? (
          <ErrorPanel message={error ?? "Unknown error"} />
        ) : state === "success" && output ? (
          <div className="flex flex-col gap-2">
            <textarea
              readOnly
              value={output}
              rows={10}
              className="border-line bg-card text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
            />
            <p className="text-muted-foreground text-xs">
              {countWords(output)} words · {countCharacters(output, true)} characters
            </p>
          </div>
        ) : (
          <OutputEmpty
            message="Lorem ipsum will appear here."
            hint="Adjust options above to generate."
          />
        )}
      </div>
    </div>
  );
}
