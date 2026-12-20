"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

const YAML_EXAMPLE = "name: Alice\nage: 30\nhobbies:\n  - reading\n  - hiking";
const JSON_EXAMPLE = '{\n  "name": "Alice",\n  "age": 30,\n  "hobbies": ["reading", "hiking"]\n}';

export function YamlJsonTool() {
  const [mode, setMode] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [input, setInput] = useState(YAML_EXAMPLE);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isYamlToJson = mode === "yaml-to-json";

  const handleConvert = async () => {
    if (input.trim() === "") {
      setError("No input yet. Paste some text and try again.");
      setOutput("");
      return;
    }
    try {
      const yaml = await import("js-yaml");
      if (isYamlToJson) {
        const obj = yaml.load(input);
        setOutput(JSON.stringify(obj, null, 2));
        toast.success("YAML converted to JSON");
      } else {
        const obj = JSON.parse(input);
        setOutput(yaml.dump(obj));
        toast.success("JSON converted to YAML");
      }
      setError(null);
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e);
      setError(
        `That ${isYamlToJson ? "YAML" : "JSON"} isn't valid. ${detail}. Fix the text and try again.`,
      );
      setOutput("");
    }
  };

  const handleCopy = async () => {
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    const filename = isYamlToJson ? "output.json" : "output.yaml";
    downloadText(output, filename);
    toast.success(`Downloaded as ${filename}`);
  };

  const handleTryExample = () => {
    setInput(isYamlToJson ? YAML_EXAMPLE : JSON_EXAMPLE);
    setOutput("");
    setError(null);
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
        sublabel={isYamlToJson ? "YAML" : "JSON"}
        action={<TryExample onLoad={handleTryExample} />}
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("yaml-to-json")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              isYamlToJson
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            YAML to JSON
          </button>
          <button
            type="button"
            onClick={() => setMode("json-to-yaml")}
            className={`h-8 rounded-md border px-3 text-xs transition-colors ${
              !isYamlToJson
                ? "border-line-strong bg-secondary text-foreground"
                : "border-line bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            JSON to YAML
          </button>
        </div>

        <label className="flex flex-col gap-1 text-xs font-medium">
          {isYamlToJson ? "YAML to convert" : "JSON to convert"}
          <span className="text-muted-foreground font-normal">
            {isYamlToJson ? "Paste YAML to turn it into JSON." : "Paste JSON to turn it into YAML."}
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isYamlToJson
                ? "Paste your YAML here, for example: name: Alice"
                : 'Paste your JSON here, for example: {"name": "Alice"}'
            }
            rows={10}
            className={inputClass}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleConvert}
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium transition-colors"
        >
          {isYamlToJson ? "Convert YAML to JSON" : "Convert JSON to YAML"}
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
        emptyIcon="⇄"
        emptyTitle={isYamlToJson ? "JSON will appear here" : "YAML will appear here"}
        emptyHint="Paste your text above, then click the convert button"
        errorMessage={error ?? "That data isn't valid."}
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
          aria-label="Converted output"
          rows={10}
          className={inputClass}
        />
      </OutputPanel>
    </div>
  );
}
