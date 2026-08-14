// components/DeveloperCard.tsx
// Card for one developer in the home page grid. Pure presentation —
// data comes from the DeveloperListItem passed in as a prop.

import Link from "next/link";
import { DeveloperListItem } from "@/lib/types";

interface DeveloperCardProps {
  developer: DeveloperListItem;
}

const INITIAL_BG = [
  "bg-signal-100 text-signal-700 dark:bg-signal-700/30 dark:text-signal-300",
  "bg-node-lang/20 text-node-lang dark:bg-node-lang/25",
  "bg-node-framework/20 text-node-framework dark:bg-node-framework/25",
  "bg-node-cloud/20 text-node-cloud dark:bg-node-cloud/25",
];

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function hashIndex(seed: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % mod;
}

export default function DeveloperCard({ developer }: DeveloperCardProps) {
  const colorClass = INITIAL_BG[hashIndex(developer.id, INITIAL_BG.length)];

  return (
    <Link
      href={`/developers/${developer.id}`}
      className="group flex flex-col rounded-2xl border border-graphite-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-signal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-500 dark:border-graphite-700 dark:bg-graphite-800 dark:hover:border-signal-500"
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${colorClass}`}
          aria-hidden="true"
        >
          {initials(developer.name)}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-graphite-900 dark:text-graphite-50">
            {developer.name}
          </h3>
          <p className="truncate text-sm text-graphite-500 dark:text-graphite-400">{developer.role}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-graphite-500 dark:text-graphite-400">
        <span>{developer.experience} yrs experience</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{developer.location}</span>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-graphite-100 pt-3 text-xs font-medium text-graphite-600 dark:border-graphite-700 dark:text-graphite-300">
        <span>{developer.skillCount} skills</span>
        <span aria-hidden="true">·</span>
        <span>{developer.projectCount} projects</span>
        <span className="ml-auto text-signal-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-signal-400">
          View graph →
        </span>
      </div>
    </Link>
  );
}
