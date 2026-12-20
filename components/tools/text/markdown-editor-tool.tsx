"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const SAMPLE = `# Welcome to GeekTools Markdown Editor

This is a live **Markdown** editor.

## Features

- Live preview as you type
- Runs entirely in your browser
- Sanitized output (DOMPurify)

### Code sample

\`\`\`js
const greeting = "hello world"
console.log(greeting)
\`\`\`

### Table

| Feature | Status |
|---------|--------|
| Live preview | ✅ |
| Sanitization | ✅ |

> Try editing this text and see the preview update instantly.

[Link to Markdown docs](https://www.markdownguide.org)
`;

export function MarkdownEditorTool() {
  const [markdown, setMarkdown] = useState(SAMPLE);

  const [html, setHtml] = useState("");

  useEffect(() => {
    if (!markdown.trim()) {
      setHtml("");
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const [{ marked }, { default: DOMPurify }] = await Promise.all([
        import("marked"),
        import("dompurify"),
      ]);
      const raw = marked.parse(markdown, { gfm: true, breaks: true }) as string;
      const clean = DOMPurify.sanitize(raw);
      if (!cancelled) setHtml(clean);
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [markdown]);

  const handleCopy = async () => {
    const copied = await copyToClipboard(markdown);
    if (copied) {
      toast.success("Copied to clipboard");
    } else {
      toast.error("Copy failed");
    }
  };

  const handleDownloadMd = () => {
    downloadText(markdown, "document.md", "text/markdown");
    toast.success("Downloaded as document.md");
  };

  const handleExportHtml = () => {
    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Document</title></head><body>${html}</body></html>`;
    downloadText(doc, "document.html", "text/html");
    toast.success("Downloaded as document.html");
  };

  const handleReset = () => {
    setMarkdown("");
    toast.success("Cleared");
  };

  const handleLoadSample = () => setMarkdown(SAMPLE);

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="MARKDOWN"
        action={<TryExample onLoad={handleLoadSample} label="Load sample" />}
      >
        <p className="text-muted-foreground mb-2 text-xs">
          Type Markdown here. The preview updates as you type.
        </p>
        <textarea
          aria-label="Markdown text"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
          placeholder="Type your Markdown here — try # Heading, - list, or **bold**…"
          spellCheck={false}
          className="border-line bg-background text-foreground focus:border-line-strong min-h-[320px] w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm leading-relaxed outline-none"
        />
        <p className="text-muted-foreground mt-2 font-mono text-[10px]">
          {markdown.length} characters
        </p>
      </InputPanel>

      <OutputPanel
        state={html ? "success" : "idle"}
        status="READY"
        emptyIcon="¶"
        emptyTitle="Preview will appear here"
        emptyHint="Type Markdown above"
        action={
          <div className="flex items-center gap-1">
            <button type="button" onClick={handleCopy} className={ghostButton}>
              <Copy className="h-3 w-3" />
              Copy
            </button>
            <button type="button" onClick={handleDownloadMd} className={ghostButton}>
              <Download className="h-3 w-3" />
              Download
            </button>
            <button type="button" onClick={handleExportHtml} className={ghostButton}>
              Export HTML
            </button>
            <button type="button" onClick={handleReset} className={ghostButton}>
              Reset
            </button>
          </div>
        }
      >
        <div className="border-line bg-background min-h-[320px] overflow-auto rounded-md border px-4 py-3">
          <div
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </OutputPanel>
    </div>
  );
}
