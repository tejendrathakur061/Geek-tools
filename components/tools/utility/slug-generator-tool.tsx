"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";

const EXAMPLE = "Hello World! This is a Slug Example.";

export function SlugGeneratorTool() {
  const [input, setInput] = useState(EXAMPLE);
  const [separator, setSeparator] = useState<"-" | "_" | "">("-");
  const [lowercase, setLowercase] = useState(true);

  const slug = useMemo(() => {
    if (!input.trim()) return "";
    let value = input.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    value = value.replace(/[^\w\s-]/g, "");
    value = value.trim().replace(/[\s_-]+/g, separator === "" ? "" : separator);
    if (lowercase) value = value.toLowerCase();
    return value;
  }, [input, separator, lowercase]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(slug);
    if (copied) toast.success("Copied slug to clipboard");
    else toast.error("Copy failed. Select the slug and copy it yourself.");
  };

  const handleReset = () => {
    setInput("");
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="TEXT"
        action={<TryExample onLoad={() => setInput(EXAMPLE)} />}
      >
        <label className="flex flex-col gap-1 text-xs font-medium">
          Title or sentence
          <span className="text-muted-foreground font-normal">
            A slug is the short, readable part of a web address.
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a title or sentence here…"
            rows={4}
            className="border-line bg-background text-foreground placeholder:text-muted-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm outline-none"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-4">
          <label className="flex flex-col gap-1 text-xs font-medium">
            Separator
            <select
              value={separator}
              onChange={(e) => setSeparator(e.target.value as "-" | "_" | "")}
              className={inputClass}
            >
              <option value="-">Hyphen (-)</option>
              <option value="_">Underscore (_)</option>
              <option value="">None</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              className="border-line bg-card accent-primary h-4 w-4 rounded border"
            />
            Lowercase
          </label>
        </div>
      </InputPanel>

      <OutputPanel
        state={slug ? "success" : "idle"}
        status="READY"
        emptyIcon="≡"
        emptyTitle="Your slug will appear here"
        emptyHint="Type a title above to make a slug"
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleCopy}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              Reset
            </button>
          </div>
        }
      >
        <p className="border-line bg-background rounded-md border p-3 font-mono text-sm break-all">
          {slug}
        </p>
      </OutputPanel>
    </div>
  );
}
