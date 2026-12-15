"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type FeedbackType = "bug" | "feature" | "other";

const TYPE_LABELS: Record<FeedbackType, string> = {
  bug: "Bug",
  feature: "Feature idea",
  other: "Other",
};

export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("bug");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          message,
          email: email.trim() || undefined,
          tool: typeof window !== "undefined" ? window.location.pathname : undefined,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || "Failed to send");
      }
      toast.success("Thanks — feedback sent.");
      setOpen(false);
      setMessage("");
      setEmail("");
      setType("bug");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to send");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs transition-colors"
      >
        <MessageSquare className="h-3 w-3" />
        Feedback
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send feedback</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex gap-2">
              {(Object.keys(TYPE_LABELS) as FeedbackType[]).map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={type === value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setType(value)}
                >
                  {TYPE_LABELS[value]}
                </Button>
              ))}
            </div>
            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={4}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-label="Feedback message"
              placeholder="Tell us what you think…"
              className="border-line bg-card text-foreground focus:border-line-strong w-full resize-y rounded-md border px-3 py-2.5 text-sm leading-relaxed outline-none"
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-label="Email (optional)"
              placeholder="Email (optional — only if you want a reply)"
              className="border-line bg-card text-foreground focus:border-line-strong h-9 w-full rounded-md border px-3 text-sm outline-none"
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? "Sending…" : "Submit"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
