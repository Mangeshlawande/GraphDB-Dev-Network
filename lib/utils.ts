// lib/utils.ts
// Small, dependency-free helpers shared across the app.

import neo4j, { Integer, Node, Relationship } from "neo4j-driver";

/**
 * Converts a Neo4j Integer (or a plain number, for convenience) to a
 * regular JS number. CognoDB returns 64-bit integers for counts and
 * numeric properties, which the driver represents as `Integer` objects
 * to avoid silent precision loss — this safely unwraps them.
 */
export function toNumber(value: Integer | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (neo4j.isInt(value)) return value.toNumber();
  return value;
}

/** Extracts a plain properties object from a Neo4j Node. */
export function nodeProps<T>(node: Node): T {
  const props = { ...node.properties } as Record<string, unknown>;
  for (const key of Object.keys(props)) {
    const v = props[key];
    if (neo4j.isInt(v as Integer)) {
      props[key] = toNumber(v as Integer);
    }
  }
  return props as T;
}

/** Extracts a plain properties object from a Neo4j Relationship. */
export function relProps<T>(rel: Relationship): T {
  const props = { ...rel.properties } as Record<string, unknown>;
  for (const key of Object.keys(props)) {
    const v = props[key];
    if (neo4j.isInt(v as Integer)) {
      props[key] = toNumber(v as Integer);
    }
  }
  return props as T;
}

/** Joins class names, skipping falsy values. Tiny local replacement for `clsx`. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Formats a difficulty/level string into title case for display. */
export function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}
