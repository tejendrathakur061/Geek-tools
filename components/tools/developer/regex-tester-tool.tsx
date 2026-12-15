"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE_PATTERN = "\\b\\w+@\\w+\\.\\w+\\b";
const EXAMPLE_TEST = "Contact us at hello@example.com or support@test.org";

export function RegexTesterTool() {
  const [pattern, setPattern] = useState(EXAMPLE_PATTERN);
  const [flags, setFlags] = useState("g");
  const [test, setTest] = useState(EXAMPLE_TEST);
  const [error, setError] = useState<string | null>(null);

  const result = useMemo(() => {
    if (!pattern) return null;
    try {
      const re = new RegExp(pattern, flags);
      setError(null);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      if (flags.includes("g")) {
        let m: RegExpExecArray | null;
        re.lastIndex = 0;
        while ((m = re.exec(test)) !== null) {
          matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
          if (m[0] === "") re.lastIndex++;
        }
      } else {
        const m = re.exec(test);
        if (m) matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
      }
      return { re, matches };
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e);
      setError(`That pattern isn't valid. ${detail}. Fix the pattern and try again.`);
      return null;
    }
  }, [pattern, flags, test]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(pattern);
    if (copied) toast.success("Copied pattern to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    if (!result || !result.matches.length) return;
    downloadText(result.matches.map((m) => m.match).join("\n"), "matches.txt");
    toast.success("Downloaded matches as matches.txt");
  };

  const handleTryExample = () => {
    setPattern(EXAMPLE_PATTERN);
    setTest(EXAMPLE_TEST);
    setFlags("g");
  };

  const handleReset = () => {
    setPattern("");
    setFlags("g");
    setTest("");
    setError(null);
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none font-mono";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="INPUT" sublabel="REGEX" action={<TryExample onLoad={handleTryExample} />}>
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-xs font-medium">
            Pattern to find
            <span className="text-muted-foreground font-normal">
              Type what you want to find. For example, \d+ finds numbers.
            </span>
            <input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Type what to find, like \\d+ for numbers…"
              className={inputClass}
            />
          </label>

          <AdvancedOptions>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Flags
              <span className="text-muted-foreground font-normal">
                Extra letters that change how matching works. Leave as g for most uses.
              </span>
              <input
                value={flags}
                onChange={(e) => setFlags(e.target.value)}
                placeholder="gimsuy"
                className={inputClass}
              />
            </label>
          </AdvancedOptions>

          <label className="flex flex-col gap-1 text-xs font-medium">
            Text to search in
            <span className="text-muted-foreground font-normal">
              Paste the text where you want to find matches.
            </span>
            <textarea
              value={test}
              onChange={(e) => setTest(e.target.value)}
              placeholder="Paste the text to search here…"
              rows={6}
              className="border-line bg-card text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none"
            />
          </label>
        </div>
      </InputPanel>

      <OutputPanel
        state={error ? "error" : result ? "success" : "idle"}
        status="READY"
        emptyIcon="/.*/"
        emptyTitle="Matches will appear here as you type"
        emptyHint="Type a pattern above"
        errorMessage={error ?? "That pattern isn't valid."}
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} disabled={!pattern} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!result || !result.matches.length}
              className={ghostButton}
            >
              <Download className="h-3 w-3" />
              Download
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        {result ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              {result.matches.length} match{result.matches.length === 1 ? "" : "es"}
            </p>
            <div className="border-line bg-card max-h-64 overflow-auto rounded-md border p-3 font-mono text-xs">
              {result.matches.length === 0 ? (
                <p className="text-muted-foreground">No matches.</p>
              ) : (
                result.matches.map((m, i) => (
                  <div key={i} className="mb-2">
                    <span className="text-foreground">
                      {i + 1}. {JSON.stringify(m.match)}
                    </span>
                    <span className="text-muted-foreground"> @ {m.index}</span>
                    {m.groups.length > 0 ? (
                      <span className="text-muted-foreground">
                        {" "}
                        groups: {m.groups.map((g) => JSON.stringify(g)).join(", ")}
                      </span>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </OutputPanel>
    </div>
  );
}
