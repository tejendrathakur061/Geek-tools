"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
import { TextareaInput } from "@/components/tools/shared/textarea-input";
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

export function WordCounterTool() {
  const [text, setText] = useState("");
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
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setText("");
    toast.success("Reset");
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

  return (
    <div className="flex flex-col gap-4">
      <TextareaInput
        value={text}
        onChange={handleTextChange}
        placeholder="Paste or type text here…"
        mono={false}
        minRows={12}
        label="Text"
      />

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

      <ActionBar onCopy={handleCopy} onDownload={handleDownload} onReset={handleReset} />
    </div>
  );
}
