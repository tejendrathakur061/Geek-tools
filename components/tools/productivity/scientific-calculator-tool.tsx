"use client";

import { Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdvancedOptions } from "@/components/tools/shared/advanced-options";
import { InputPanel, OutputPanel } from "@/components/tools/shared/tool-panel";
import { TryExample } from "@/components/tools/shared/try-example";
import { copyToClipboard } from "@/lib/utils/copy";
import { useToolShortcuts } from "@/lib/hooks/use-tool-shortcuts";
import { evaluateExpression, formatResult } from "@/lib/utils/calculator";

type HistoryItem = {
  expression: string;
  result: string;
  timestamp: number;
};

const buttonBase =
  "h-12 rounded-md border text-sm font-medium transition-colors active:scale-[0.98] disabled:opacity-50";

const numberClass = `${buttonBase} border-line bg-card hover:bg-secondary`;
const operatorClass = `${buttonBase} border-line-strong bg-secondary hover:bg-secondary/80`;
const functionClass = `${buttonBase} border-line bg-secondary/60 text-muted-foreground hover:text-foreground text-xs`;
const clearClass = `${buttonBase} border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20`;
const equalsClass = `${buttonBase} border-primary bg-primary text-primary-foreground hover:bg-primary/90 text-lg`;

function transformTrig(expression: string, deg: boolean): string {
  if (!deg) return expression;
  return expression.replace(/\b(sin|cos|tan|asin|acos|atan)\(([^()]*)\)/g, (_, fn, args) => {
    if (fn.startsWith("a")) {
      return `(${fn}(${args}) * 180 / pi)`;
    }
    return `${fn}((${args}) * pi / 180)`;
  });
}

