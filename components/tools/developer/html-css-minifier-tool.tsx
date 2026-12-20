"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  fieldLabel,
  ghostButton,
  monoOutput,
  primaryButton,
  secondaryButton,
  textArea,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const EXAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <!-- Page settings -->
    <meta charset="utf-8" />
    <title>My Page</title>
  </head>
  <body>
    <header class="site-header">
      <h1>Hello, world!</h1>
    </header>
    <!-- Main content -->
    <main>
      <p>This page has   extra   spaces and comments.</p>
    </main>
  </body>
</html>`;

const EXAMPLE_CSS = `/* Main button styles */
.button {
  background-color: #4f46e5;
  color: white;
  padding: 12px 24px;
  border-radius: 9999px;
}

.button:hover {
  background-color: #4338ca;
}`;

function minifyHtml(input: string): string {
  const protectedBlocks: string[] = [];
  let html = input.replace(/<(pre|textarea|script|style)(\s[^>]*)?>[\s\S]*?<\/\1>/gi, (match) => {
    protectedBlocks.push(match);
    return `__GT_BLOCK_${protectedBlocks.length - 1}__`;
  });
  html = html.replace(/<!--(?!\[if)[\s\S]*?-->/g, "");
  html = html.replace(/\s+/g, " ");
  html = html.replace(/>\s+</g, "><");
  html = html.trim();
  html = html.replace(/__GT_BLOCK_(\d+)__/g, (_, index: string) => {
    return protectedBlocks[Number(index)] ?? "";
  });
  return html;
}

function minifyCss(input: string): string {
  const strings: string[] = [];
  let css = input.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, (match) => {
    strings.push(match);
    return `__GT_STR_${strings.length - 1}__`;
  });
  css = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
  css = css.replace(/__GT_STR_(\d+)__/g, (_, index: string) => strings[Number(index)] ?? "");
  return css;
}

function byteSize(text: string): string {
  const bytes = new TextEncoder().encode(text).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function HtmlCssMinifierTool() {
  const [mode, setMode] = useState<"html" | "css">("html");
  const [input, setInput] = useState(EXAMPLE_HTML);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleMinify = () => {
    if (!input.trim()) {
      setError("Paste some HTML or CSS first.");
      setOutput("");
      return;
    }
    const value = mode === "html" ? minifyHtml(input) : minifyCss(input);
    if (!value) {
      setError("Nothing was left after minifying. Check your input.");
      setOutput("");
      return;
    }
    setError(null);
    setOutput(value);
    toast.success(`Minified ${mode.toUpperCase()} · saved ${byteSize(input)} → ${byteSize(value)}`);
  };

  const handleCopy = async () => {
    if (!output) return;
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the output and copy it yourself.");
  };

  const handleDownload = () => {
    if (!output) return;
    const isHtml = mode === "html";
    downloadText(
      output,
      isHtml ? "minified.html" : "minified.css",
      isHtml ? "text/html" : "text/css",
    );
    toast.success("Downloaded");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
    toast.success("Cleared");
  };

  const handleExample = () => {
    setInput(mode === "html" ? EXAMPLE_HTML : EXAMPLE_CSS);
    setOutput("");
    setError(null);
  };

  const saved = output ? Math.max(0, 100 - (output.length / Math.max(1, input.length)) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel={mode === "html" ? "HTML" : "CSS"}
        action={<TryExample onLoad={handleExample} />}
      >
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("html");
              setInput(EXAMPLE_HTML);
              setOutput("");
              setError(null);
            }}
            className={mode === "html" ? primaryButton : secondaryButton}
          >
            HTML
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("css");
              setInput(EXAMPLE_CSS);
              setOutput("");
              setError(null);
            }}
            className={mode === "css" ? primaryButton : secondaryButton}
          >
            CSS
          </button>
        </div>
        <label className={fieldLabel}>
          {mode === "html" ? "HTML to minify" : "CSS to minify"}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={11}
            spellCheck={false}
            placeholder={mode === "html" ? "Paste your HTML here…" : "Paste your CSS here…"}
            className={`mt-1 ${textArea}`}
          />
        </label>
        <p className="mt-2 font-mono text-[11px] text-[#64748b] dark:text-[#94a3b8]">
          {byteSize(input)} input
        </p>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleMinify} className={primaryButton}>
          Minify {mode.toUpperCase()}
        </button>
        <div className="flex-1" />
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : output ? "success" : "idle"}
        status={output ? `${byteSize(output)} · ${saved.toFixed(0)}% smaller` : "READY"}
        emptyIcon="⚡"
        emptyTitle="Your minified code will appear here"
        emptyHint="Paste HTML or CSS above, then click Minify"
        errorMessage={error ?? "Minification failed."}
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
        <pre className={`${monoOutput} max-h-[500px] overflow-auto`}>{output}</pre>
      </OutputPanel>
    </div>
  );
}
