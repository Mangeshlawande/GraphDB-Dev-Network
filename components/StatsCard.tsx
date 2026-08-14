// components/StatsCard.tsx
// A single dashboard statistic, styled as a graph "node" summary.

interface StatsCardProps {
  label: string;
  value: number;
  hint?: string;
}

export default function StatsCard({ label, value, hint }: StatsCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-graphite-200 bg-white p-5 shadow-sm transition-colors hover:shadow-md dark:border-graphite-700 dark:bg-graphite-800">
      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-signal-50 dark:bg-signal-700/20" aria-hidden="true" />
      <p className="relative text-3xl font-bold tracking-tight text-graphite-900 tabular-nums dark:text-graphite-50">
        {value.toLocaleString()}
      </p>
      <p className="relative mt-1 text-sm font-medium text-graphite-500 dark:text-graphite-400">{label}</p>
      {hint ? <p className="relative mt-2 text-xs text-graphite-400 dark:text-graphite-500">{hint}</p> : null}
    </div>
  );
}
