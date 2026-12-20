"use client";

import { useMemo, useState } from "react";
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

const EXAMPLE = "192.168.1.42/24";

function ipToNumber(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    value = value * 256 + n;
  }
  return value >>> 0;
}

function numberToIp(value: number): string {
  return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join(".");
}

function isPrivate(ip: number): boolean {
  const first = (ip >>> 24) & 255;
  const second = (ip >>> 16) & 255;
  if (first === 10) return true;
  if (first === 172 && second >= 16 && second <= 31) return true;
  if (first === 192 && second === 168) return true;
  if (first === 127) return true;
  return false;
}

type CidrResult = {
  network: string;
  broadcast: string;
  mask: string;
  wildcard: string;
  firstHost: string;
  lastHost: string;
  totalHosts: string;
  usableHosts: string;
  prefix: number;
  scope: string;
  ipClass: string;
};

function calculate(input: string): { data?: CidrResult; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { error: "Enter an IPv4 address with a prefix, like 192.168.1.0/24." };
  if (trimmed.includes(":")) {
    return {
      error: "This calculator supports IPv4 (for example 10.0.0.0/8). IPv6 is not supported.",
    };
  }
  const [ipPart, prefixPart] = trimmed.split("/");
  const ip = ipToNumber((ipPart ?? "").trim());
  if (ip === null) {
    return {
      error: "That IPv4 address is not valid. Each part must be 0 to 255, like 192.168.1.10.",
    };
  }
  let prefix: number;
  if (prefixPart === undefined || prefixPart === "") {
    prefix = 32;
  } else if (!/^\d{1,2}$/.test(prefixPart.trim())) {
    return { error: "The prefix must be a whole number between 0 and 32." };
  } else {
    prefix = Number(prefixPart.trim());
  }
  if (prefix < 0 || prefix > 32) {
    return { error: "The prefix must be between 0 and 32 (for example /24)." };
  }

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const wildcard = ~mask >>> 0;
  const total = 2 ** (32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);
  const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;

  const firstOctet = (ip >>> 24) & 255;
  const ipClass =
    firstOctet < 128
      ? "A"
      : firstOctet < 192
        ? "B"
        : firstOctet < 224
          ? "C"
          : firstOctet < 240
            ? "D"
            : "E";

  return {
    data: {
      network: `${numberToIp(network)}/${prefix}`,
      broadcast: numberToIp(broadcast),
      mask: numberToIp(mask),
      wildcard: numberToIp(wildcard),
      firstHost: numberToIp(firstHost),
      lastHost: numberToIp(lastHost),
      totalHosts: total.toLocaleString("en-US"),
      usableHosts: usable.toLocaleString("en-US"),
      prefix,
      scope: isPrivate(ip) ? "Private" : "Public",
      ipClass: `Class ${ipClass}`,
    },
  };
}

export function CidrCalculatorTool() {
  const [input, setInput] = useState(EXAMPLE);

  const { data, error } = useMemo(() => calculate(input), [input]);

  const rows: { label: string; value: string }[] = data
    ? [
        { label: "Network address", value: data.network },
        { label: "Broadcast address", value: data.broadcast },
        { label: "Subnet mask", value: data.mask },
        { label: "Wildcard mask", value: data.wildcard },
        { label: "First usable host", value: data.firstHost },
        { label: "Last usable host", value: data.lastHost },
        { label: "Total addresses", value: data.totalHosts },
        { label: "Usable hosts", value: data.usableHosts },
        { label: "Scope", value: data.scope },
        { label: "IP class", value: data.ipClass },
      ]
    : [];

  const handleCopy = async () => {
    if (!data) return;
    const text = rows.map((row) => `${row.label}: ${row.value}`).join("\n");
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied results to clipboard");
    else toast.error("Copy failed. Select the text and copy it yourself.");
  };

  const handleReset = () => {
    setInput("");
    toast.success("Cleared");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel
        label="INPUT"
        sublabel="IPv4 CIDR"
        action={<TryExample onLoad={() => setInput(EXAMPLE)} />}
      >
        <label className={fieldLabel}>
          IPv4 address with prefix
          <span className={fieldHint}>
            Enter an address and prefix length, like 192.168.1.42/24 or 10.0.0.0/8.
          </span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="192.168.1.0/24"
            spellCheck={false}
            className={`mt-1 font-mono ${textInput}`}
          />
        </label>
      </InputPanel>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={secondaryButton}>
          Reset
        </button>
      </div>

      <OutputPanel
        state={error ? "error" : "success"}
        status={data ? `${data.network} · ${data.usableHosts} usable hosts` : "READY"}
        emptyIcon="🌐"
        emptyTitle="Subnet details will appear here"
        emptyHint="Type an IPv4 CIDR block above"
        errorMessage={error ?? "Invalid CIDR block."}
        action={
          <button type="button" onClick={handleCopy} className={ghostButton}>
            <Copy className="h-3 w-3" />
            Copy all
          </button>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label} className={cardBox}>
              <p className="text-[11px] font-medium tracking-wide text-[#64748b] uppercase dark:text-[#94a3b8]">
                {row.label}
              </p>
              <p className="mt-1 font-mono text-sm font-semibold break-all text-[#0f172a] dark:text-[#f8fafc]">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </OutputPanel>
    </div>
  );
}
