// components/LoadingSkeleton.tsx
// Pulsing placeholder grid shown while /api requests are in flight.

interface LoadingSkeletonProps {
  rows?: number;
}

export default function LoadingSkeleton({ rows = 6 }: LoadingSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-graphite-200 bg-white p-5 dark:border-graphite-700 dark:bg-graphite-800"
        >
          <div className="h-4 w-2/3 rounded bg-graphite-200 dark:bg-graphite-700" />
          <div className="mt-3 h-3 w-1/2 rounded bg-graphite-100 dark:bg-graphite-700/60" />
          <div className="mt-6 flex gap-2">
            <div className="h-5 w-14 rounded-full bg-graphite-100 dark:bg-graphite-700/60" />
            <div className="h-5 w-14 rounded-full bg-graphite-100 dark:bg-graphite-700/60" />
            <div className="h-5 w-10 rounded-full bg-graphite-100 dark:bg-graphite-700/60" />
          </div>
        </div>
      ))}
    </div>
  );
}
