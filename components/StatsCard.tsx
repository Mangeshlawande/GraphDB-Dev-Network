// components/StatsCard.tsx
// A single dashboard statistic, styled as a graph "node" summary.

interface StatsCardProps {
  label: string;
  value: number;
  hint?: string;
}

export default function StatsCard({ label, value, hint }: StatsCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-graphite-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-signal-50" aria-hidden="true" />
      <p className="relative text-3xl font-bold tracking-tight text-graphite-900 tabular-nums">
        {value.toLocaleString()}
      </p>
      <p className="relative mt-1 text-sm font-medium text-graphite-500">{label}</p>
      {hint ? <p className="relative mt-2 text-xs text-graphite-400">{hint}</p> : null}
    </div>
  );
}
