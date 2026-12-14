"use client";

import { useState } from "react";
import { Send } from "lucide-react";

type Status = "idle" | "sent";

const topics = ["General question", "Bug report", "Feature request", "Privacy / data", "Other"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(topics[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please write a short message (at least 10 characters).");
      return;
    }

    const subject = encodeURIComponent(`[${topic}] Contact from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`,
    );
    window.location.href = `mailto:support@geektools.dev?subject=${subject}&body=${body}`;
    setStatus("sent");
  };

  if (status === "sent") {
    return (
      <div className="border-line bg-card rounded-md border p-6">
        <p className="text-sm font-medium">Thanks — your email app should open.</p>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          If nothing opened, email us directly at{" "}
          <a
            href="mailto:support@geektools.dev"
            className="text-foreground underline-offset-4 hover:underline"
          >
            support@geektools.dev
          </a>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setMessage("");
          }}
          className="text-muted-foreground hover:text-foreground mt-4 text-sm transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="border-line bg-card text-foreground placeholder:text-muted-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm transition-colors outline-none"
            placeholder="Your name"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="border-line bg-card text-foreground placeholder:text-muted-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm transition-colors outline-none"
            placeholder="you@example.com"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Topic</span>
        <select
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="border-line bg-card text-foreground focus:border-line-strong h-10 rounded-md border px-3 text-sm transition-colors outline-none"
        >
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium">Message</span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={5}
          className="border-line bg-card text-foreground placeholder:text-muted-foreground focus:border-line-strong rounded-md border px-3 py-2 text-sm transition-colors outline-none"
          placeholder="How can we help?"
        />
      </label>

      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-md px-5 text-sm font-medium transition-opacity hover:opacity-90"
        >
          <Send className="h-4 w-4" />
          Send message
        </button>
        <span className="text-muted-foreground text-xs">
          Opens your email app with the message pre-filled.
        </span>
      </div>
    </form>
  );
}
