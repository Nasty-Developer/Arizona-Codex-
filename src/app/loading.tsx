export default function Loading() {
  return (
    <div className="container-page py-16" role="status" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="h-8 w-48 animate-pulse rounded-md bg-surface-2" aria-hidden="true" />
      <div className="mt-4 h-4 w-72 animate-pulse rounded bg-surface-2" aria-hidden="true" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-72 animate-pulse rounded-xl border border-line bg-surface-2" />
        ))}
      </div>
    </div>
  );
}
