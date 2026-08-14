// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import ThemeProvider, { themeInitScript } from "@/components/ThemeProvider";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "CognoDB Developer Network",
  description:
    "A developer knowledge graph — explore how engineers, skills, projects, and companies connect.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets the `dark` class before first paint, based on the user's
            saved choice or OS preference, so there's no flash of the
            wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-graphite-50 font-sans text-graphite-900 antialiased transition-colors dark:bg-graphite-900 dark:text-graphite-100">
        <ThemeProvider>
          <header className="border-b border-graphite-200 bg-white/80 backdrop-blur transition-colors dark:border-graphite-700 dark:bg-graphite-900/80">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <a href="/" className="flex items-center gap-2">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                  <circle cx="5" cy="5" r="3" fill="#4F6DF5" />
                  <circle cx="17" cy="5" r="3" fill="#2FA37A" />
                  <circle cx="11" cy="17" r="3" fill="#D9822B" />
                  <path d="M7 6.5L15 6.5M6.5 7.5L10 15.5M15.5 7.5L12 15.5" stroke="#CBCBC5" strokeWidth="1.2" />
                </svg>
                <span className="font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">
                  CognoDB<span className="text-signal-500">.</span>Network
                </span>
              </a>
              <div className="flex items-center gap-4">
                <span className="hidden text-xs font-medium uppercase tracking-wide text-graphite-400 sm:block dark:text-graphite-500">
                  Developer Knowledge Graph
                </span>
                <ThemeToggle />
              </div>
            </div>
          </header>
          <main>{children}</main>
          <footer className="mt-20 border-t border-graphite-200 py-8 text-center text-xs text-graphite-400 dark:border-graphite-700 dark:text-graphite-500">
            Built on CognoDB Cloud · openCypher over Bolt
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
