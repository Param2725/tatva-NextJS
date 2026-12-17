export default function Loading() {
  return (
    <div role="status" className="animate-pulse space-y-4">
      <span className="sr-only">Loading…</span>
      <div className="h-8 w-48 rounded-lg bg-gray-200" />
      <div className="h-11 rounded-lg bg-gray-200" />
      <div className="h-96 rounded-xl bg-gray-200" />
    </div>
  );
}
