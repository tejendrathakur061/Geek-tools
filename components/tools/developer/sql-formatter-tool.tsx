"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const KEYWORDS = [
  "SELECT",
  "FROM",
  "WHERE",
  "AND",
  "OR",
  "ORDER BY",
  "GROUP BY",
  "HAVING",
  "JOIN",
  "INNER JOIN",
  "LEFT JOIN",
  "RIGHT JOIN",
  "FULL JOIN",
  "ON",
  "INSERT INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE FROM",
  "CREATE TABLE",
  "ALTER TABLE",
  "DROP TABLE",
];

function formatSql(input: string): string {
  let s = input.replace(/\s+/g, " ").trim();
  for (const kw of KEYWORDS.sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${kw.replace(/ /g, "\\s+")}\\b`, "gi");
    s = s.replace(re, kw);
  }
  s = s.replace(
    /\s+(FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|JOIN|INNER JOIN|LEFT JOIN|RIGHT JOIN|FULL JOIN|ON|VALUES|SET|DELETE FROM)\b/g,
    "\n$1",
  );
  s = s.replace(/\s+(SELECT)\b/g, "$1");
  return s.trim();
}

const EXAMPLE_SQL = "select id, name, email from users where active = 1 order by created_at desc";

export function SqlFormatterTool() {
  const [input, setInput] = useState(EXAMPLE_SQL);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleFormat = () => {
    if (input.trim() === "") {
      setError("No SQL entered. Paste a query and try again.");
      setOutput("");
      return;
    }
    setError(null);
    setOutput(formatSql(input));
    toast.success("SQL formatted");
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    downloadText(output, "formatted.sql");
    toast.success("Downloaded as formatted.sql");
  };

  const handleReset = () => {
    setInput("");
    setOutput("");
    setError(null);
    toast.success("Cleared");
  };

  const inputClass =
    "border-line bg-card text-foreground placeholder:text-muted-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 font-mono text-sm outline-none";

  const ghostButton =
    "text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors";

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="SQL"
        action={<TryExample onLoad={() => setInput(EXAMPLE_SQL)} />}
      >
        <label className="flex flex-col gap-1 text-xs font-medium">
          SQL to format
          <span className="text-muted-foreground font-normal">
            Paste a query to make it easier to read.
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your SQL query here, for example: select * from users"
            rows={8}
            className={inputClass}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFormat}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          Format SQL
        </button>
        <div className="flex-1" />
        <button
          type="button"
          onClick={handleReset}
          className="text-muted-foreground hover:text-foreground h-9 rounded-md px-3 text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : output ? "success" : "idle"}
        status="READY"
        emptyIcon="SQL"
        emptyTitle="Your formatted SQL will appear here"
        emptyHint="Paste a query above, then click Format SQL"
        errorMessage={error ?? "SQL isn't valid."}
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
          aria-label="Formatted SQL"
          rows={10}
          className={inputClass}
        />
      </OutputPanel>
    </div>
  );
}