export function ScientificCalculatorTool() {
  const [display, setDisplay] = useState("2+2");
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [angleMode, setAngleMode] = useState<"deg" | "rad">("deg");
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const currentValue = async (): Promise<number> => {
    if (display.trim() === "") return 0;
    try {
      return await evaluateExpression(transformTrig(display, angleMode === "deg"));
    } catch {
      return 0;
    }
  };

  const append = (token: string) => {
    if (justEvaluated && /^[0-9.πe(]/.test(token)) {
      setDisplay(token);
    } else {
      setDisplay((prev) => prev + token);
    }
    setJustEvaluated(false);
    setLastResult(null);
  };

  const clear = () => {
    setDisplay("");
    setLastResult(null);
    setJustEvaluated(false);
  };

  const backspace = () => {
    if (justEvaluated) {
      clear();
      return;
    }
    setDisplay((prev) => prev.slice(0, -1));
  };

  const toggleSign = () => {
    if (display === "") return;
    if (display.startsWith("-")) {
      setDisplay(display.slice(1));
    } else {
      setDisplay(`-${display}`);
    }
  };

  const evaluate = async (expression = display) => {
    if (expression.trim() === "") return;
    try {
      const value = await evaluateExpression(transformTrig(expression, angleMode === "deg"));
      const formatted = formatResult(value);
      setHistory((prev) =>
        [{ expression, result: formatted, timestamp: Date.now() }, ...prev].slice(0, 20),
      );
      setDisplay(formatted);
      setLastResult(formatted);
      setJustEvaluated(true);
    } catch {
      setDisplay("Error");
      setJustEvaluated(true);
      toast.error("That expression isn't valid. Check the numbers and symbols and try again.");
    }
  };

  const handleTryExample = () => {
    setDisplay("2+2*3");
    evaluate("2+2*3");
  };

  const memoryAdd = async () => {
    const value = await currentValue();
    setMemory((m) => m + value);
  };
  const memorySubtract = async () => {
    const value = await currentValue();
    setMemory((m) => m - value);
  };
  const memoryRecall = () => {
    setDisplay(String(memory));
    setJustEvaluated(false);
  };
  const memoryClear = () => setMemory(0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const { key } = e;
      if (/^[0-9]$/.test(key)) {
        append(key);
        e.preventDefault();
      } else if (key === ".") {
        append(".");
        e.preventDefault();
      } else if (key === "+") {
        append("+");
        e.preventDefault();
      } else if (key === "-") {
        append("-");
        e.preventDefault();
      } else if (key === "*") {
        append("*");
        e.preventDefault();
      } else if (key === "/") {
        append("/");
        e.preventDefault();
      } else if (key === "^") {
        append("^");
        e.preventDefault();
      } else if (key === "(" || key === ")") {
        append(key);
        e.preventDefault();
      } else if (key === "Enter" || key === "=") {
        evaluate();
        e.preventDefault();
      } else if (key === "Backspace") {
        backspace();
        e.preventDefault();
      } else if (key === "Escape") {
        clear();
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [display, angleMode, memory, justEvaluated]);

  const handleHistoryCopy = async (result: string) => {
    const copied = await copyToClipboard(result);
    if (copied) toast.success("Copied result");
    else toast.error("Copy failed. Select the result and copy it yourself.");
  };

  const handleCopyResult = async () => {
    if (!lastResult) return;
    const copied = await copyToClipboard(lastResult);
    if (copied) toast.success("Copied result");
    else toast.error("Copy failed. Select the result and copy it yourself.");
  };

  useToolShortcuts({
    onCopy: lastResult ? handleCopyResult : undefined,
    onReset: clear,
    onPrimary: evaluate,
  });

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <OutputPanel
        state={display || lastResult ? "success" : "idle"}
        status="READY"
        emptyIcon="="
        emptyTitle="Your result will appear here"
        emptyHint="Type a sum, then press ="
        action={
          lastResult ? (
            <button
              type="button"
              onClick={handleCopyResult}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors"
            >
              <Copy className="h-3 w-3" />
              Copy
            </button>
          ) : null
        }
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground font-mono text-xs">
              {angleMode === "deg" ? "degrees" : "radians"} {memory !== 0 ? "· M" : ""}
            </span>
            <span className="text-muted-foreground text-xs">Type or tap numbers</span>
          </div>
          <div className="mt-2 min-h-[80px] text-right">
            <p className="text-muted-foreground text-sm break-all">{display || " "}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight">{lastResult ?? ""}</p>
          </div>
        </div>

        {history.length > 0 ? (
          <div className="border-line mt-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">History</p>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                Clear history
              </button>
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {history.map((item) => (
                <button
                  key={item.timestamp}
                  type="button"
                  onClick={() => handleHistoryCopy(item.result)}
                  className="border-line bg-background hover:bg-secondary flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs"
                >
                  <span className="text-muted-foreground truncate font-mono">
                    {item.expression} = {item.result}
                  </span>
                  <span className="text-muted-foreground ml-2 shrink-0 font-mono">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </OutputPanel>

      <InputPanel label="INPUT" sublabel="CALC" action={<TryExample onLoad={handleTryExample} />}>
        <div className="grid grid-cols-4 gap-2">
          <button type="button" onClick={clear} className={clearClass}>
            C
          </button>
          <button type="button" onClick={backspace} className={functionClass}>
            ⌫
          </button>
          <button type="button" onClick={() => append("/100")} className={functionClass}>
            %
          </button>
          <button type="button" onClick={() => append("/")} className={operatorClass}>
            ÷
          </button>

          <button type="button" onClick={() => append("7")} className={numberClass}>
            7
          </button>
          <button type="button" onClick={() => append("8")} className={numberClass}>
            8
          </button>
          <button type="button" onClick={() => append("9")} className={numberClass}>
            9
          </button>
          <button type="button" onClick={() => append("*")} className={operatorClass}>
            ×
          </button>

          <button type="button" onClick={() => append("4")} className={numberClass}>
            4
          </button>
          <button type="button" onClick={() => append("5")} className={numberClass}>
            5
          </button>
          <button type="button" onClick={() => append("6")} className={numberClass}>
            6
          </button>
          <button type="button" onClick={() => append("-")} className={operatorClass}>
            −
          </button>

          <button type="button" onClick={() => append("1")} className={numberClass}>
            1
          </button>
          <button type="button" onClick={() => append("2")} className={numberClass}>
            2
          </button>
          <button type="button" onClick={() => append("3")} className={numberClass}>
            3
          </button>
          <button type="button" onClick={() => append("+")} className={operatorClass}>
            +
          </button>

          <button type="button" onClick={toggleSign} className={numberClass}>
            ±
          </button>
          <button type="button" onClick={() => append("0")} className={numberClass}>
            0
          </button>
          <button type="button" onClick={() => append(".")} className={numberClass}>
            .
          </button>
          <button type="button" onClick={() => evaluate()} className={equalsClass}>
            =
          </button>
        </div>

        <div className="mt-3">
          <AdvancedOptions label="More options">
            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => setAngleMode((m) => (m === "deg" ? "rad" : "deg"))}
                className={functionClass}
              >
                {angleMode === "deg" ? "DEG" : "RAD"}
              </button>
              <button type="button" onClick={memoryClear} className={functionClass}>
                MC
              </button>
              <button type="button" onClick={memoryRecall} className={functionClass}>
                MR
              </button>
              <button type="button" onClick={memoryAdd} className={functionClass}>
                M+
              </button>
              <button type="button" onClick={memorySubtract} className={functionClass}>
                M−
              </button>

              <button type="button" onClick={() => append("(")} className={functionClass}>
                (
              </button>
              <button type="button" onClick={() => append(")")} className={functionClass}>
                )
              </button>
              <button type="button" onClick={() => append("sqrt(")} className={functionClass}>
                √
              </button>
              <button type="button" onClick={() => append("^")} className={functionClass}>
                x^y
              </button>
              <button
                type="button"
                onClick={() => {
                  if (display) setDisplay(`1/(${display})`);
                }}
                className={functionClass}
              >
                1/x
              </button>

              <button type="button" onClick={() => append("pi")} className={functionClass}>
                π
              </button>
              <button type="button" onClick={() => append("e")} className={functionClass}>
                e
              </button>
              <button type="button" onClick={() => append("sin(")} className={functionClass}>
                sin
              </button>
              <button type="button" onClick={() => append("cos(")} className={functionClass}>
                cos
              </button>
              <button type="button" onClick={() => append("tan(")} className={functionClass}>
                tan
              </button>

              <button type="button" onClick={() => append("log10(")} className={functionClass}>
                log
              </button>
              <button type="button" onClick={() => append("log(")} className={functionClass}>
                ln
              </button>
            </div>
          </AdvancedOptions>
        </div>
      </InputPanel>
    </div>
  );
}
