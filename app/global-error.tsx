"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          backgroundColor: "#ffffff",
          color: "#111111",
        }}
      >
        <div style={{ maxWidth: 448, padding: "96px 24px", textAlign: "center" }}>
          <p
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#6b7280",
              margin: 0,
            }}
          >
            Error
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 0" }}>
            GeekTools failed to load
          </h1>
          <p
            style={{
              fontSize: 14,
              color: "#6b7280",
              marginTop: 8,
              wordBreak: "break-word",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            }}
          >
            {error?.message || "An unexpected error occurred."}
          </p>
          {error?.digest ? (
            <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>Ref: {error.digest}</p>
          ) : null}
          <div style={{ marginTop: 24, display: "flex", justifyContent: "center", gap: 8 }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                height: 36,
                padding: "0 16px",
                borderRadius: 6,
                border: "none",
                backgroundColor: "#111111",
                color: "#ffffff",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Reload
            </button>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                height: 36,
                padding: "0 16px",
                borderRadius: 6,
                border: "1px solid #e5e7eb",
                backgroundColor: "#ffffff",
                color: "#111111",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
