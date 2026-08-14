// components/SkillBadge.tsx
// Small pill used to render a skill (and optionally its KNOWS level).

import { titleCase } from "@/lib/utils";

interface SkillBadgeProps {
  name: string;
  category?: string;
  level?: string;
}

const CATEGORY_DOT: Record<string, string> = {
  language: "bg-node-lang",
  framework: "bg-node-framework",
  database: "bg-node-database",
  cloud: "bg-node-cloud",
  tool: "bg-node-tool",
};

export default function SkillBadge({ name, category, level }: SkillBadgeProps) {
  const dot = (category && CATEGORY_DOT[category.toLowerCase()]) || "bg-node-tool";

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-graphite-200 bg-white px-3 py-1 text-xs font-medium text-graphite-700 shadow-sm dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-200">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {name}
      {level ? <span className="text-graphite-400 dark:text-graphite-500">· {titleCase(level)}</span> : null}
    </span>
  );
}
