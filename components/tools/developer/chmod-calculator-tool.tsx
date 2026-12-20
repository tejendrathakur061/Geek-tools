"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import {
  cardBox,
  fieldHint,
  fieldLabel,
  ghostButton,
  secondaryButton,
  textInput,
} from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";

type Triad = { read: boolean; write: boolean; execute: boolean };
type Perms = { owner: Triad; group: Triad; other: Triad };

const ROLES: { key: keyof Perms; label: string }[] = [
  { key: "owner", label: "Owner" },
  { key: "group", label: "Group" },
  { key: "other", label: "Other" },
];

const BITS: { key: keyof Triad; label: string; value: number }[] = [
  { key: "read", label: "Read (r)", value: 4 },
  { key: "write", label: "Write (w)", value: 2 },
  { key: "execute", label: "Execute (x)", value: 1 },
];

const DEFAULT_PERMS: Perms = {
  owner: { read: true, write: true, execute: true },
  group: { read: true, write: false, execute: true },
  other: { read: true, write: false, execute: true },
};

function triadToDigit(triad: Triad): number {
  return (triad.read ? 4 : 0) + (triad.write ? 2 : 0) + (triad.execute ? 1 : 0);
}

function permsToOctal(perms: Perms): string {
  return `${triadToDigit(perms.owner)}${triadToDigit(perms.group)}${triadToDigit(perms.other)}`;
}

function permsToSymbolic(perms: Perms): string {
  const part = (t: Triad) => `${t.read ? "r" : "-"}${t.write ? "w" : "-"}${t.execute ? "x" : "-"}`;
  return `-${part(perms.owner)}${part(perms.group)}${part(perms.other)}`;
}

function permsFromOctal(octal: string): Perms | null {
  if (!/^[0-7]{3}$/.test(octal)) return null;
  const toTriad = (digit: number): Triad => ({
    read: (digit & 4) !== 0,
    write: (digit & 2) !== 0,
    execute: (digit & 1) !== 0,
  });
  return {
    owner: toTriad(Number(octal[0])),
    group: toTriad(Number(octal[1])),
    other: toTriad(Number(octal[2])),
  };
}

export function ChmodCalculatorTool() {
  const [perms, setPerms] = useState<Perms>(DEFAULT_PERMS);
  const [octalInput, setOctalInput] = useState(permsToOctal(DEFAULT_PERMS));

  const octal = permsToOctal(perms);
  const symbolic = permsToSymbolic(perms);

  const toggle = (role: keyof Perms, bit: keyof Triad) => {
    setPerms((prev) => {
      const next: Perms = {
        ...prev,
        [role]: { ...prev[role], [bit]: !prev[role][bit] },
      };
      setOctalInput(permsToOctal(next));
      return next;
    });
  };

  const handleOctalChange = (value: string) => {
    const cleaned = value.replace(/[^0-7]/g, "").slice(0, 3);
    setOctalInput(cleaned);
    const parsed = permsFromOctal(cleaned);
    if (parsed) setPerms(parsed);
  };

  const handleCopy = async () => {
    const text = `chmod ${octal} file\nSymbolic: ${symbolic}`;
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied chmod command");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleReset = () => {
    setPerms(DEFAULT_PERMS);
    setOctalInput(permsToOctal(DEFAULT_PERMS));
    toast.success("Reset to 755");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="FILE PERMISSIONS"
        action={
          <TryExample
            onLoad={() => {
              setPerms(DEFAULT_PERMS);
              setOctalInput(permsToOctal(DEFAULT_PERMS));
            }}
            label="Try 755"
          />
        }
      >
        <div className="mb-5">
          <label className={fieldLabel}>
            Octal value
            <span className={fieldHint}>
              Type 3 digits (0–7) to set the checkboxes, or change the checkboxes below.
            </span>
            <input
              value={octalInput}
              onChange={(e) => handleOctalChange(e.target.value)}
              placeholder="755"
              inputMode="numeric"
              className={`mt-1 w-32 font-mono ${textInput}`}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {ROLES.map((role) => (
            <div key={role.key} className={cardBox}>
              <p className="mb-3 text-xs font-semibold tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                {role.label}
              </p>
              <div className="flex flex-col gap-2">
                {BITS.map((bit) => (
                  <label
                    key={bit.key}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-[#0f172a] dark:text-[#f8fafc]"
                  >
                    <input
                      type="checkbox"
                      checked={perms[role.key][bit.key]}
                      onChange={() => toggle(role.key, bit.key)}
                      className="h-4 w-4 accent-[#4f46e5]"
                    />
                    {bit.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state="success"
        status="READY"
        emptyTitle="Permissions will appear here"
        action={
          <button type="button" onClick={handleCopy} className={ghostButton}>
            <Copy className="h-3 w-3" />
            Copy
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className={cardBox}>
            <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
              Octal
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#4f46e5] dark:text-[#818cf8]">
              {octal}
            </p>
          </div>
          <div className={cardBox}>
            <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
              Symbolic
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#0f172a] dark:text-[#f8fafc]">
              {symbolic}
            </p>
          </div>
          <div className={cardBox}>
            <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
              Command
            </p>
            <p className="mt-1 font-mono text-lg font-bold break-all text-[#0f172a] dark:text-[#f8fafc]">
              chmod {octal} file
            </p>
          </div>
        </div>
      </OutputPanel>
    </div>
  );
}
