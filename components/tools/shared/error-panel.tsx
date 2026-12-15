export function ErrorPanel({
  message,
  title = "Something went wrong",
}: {
  message: string;
  title?: string;
}) {
  return (
    <div
      className="border-destructive/30 bg-destructive/5 rounded-md border p-4"
      role="alert"
      aria-live="assertive"
    >
      <p className="text-destructive text-sm font-medium">{title}</p>
      <p className="text-destructive/80 mt-1 font-mono text-xs whitespace-pre-wrap">{message}</p>
    </div>
  );
}
