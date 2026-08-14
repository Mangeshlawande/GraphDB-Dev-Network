// components/EmptyState.tsx
// Shown when a search returns no results, or a section has nothing to show.

interface EmptyStateProps {
  title: string;
  description?: string;
}

export default function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-graphite-300 bg-graphite-50 px-6 py-16 text-center dark:border-graphite-600 dark:bg-graphite-800/50">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="mb-4 text-graphite-300 dark:text-graphite-600"
      >
        <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="30" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="20" cy="30" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M13 12L18 27M27 12L22 27" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 3" />
      </svg>
      <p className="text-base font-semibold text-graphite-700 dark:text-graphite-200">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-graphite-500 dark:text-graphite-400">{description}</p>
      ) : null}
    </div>
  );
}
