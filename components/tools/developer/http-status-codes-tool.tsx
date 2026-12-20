"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, Search } from "lucide-react";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { ghostButton, secondaryButton, textInput } from "@/components/tools/shared/form-styles";
import { copyToClipboard } from "@/lib/utils/copy";

type StatusClass = "1xx" | "2xx" | "3xx" | "4xx" | "5xx";

type StatusEntry = {
  code: number;
  name: string;
  group: StatusClass;
  description: string;
};

const STATUS_CODES: StatusEntry[] = [
  {
    code: 100,
    name: "Continue",
    group: "1xx",
    description: "The server received the request headers and the client should send the body.",
  },
  {
    code: 101,
    name: "Switching Protocols",
    group: "1xx",
    description: "The server is switching to the protocol the client requested.",
  },
  {
    code: 102,
    name: "Processing",
    group: "1xx",
    description: "WebDAV: the server is processing the request but no response is available yet.",
  },
  {
    code: 103,
    name: "Early Hints",
    group: "1xx",
    description: "The server sends headers early so the client can preload resources.",
  },
  {
    code: 200,
    name: "OK",
    group: "2xx",
    description: "The request succeeded and the response contains the requested data.",
  },
  {
    code: 201,
    name: "Created",
    group: "2xx",
    description: "The request succeeded and a new resource was created.",
  },
  {
    code: 202,
    name: "Accepted",
    group: "2xx",
    description: "The request was accepted for processing, but processing is not complete.",
  },
  {
    code: 203,
    name: "Non-Authoritative Information",
    group: "2xx",
    description: "The response came from a proxy or cache and is not from the origin server.",
  },
  {
    code: 204,
    name: "No Content",
    group: "2xx",
    description: "The request succeeded, and there is no body to return.",
  },
  {
    code: 205,
    name: "Reset Content",
    group: "2xx",
    description: "The server asks the client to reset the document view.",
  },
  {
    code: 206,
    name: "Partial Content",
    group: "2xx",
    description: "The server returned part of the resource, used for range requests.",
  },
  {
    code: 301,
    name: "Moved Permanently",
    group: "3xx",
    description: "The resource moved to a new URL permanently. Use the new URL.",
  },
  {
    code: 302,
    name: "Found",
    group: "3xx",
    description: "The resource is temporarily at another URL.",
  },
  {
    code: 303,
    name: "See Other",
    group: "3xx",
    description: "The response is located at another URL and should be fetched with GET.",
  },
  {
    code: 304,
    name: "Not Modified",
    group: "3xx",
    description: "The cached version is still valid. No body is sent.",
  },
  {
    code: 307,
    name: "Temporary Redirect",
    group: "3xx",
    description: "Temporary redirect that keeps the same HTTP method.",
  },
  {
    code: 308,
    name: "Permanent Redirect",
    group: "3xx",
    description: "Permanent redirect that keeps the same HTTP method.",
  },
  {
    code: 400,
    name: "Bad Request",
    group: "4xx",
    description: "The server cannot process the request because the client sent invalid syntax.",
  },
  {
    code: 401,
    name: "Unauthorized",
    group: "4xx",
    description: "Authentication is required, and the client has not provided valid credentials.",
  },
  {
    code: 402,
    name: "Payment Required",
    group: "4xx",
    description: "Reserved for future use. Some APIs use it for billing errors.",
  },
  {
    code: 403,
    name: "Forbidden",
    group: "4xx",
    description: "The server understands the request but refuses to authorize it.",
  },
  {
    code: 404,
    name: "Not Found",
    group: "4xx",
    description: "The server cannot find the requested resource.",
  },
  {
    code: 405,
    name: "Method Not Allowed",
    group: "4xx",
    description: "The HTTP method is not allowed for this resource.",
  },
  {
    code: 406,
    name: "Not Acceptable",
    group: "4xx",
    description: "The server cannot produce a response that matches the Accept headers.",
  },
  {
    code: 408,
    name: "Request Timeout",
    group: "4xx",
    description: "The client did not send a request within the allowed time.",
  },
  {
    code: 409,
    name: "Conflict",
    group: "4xx",
    description: "The request conflicts with the current state of the resource.",
  },
  {
    code: 410,
    name: "Gone",
    group: "4xx",
    description: "The resource is no longer available and will not come back.",
  },
  {
    code: 412,
    name: "Precondition Failed",
    group: "4xx",
    description: "A condition in the request headers was not met.",
  },
  {
    code: 413,
    name: "Payload Too Large",
    group: "4xx",
    description: "The request body is larger than the server can accept.",
  },
  {
    code: 414,
    name: "URI Too Long",
    group: "4xx",
    description: "The requested URL is longer than the server can handle.",
  },
  {
    code: 415,
    name: "Unsupported Media Type",
    group: "4xx",
    description: "The request body format is not supported by the server.",
  },
  {
    code: 418,
    name: "I'm a Teapot",
    group: "4xx",
    description: "An April Fools' status code from RFC 2324. Some servers still send it.",
  },
  {
    code: 422,
    name: "Unprocessable Content",
    group: "4xx",
    description: "The request is valid but cannot be processed, often due to validation errors.",
  },
  {
    code: 425,
    name: "Too Early",
    group: "4xx",
    description: "The server is not willing to process a request that may be replayed.",
  },
  {
    code: 426,
    name: "Upgrade Required",
    group: "4xx",
    description: "The client should switch to a different protocol, such as TLS.",
  },
  {
    code: 429,
    name: "Too Many Requests",
    group: "4xx",
    description: "The client sent too many requests in a time period (rate limited).",
  },
  {
    code: 431,
    name: "Request Header Fields Too Large",
    group: "4xx",
    description: "The request headers are larger than the server can accept.",
  },
  {
    code: 451,
    name: "Unavailable For Legal Reasons",
    group: "4xx",
    description: "The resource is unavailable because of legal reasons.",
  },
  {
    code: 500,
    name: "Internal Server Error",
    group: "5xx",
    description: "The server hit an unexpected error while handling the request.",
  },
  {
    code: 501,
    name: "Not Implemented",
    group: "5xx",
    description: "The server does not support the request method or function.",
  },
  {
    code: 502,
    name: "Bad Gateway",
    group: "5xx",
    description: "The server got an invalid response from an upstream server.",
  },
  {
    code: 503,
    name: "Service Unavailable",
    group: "5xx",
    description: "The server is temporarily unavailable, often due to overload or maintenance.",
  },
  {
    code: 504,
    name: "Gateway Timeout",
    group: "5xx",
    description: "The upstream server did not respond in time.",
  },
  {
    code: 505,
    name: "HTTP Version Not Supported",
    group: "5xx",
    description: "The server does not support the HTTP version used in the request.",
  },
  {
    code: 507,
    name: "Insufficient Storage",
    group: "5xx",
    description: "WebDAV: the server cannot store the data needed to complete the request.",
  },
  {
    code: 511,
    name: "Network Authentication Required",
    group: "5xx",
    description: "The client must authenticate to gain network access (e.g. a Wi-Fi login page).",
  },
];

