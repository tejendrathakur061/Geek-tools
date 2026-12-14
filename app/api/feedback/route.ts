import { NextResponse } from "next/server";
import { Resend } from "resend";

type FeedbackType = "bug" | "feature" | "other";

type FeedbackBody = {
  type: FeedbackType;
  message: string;
  email?: string;
  tool?: string;
};

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const rateLimitMap = new Map<string, number[]>();

function cleanupRateLimit(now: number) {
  for (const [ip, timestamps] of rateLimitMap.entries()) {
    const recent = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (recent.length === 0) rateLimitMap.delete(ip);
    else rateLimitMap.set(ip, recent);
  }
}

function isRateLimited(ip: string, now: number): boolean {
  cleanupRateLimit(now);
  const timestamps = rateLimitMap.get(ip) ?? [];
  if (timestamps.length >= RATE_LIMIT) return true;
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validate(body: unknown): { ok: true; data: FeedbackBody } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: false, error: "Invalid request body" };
  }

  const record = body as Record<string, unknown>;

  const type = record.type;
  if (type !== "bug" && type !== "feature" && type !== "other") {
    return { ok: false, error: "Invalid feedback type" };
  }

  const message = record.message;
  if (typeof message !== "string" || message.trim().length < 10 || message.length > 5000) {
    return { ok: false, error: "Message must be between 10 and 5000 characters" };
  }

  const email = record.email;
  if (email !== undefined && email !== null && email !== "") {
    if (typeof email !== "string" || !isValidEmail(email)) {
      return { ok: false, error: "Invalid email address" };
    }
  }

  const tool = record.tool;
  if (tool !== undefined && tool !== null && tool !== "") {
    if (typeof tool !== "string") {
      return { ok: false, error: "Invalid tool slug" };
    }
  }

  return {
    ok: true,
    data: {
      type,
      message: message.trim(),
      email: typeof email === "string" && email.trim() !== "" ? email.trim() : undefined,
      tool: typeof tool === "string" && tool.trim() !== "" ? tool.trim() : undefined,
    },
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.FEEDBACK_TO_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !toEmail || !fromEmail) {
    return NextResponse.json({ error: "Feedback service not configured" }, { status: 500 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  const now = Date.now();
  if (isRateLimited(ip, now)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = validate(body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const { type, message, email, tool } = result.data;

  const resend = new Resend(apiKey);

  const subject = `[GeekTools] ${type}: ${message.slice(0, 60)}`;
  const timestamp = new Date().toISOString();
  const userAgent = request.headers.get("user-agent") || "unknown";

  const text = [
    `Type: ${type}`,
    `Message: ${message}`,
    email ? `Email: ${email}` : "Email: (not provided)",
    tool ? `Tool: ${tool}` : "Tool: (not provided)",
    `Timestamp: ${timestamp}`,
    `User-Agent: ${userAgent}`,
  ].join("\n");

  try {
    await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject,
      text,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
