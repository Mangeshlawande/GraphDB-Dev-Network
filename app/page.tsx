"use client";
// app/page.tsx
// Home page: hero, stats dashboard, search bar, and the developer grid.

import { useEffect, useMemo, useState } from "react";
import DeveloperCard from "@/components/DeveloperCard";
import SearchBar from "@/components/SearchBar";
import StatsCard from "@/components/StatsCard";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import EmptyState from "@/components/EmptyState";
import { DashboardStats, DeveloperListItem } from "@/lib/types";

type FetchState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

export default function HomePage() {
  const [statsState, setStatsState] = useState<FetchState<DashboardStats>>({
    status: "loading",
  });
  const [developersState, setDevelopersState] = useState<
    FetchState<DeveloperListItem[]>
  >({ status: "loading" });
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stats")
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json()).error ?? "Request failed");
        return res.json();
      })
      .then((data: DashboardStats) => {
        if (!cancelled) setStatsState({ status: "ready", data });
      })
      .catch((err: Error) => {
        if (!cancelled) setStatsState({ status: "error", message: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setDevelopersState({ status: "loading" });
    const query = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
    const timeout = setTimeout(() => {
      fetch(`/api/developers${query}`)
        .then(async (res) => {
          if (!res.ok) throw new Error((await res.json()).error ?? "Request failed");
          return res.json();
        })
        .then((data: DeveloperListItem[]) => {
          if (!cancelled) setDevelopersState({ status: "ready", data });
        })
        .catch((err: Error) => {
          if (!cancelled) setDevelopersState({ status: "error", message: err.message });
        });
    }, search ? 250 : 0);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search]);

  const statCards = useMemo(() => {
    if (statsState.status !== "ready") return null;
    const s = statsState.data;
    return [
      { label: "Developers", value: s.developerCount },
      { label: "Skills", value: s.skillCount },
      { label: "Projects", value: s.projectCount },
      { label: "Technologies", value: s.technologyCount },
      { label: "Companies", value: s.companyCount },
      { label: "Connections", value: s.connectionCount },
    ];
  }, [statsState]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-grid">
        <div className="mx-auto max-w-6xl px-6 pb-14 pt-16 sm:pt-24">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-graphite-200 bg-white px-3 py-1 text-xs font-medium text-graphite-500 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-400">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-500" />
            Live graph traversal, not a directory
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight tracking-tight text-graphite-900 sm:text-5xl dark:text-graphite-50">
            See how your engineers actually connect.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-graphite-600 sm:text-lg dark:text-graphite-400">
            Every developer here is a node. Skills, projects, technologies, and
            companies are edges you can walk — two, three hops at a time — to
            find who really knows what, and who they built it with.
          </p>
          <div className="mt-8">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-6">
        {statsState.status === "error" ? (
          <div className="rounded-2xl border border-graphite-200 bg-white px-5 py-4 text-sm text-graphite-500 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-400">
            Statistics are unavailable right now. {statsState.message}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {statCards
              ? statCards.map((card) => <StatsCard key={card.label} {...card} />)
              : Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-2xl border border-graphite-200 bg-white dark:border-graphite-700 dark:bg-graphite-800"
                  />
                ))}
          </div>
        )}
      </section>

      {/* Developer grid */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 className="font-display text-xl font-semibold text-graphite-900 dark:text-graphite-50">
            {search.trim() ? "Matching developers" : "All developers"}
          </h2>
          {developersState.status === "ready" ? (
            <span className="text-sm text-graphite-400 dark:text-graphite-500">
              {developersState.data.length} result
              {developersState.data.length === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        {developersState.status === "loading" && <LoadingSkeleton />}

        {developersState.status === "error" && (
          <EmptyState
            title="Couldn't reach the graph"
            description={developersState.message}
          />
        )}

        {developersState.status === "ready" && developersState.data.length === 0 && (
          <EmptyState
            title="No developers match that search"
            description="Try a different name, role, or location."
          />
        )}

        {developersState.status === "ready" && developersState.data.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {developersState.data.map((developer) => (
              <DeveloperCard key={developer.id} developer={developer} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
