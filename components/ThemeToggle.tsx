"use client";

// components/ThemeToggle.tsx
// Sun/moon toggle button for the header.
import { useState, useEffect } from "react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Sync execution state directly with the browser's execution framework
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  // Prevent initial attribute/element mismatches during the server hydration pass
  if (!mounted) {
    return (
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite-200 bg-white text-graphite-600 transition-colors dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-300"
        aria-hidden="true"
      >
        <span className="h-[16px] w-[16px]" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-graphite-200 bg-white text-graphite-600 transition-colors hover:border-signal-300 hover:text-signal-600 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-300 dark:hover:border-signal-500 dark:hover:text-signal-400"
    >
      {isDark ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M8 1.2v1.6M8 13.2v1.6M14.8 8h-1.6M2.8 8H1.2M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1M12.6 12.6l-1.1-1.1M4.5 4.5L3.4 3.4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M13.5 9.7A6 6 0 0 1 6.3 2.5a6 6 0 1 0 7.2 7.2Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