const GROUPS: (StatusClass | "all")[] = ["all", "1xx", "2xx", "3xx", "4xx", "5xx"];

const GROUP_COLORS: Record<StatusClass, string> = {
  "1xx": "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  "2xx": "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  "3xx": "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  "4xx": "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  "5xx": "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
};

export function HttpStatusCodesTool() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<StatusClass | "all">("all");

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return STATUS_CODES.filter((item) => {
      if (group !== "all" && item.group !== group) return false;
      if (!term) return true;
      return (
        String(item.code).includes(term) ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
      );
    });
  }, [query, group]);

  const handleCopy = async (item: StatusEntry) => {
    const copied = await copyToClipboard(`${item.code} ${item.name}`);
    if (copied) toast.success(`Copied ${item.code} ${item.name}`);
    else toast.error("Copy failed.");
  };

  const handleCopyVisible = async () => {
    const text = filtered
      .map((item) => `${item.code} ${item.name} — ${item.description}`)
      .join("\n");
    const copied = await copyToClipboard(text);
    if (copied) toast.success("Copied visible status codes");
    else toast.error("Copy failed.");
  };

  return (
    <div className="flex flex-col gap-6">
      <InputPanel label="SEARCH" sublabel="HTTP STATUS CODES">
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748b] dark:text-[#94a3b8]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by code, name, or meaning…"
            aria-label="Search HTTP status codes"
            className={`pl-9 ${textInput}`}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {GROUPS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setGroup(item)}
              className={
                group === item
                  ? "inline-flex h-10 items-center rounded-full bg-[#4f46e5] px-4 text-xs font-semibold text-white dark:bg-[#818cf8] dark:text-[#0b0f19]"
                  : secondaryButton
              }
            >
              {item === "all" ? "All" : item}
            </button>
          ))}
        </div>
      </InputPanel>

      <OutputPanel
        state="success"
        status={`${filtered.length} of ${STATUS_CODES.length} codes`}
        emptyIcon="HTTP"
        emptyTitle="Status codes will appear here"
        action={
          <button type="button" onClick={handleCopyVisible} className={ghostButton}>
            <Copy className="h-3 w-3" />
            Copy visible
          </button>
        }
      >
        {filtered.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
              No status codes match &quot;{query}&quot;.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {filtered.map((item) => (
              <li
                key={item.code}
                className="rounded-xl border border-[#eef0f6] bg-white p-3 dark:border-[#1e293b] dark:bg-[#0b0f19]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-xs font-bold ${GROUP_COLORS[item.group]}`}
                    >
                      {item.code}
                    </span>
                    <span className="text-sm font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                      {item.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#64748b] transition-colors hover:bg-[#f4f7ff] hover:text-[#4f46e5] dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#818cf8]"
                    aria-label={`Copy ${item.code} ${item.name}`}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748b] dark:text-[#94a3b8]">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </OutputPanel>
    </div>
  );
}
