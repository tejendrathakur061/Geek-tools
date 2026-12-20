"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Download } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { ghostButton, monoOutput, secondaryButton } from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";
import { downloadText } from "@/lib/utils/download";

type Preset = {
  id: string;
  label: string;
  group: "Languages" | "Frameworks" | "Platform" | "Editors" | "General";
  lines: string[];
};

const PRESETS: Preset[] = [
  {
    id: "node",
    label: "Node.js",
    group: "Languages",
    lines: [
      "node_modules/",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "pnpm-debug.log*",
      ".npm/",
      ".yarn/",
      ".pnp.*",
      "dist/",
      "build/",
      ".next/",
      ".nuxt/",
      ".cache/",
    ],
  },
  {
    id: "python",
    label: "Python",
    group: "Languages",
    lines: [
      "__pycache__/",
      "*.py[cod]",
      ".venv/",
      "venv/",
      ".pytest_cache/",
      ".mypy_cache/",
      ".ruff_cache/",
      "*.egg-info/",
      "dist/",
      "build/",
    ],
  },
  {
    id: "java",
    label: "Java",
    group: "Languages",
    lines: ["*.class", "*.jar", "*.war", "*.ear", "target/", ".gradle/", "build/"],
  },
  {
    id: "go",
    label: "Go",
    group: "Languages",
    lines: ["*.exe", "*.test", "*.out", "vendor/", "bin/"],
  },
  {
    id: "rust",
    label: "Rust",
    group: "Languages",
    lines: ["target/", "**/*.rs.bk"],
  },
  {
    id: "dotnet",
    label: ".NET / C#",
    group: "Languages",
    lines: ["bin/", "obj/", "*.user", "*.suo", ".vs/"],
  },
  {
    id: "c",
    label: "C / C++",
    group: "Languages",
    lines: ["*.o", "*.obj", "*.so", "*.dll", "*.exe", "*.out"],
  },
  {
    id: "php",
    label: "PHP",
    group: "Languages",
    lines: ["vendor/", ".phpunit.result.cache"],
  },
  {
    id: "ruby",
    label: "Ruby",
    group: "Languages",
    lines: [".bundle/", "vendor/bundle/", "*.gem"],
  },
  {
    id: "env",
    label: ".env files",
    group: "General",
    lines: [
      ".env",
      ".env.local",
      ".env.*.local",
      ".env.development.local",
      ".env.test.local",
      ".env.production.local",
    ],
  },
  {
    id: "logs",
    label: "Logs",
    group: "General",
    lines: ["*.log", "logs/", "npm-debug.log*", "yarn-debug.log*", "yarn-error.log*"],
  },
  {
    id: "coverage",
    label: "Test coverage",
    group: "General",
    lines: ["coverage/", ".nyc_output/", "lcov-report/"],
  },
  {
    id: "macos",
    label: "macOS",
    group: "Platform",
    lines: [".DS_Store", ".AppleDouble", ".LSOverride", "._*"],
  },
  {
    id: "windows",
    label: "Windows",
    group: "Platform",
    lines: ["Thumbs.db", "Desktop.ini", "$RECYCLE.BIN/", "*.lnk"],
  },
  {
    id: "linux",
    label: "Linux",
    group: "Platform",
    lines: ["*~", ".directory"],
  },
  {
    id: "vscode",
    label: "VS Code",
    group: "Editors",
    lines: [
      ".vscode/*",
      "!.vscode/settings.json",
      "!.vscode/extensions.json",
      "!.vscode/launch.json",
      "!.vscode/tasks.json",
    ],
  },
  {
    id: "jetbrains",
    label: "JetBrains",
    group: "Editors",
    lines: [".idea/", "*.iml", "*.ipr", "*.iws"],
  },
  {
    id: "vim",
    label: "Vim",
    group: "Editors",
    lines: ["*.swp", "*.swo", "*~"],
  },
  {
    id: "sublime",
    label: "Sublime Text",
    group: "Editors",
    lines: ["*.sublime-workspace", "*.sublime-project"],
  },
];

const DEFAULT_SELECTION = ["node", "env", "macos", "vscode"];
const GROUPS: Preset["group"][] = ["Languages", "General", "Platform", "Editors"];

function buildGitignore(selected: Set<string>): string {
  const chosen = PRESETS.filter((preset) => selected.has(preset.id));
  const seen = new Set<string>();
  const sections: string[] = [];
  for (const preset of chosen) {
    const lines = preset.lines.filter((line) => {
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    });
    if (lines.length === 0) continue;
    sections.push(`# ${preset.label}\n${lines.join("\n")}`);
  }
  return sections.length > 0 ? `${sections.join("\n\n")}\n` : "";
}

export function GitignoreGeneratorTool() {
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTION);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const output = useMemo(() => buildGitignore(selectedSet), [selectedSet]);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleCopy = async () => {
    if (!output) return;
    const copied = await copyToClipboard(output);
    if (copied) toast.success("Copied .gitignore");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleDownload = () => {
    if (!output) return;
    downloadText(output, ".gitignore", "text/plain");
    toast.success("Downloaded .gitignore");
  };

  const handleReset = () => {
    setSelected([]);
    toast.success("Cleared all options");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="OPTIONS"
        sublabel="GITIGNORE"
        action={<TryExample onLoad={() => setSelected(DEFAULT_SELECTION)} label="Load defaults" />}
      >
        <p className="mb-4 text-xs text-[#64748b] dark:text-[#94a3b8]">
          Pick the tools and platforms you use. Your .gitignore updates as you choose.
        </p>
        <div className="flex flex-col gap-5">
          {GROUPS.map((group) => (
            <div key={group}>
              <p className="mb-2 text-[11px] font-semibold tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                {group}
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.filter((preset) => preset.group === group).map((preset) => {
                  const active = selectedSet.has(preset.id);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => toggle(preset.id)}
                      aria-pressed={active}
                      className={
                        active
                          ? "inline-flex h-10 items-center rounded-full border border-[#4f46e5] bg-[#4f46e5] px-4 text-xs font-semibold text-white dark:border-[#818cf8] dark:bg-[#818cf8] dark:text-[#0b0f19]"
                          : "inline-flex h-10 items-center rounded-full border border-[#eef0f6] bg-white px-4 text-xs font-medium text-[#0f172a] transition-colors hover:border-[#4f46e5] hover:text-[#4f46e5] dark:border-[#1e293b] dark:bg-[#0b0f19] dark:text-[#f8fafc] dark:hover:border-[#818cf8] dark:hover:text-[#818cf8]"
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Clear all
        </button>
      </div>

      <OutputPanel
        state={output ? "success" : "idle"}
        status={`${selected.length} ${selected.length === 1 ? "group" : "groups"} · READY`}
        emptyIcon="📄"
        emptyTitle="Your .gitignore will appear here"
        emptyHint="Choose at least one language or platform above"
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
