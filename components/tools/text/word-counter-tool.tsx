"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";
import {
  countCharacters,
  countParagraphs,
  countSentences,
  countWords,
  estimateReadingTime,
  estimateSpeakingTime,
  WARN_TEXT_SIZE,
} from "@/lib/utils/text";

const EXAMPLE =
  "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the English alphabet.";

export function WordCounterTool() {
  const [text, setText] = useState(EXAMPLE);
  const warnedRef = useRef(false);

  const handleTextChange = (value: string) => {
    if (value.length > WARN_TEXT_SIZE && !warnedRef.current) {
      warnedRef.current = true;
      toast.warning("Very long text — live counts may lag");
    }
    setText(value);
  };

  const stats = useMemo(() => {
    const words = countWords(text);
    return {
      words,
      characters: text.length,
      charactersNoSpaces: countCharacters(text, false),
      sentences: countSentences(text),
      paragraphs: countParagraphs(text),
      lines: text.length > 0 ? text.split("\n").length : 0,
      readingTime: estimateReadingTime(words),
      speakingTime: estimateSpeakingTime(words),
    };
  }, [text]);

  const extras = useMemo(() => {
    if (stats.words === 0) return null;

    const tokens = text.split(/\s+/).filter(Boolean);
    const cleaned = tokens.map((token) => token.replace(/^[.,!?;:'"()]+|[.,!?;:'"()]+$/g, ""));
    const longest = cleaned.reduce((acc, word) => (word.length > acc.length ? word : acc), "");
    const unique = new Set(tokens.map((token) => token.toLowerCase())).size;

    return { longest, unique };
  }, [text, stats.words]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(text);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownload = () => {
    downloadText(text, "text.txt");
    toast.success("Downloaded as text.txt");
  };

  const handleReset = () => {
    setText("");
    toast.success("Cleared");
  };

  const handleTryExample = () => {
    setText(EXAMPLE);
  };

  const cells: { value: string; label: string }[] = [
    { value: String(stats.words), label: "Words" },
    { value: String(stats.characters), label: "Characters" },
    { value: String(stats.charactersNoSpaces), label: "Characters (no spaces)" },
    { value: String(stats.sentences), label: "Sentences" },
    { value: String(stats.paragraphs), label: "Paragraphs" },
    { value: String(stats.lines), label: "Lines" },
    { value: `~${stats.readingTime} min`, label: "Reading time" },
    { value: `~${stats.speakingTime} min`, label: "Speaking time" },
  ];

  const hasText = text.trim().length > 0;
  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="TEXT" action={<TryExample onLoad={handleTryExample} />}>
        <TextareaInput
          value={text}
          onChange={handleTextChange}
          placeholder="Type or paste your text here to count words…"
          hint="Start typing — words, characters, and reading time update as you go."
          mono={false}
          minRows={12}
          label="Text to count"
          id="word-counter-text"
        />
      </InputPanel>

      <OutputPanel
        state={hasText ? "success" : "idle"}
        status="READY"
        emptyIcon='"'
        emptyTitle="Word count will appear here"
        emptyHint="Start typing above"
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
        <div className="flex flex-col gap-4">
          {extras ? (
            <div className="text-muted-foreground text-xs">
              Longest word: {extras.longest || "—"} · Unique words: {extras.unique}
            </div>
          ) : null}

          <div className="border-line bg-line grid grid-cols-2 gap-px overflow-hidden rounded-md border sm:grid-cols-3 md:grid-cols-4">
            {cells.map((cell) => (
              <div key={cell.label} className="bg-card flex flex-col gap-1 p-4">
                <span className="font-mono text-2xl font-semibold tabular-nums">{cell.value}</span>
                <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                  {cell.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
