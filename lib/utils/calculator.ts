async function createMath() {
  const { create, all } = await import("mathjs");
  return create(all, { number: "number" });
}

let mathPromise: ReturnType<typeof createMath> | null = null;

function getMath() {
  if (!mathPromise) {
    mathPromise = createMath();
  }
  return mathPromise;
}

export async function evaluateExpression(expression: string): Promise<number> {
  const math = await getMath();
  const trimmed = expression.trim();
  if (trimmed === "") {
    throw new Error("Empty expression");
  }

  const cleaned = trimmed
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt");

  let result: unknown;
  try {
    result = math.evaluate(cleaned);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(message);
  }

  if (result !== null && typeof result === "object" && "valueOf" in (result as object)) {
    try {
      result = (result as { valueOf: () => unknown }).valueOf();
    } catch {
      // keep original
    }
  }

  const numeric = Number(result);
  if (!Number.isFinite(numeric)) {
    throw new Error("Result is not a number");
  }

  if (Number.isNaN(numeric) || !Number.isFinite(numeric)) {
    throw new Error("Result is not a number");
  }

  return numeric;
}

export function formatResult(n: number): string {
  if (!Number.isFinite(n)) return "Error";
  if (Number.isInteger(n)) return n.toString();
  const abs = Math.abs(n);
  if (abs >= 1e15 || (abs < 1e-6 && n !== 0)) {
    return n.toExponential(6).replace(/\.?0+e/, "e");
  }
  return n.toPrecision(10).replace(/\.?0+$/, "");
}
