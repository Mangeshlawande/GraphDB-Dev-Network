"use client";
// components/SearchBar.tsx
// Controlled search input for filtering the developer grid by name,
// role, or location. Debounces onChange upstream in the caller.

import { useId } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  const id = useId();

  return (
    <div className="relative w-full max-w-xl">
      <label htmlFor={id} className="sr-only">
        Search developers
      </label>
      <svg
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400 dark:text-graphite-500"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
        <path d="M18 18L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder ?? "Search by name, role, or location…"}
        className="w-full rounded-full border border-graphite-200 bg-white py-3 pl-11 pr-4 text-sm text-graphite-900 shadow-sm outline-none transition-colors placeholder:text-graphite-400 focus:border-signal-400 focus:ring-2 focus:ring-signal-100 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-100 dark:placeholder:text-graphite-500 dark:focus:border-signal-500 dark:focus:ring-signal-500/20"
      />
    </div>
  );
}
