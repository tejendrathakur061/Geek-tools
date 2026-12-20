export function ErrorPanel({
  message,
  title = "Something went wrong",
}: {
  message: string;
  title?: string;
}) {
  return (
    <div
      className="rounded-xl border border-[#dc2626]/30 bg-[#dc2626]/5 p-4"
      role="alert"
      aria-live="assertive"
    >
      <p className="text-destructive text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs whitespace-pre-wrap text-[#dc2626]/80">{message}</p>
    </div>
  );
}
