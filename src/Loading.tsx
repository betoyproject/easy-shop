export function Skeleton({
  label,
  rows,
  messages = false,
}: {
  label: string;
  rows: number;
  messages?: boolean;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className={messages ? "skeleton loadingMessages" : "skeleton"}
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} aria-hidden="true">
          <span />
          <div>
            <span />
            {messages && <span />}
          </div>
        </div>
      ))}
    </div>
  );
}
