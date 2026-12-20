"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { useToolState } from "@/lib/hooks/use-tool-state";
import { useUrlState } from "@/lib/hooks/use-url-state";
import { copyToClipboard } from "@/lib/utils/copy";
import { Copy, Download } from "lucide-react";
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
  const [urlState, setUrlState] = useUrlState({
    unit: "paragraphs",
    count: "3",
    startWithLorem: "true",
  });
  const unit = (
    ["paragraphs", "sentences", "words"].includes(urlState.unit) ? urlState.unit : "paragraphs"
  ) as "paragraphs" | "sentences" | "words";
  const count = urlState.count === "" ? Number.NaN : Number(urlState.count);
  const startWithLorem = urlState.startWithLorem === "true";
  const setCount = (value: string) => setUrlState({ count: value });
  const setStartWithLorem = (value: boolean) => setUrlState({ startWithLorem: String(value) });

  const { state, result, run, reset } = useToolState<string>();

  const isProcessing = state === "processing";
  const output = typeof result === "string" ? result : "";

  const maxCount = UNIT_MAX[unit];
  const invalid = count < 1 || count > maxCount || Number.isNaN(count);

  const buildText = (
    targetUnit: "paragraphs" | "sentences" | "words",
    targetCount: number,
    targetStarter: boolean,
  ) => {
    if (targetUnit === "paragraphs") return generateParagraphs(targetCount, targetStarter);
    if (targetUnit === "sentences") return generateSentences(targetCount, targetStarter);
    return generateWords(targetCount, targetStarter);
  };

  const handleUnitChange = (next: "paragraphs" | "sentences" | "words") => {
    setUrlState({ unit: next, count: String(UNIT_DEFAULTS[next]) });
  };

  const handleGenerate = () => {
    if (invalid) {
      toast.error(`Enter a number between 1 and ${maxCount} in More options.`);
      return;
    }

    run(() => buildText(unit, count, startWithLorem));
    toast.success(`Generated ${count} ${unit}`);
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
    downloadText(output, "lorem-ipsum.txt");
    toast.success("Downloaded as lorem-ipsum.txt");
  };

  const handleReset = () => {
    setUrlState({ unit: "paragraphs", count: "3", startWithLorem: "true" });
    reset();
    toast.success("Cleared");
  };

  const handleShare = async () => {
    const copied = await copyToClipboard(window.location.href);
    if (copied) {
      toast.success("Link copied — paste it anywhere");
    } else {
      toast.error("Copy failed. Copy the web address from your browser.");
    }
  };

  const handleTryExample = () => {
    setUrlState({
      unit: "paragraphs",
      count: String(UNIT_DEFAULTS.paragraphs),
      startWithLorem: "true",
    });
    run(() => generateParagraphs(UNIT_DEFAULTS.paragraphs, true));
  };

  useEffect(() => {
    if (invalid) return;
    const timer = setTimeout(() => {
      run(() => buildText(unit, count, startWithLorem));
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, count, startWithLorem]);

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-8 items-center gap-1 rounded-md px-2.5 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="SETUP"
        sublabel="DEFAULTS READY"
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
        <div className="flex flex-col gap-3">
          <p className="text-muted-foreground text-xs">
            Generates 3 placeholder paragraphs by default. Click the button below for new text.
          </p>

          <AdvancedOptions label="More options">
            <div className="border-line bg-background/50 flex flex-col gap-4 rounded-md border p-3">
              <div className="flex flex-wrap items-center gap-2">
                {(["paragraphs", "sentences", "words"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleUnitChange(option)}
                    className={`h-9 rounded-md border px-3 text-xs transition-colors ${
                      unit === option
                        ? "border-line-strong bg-secondary text-foreground"
                        : "border-line bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">How many? (1 to {maxCount})</span>
                <span className="text-muted-foreground text-xs">
                  Pick how much placeholder text you need.
                </span>
                <input
                  type="number"
                  value={Number.isNaN(count) ? "" : count}
                  min={1}
                  max={maxCount}
                  onChange={(e) => setCount(e.target.value)}
                  className="border-line bg-card text-foreground focus:border-line-strong h-9 rounded-md border px-3 text-sm transition-colors outline-none"
                  disabled={isProcessing}
                />
              </label>

              <label className="flex min-h-10 items-center gap-2 text-xs sm:min-h-0">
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
          </AdvancedOptions>
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isProcessing}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-50"
        >
          {isProcessing ? "Generating…" : "Generate placeholder text"}
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          className="text-muted-foreground hover:text-foreground h-10 rounded-md px-3 text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={invalid ? "error" : state}
        status="READY"
        emptyIcon="..."
        emptyTitle="Your result will appear here"
        emptyHint="Click Generate placeholder text above to create text"
        errorMessage={`Count must be between 1 and ${maxCount}. Open More options and enter a valid number.`}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} disabled={!output} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!output}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              Download
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <textarea
            readOnly
            value={output}
            rows={10}
            aria-label="Generated placeholder text"
            className="border-line bg-background text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
          />
          <p className="text-muted-foreground text-xs">
            {countWords(output)} words · {countCharacters(output, true)} characters
          </p>
        </div>
      </OutputPanel>
    </div>
  );
}
