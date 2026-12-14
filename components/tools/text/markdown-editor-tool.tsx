"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { toast } from "sonner";
import { ActionBar } from "@/components/tools/shared/action-bar";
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

  const html = useMemo(() => {
    if (!markdown.trim()) return "";
    const raw = marked.parse(markdown, { gfm: true, breaks: true }) as string;
    if (typeof window === "undefined") return "";
    return DOMPurify.sanitize(raw);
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
    toast.success("Downloaded");
  };

  const handleExportHtml = () => {
    const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Document</title></head><body>${html}</body></html>`;
    downloadText(doc, "document.html", "text/html");
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setMarkdown("");
    toast.success("Reset");
  };

  const handleLoadSample = () => setMarkdown(SAMPLE);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleLoadSample}
          className="text-muted-foreground hover:text-foreground text-xs underline underline-offset-4"
        >
          Load sample markdown
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
            Markdown
          </p>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            placeholder="Type markdown here…"
            spellCheck={false}
            className="border-line bg-card text-foreground focus:border-line-strong min-h-[500px] w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm leading-relaxed outline-none"
          />
          <p className="text-muted-foreground text-xs">{markdown.length} characters</p>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground font-mono text-xs tracking-[0.14em] uppercase">
            Preview
          </p>
          <div className="border-line bg-card min-h-[500px] overflow-auto rounded-md border px-4 py-3">
            {html ? (
              <div
                className="prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <p className="text-muted-foreground text-xs">Preview will appear here…</p>
            )}
          </div>
        </div>
      </div>

      <ActionBar onCopy={handleCopy} onDownload={handleDownloadMd} onReset={handleReset}>
        <button
          type="button"
          onClick={handleExportHtml}
          className="border-line bg-card text-foreground hover:bg-secondary h-8 rounded-md border px-3 text-xs transition-colors"
        >
          Export HTML
        </button>
      </ActionBar>
    </div>
  );
}
