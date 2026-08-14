"use client";
// app/developers/[id]/page.tsx
// Developer detail: profile card, skills, projects, technologies
// (reached via 2-hop traversal), recommended collaborators, and
// directly connected developers.

import { use, useEffect, useState } from "react";
import Link from "next/link";
import SkillBadge from "@/components/SkillBadge";
import EmptyState from "@/components/EmptyState";
import { DeveloperDetail, Recommendation } from "@/lib/types";

type FetchState<T> =
  | { status: "loading" }
  | { status: "error"; message: string; notFound?: boolean }
  | { status: "ready"; data: T };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function DeveloperDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const [detailState, setDetailState] = useState<FetchState<DeveloperDetail>>({
    status: "loading",
  });
  const [recsState, setRecsState] = useState<FetchState<Recommendation[]>>({
    status: "loading",
  });

  useEffect(() => {
    let cancelled = false;
    setDetailState({ status: "loading" });

    fetch(`/api/developer/${id}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) {
          throw Object.assign(new Error(body.error ?? "Request failed"), {
            notFound: res.status === 404,
          });
        }
        return body as DeveloperDetail;
      })
      .then((data) => {
        if (!cancelled) setDetailState({ status: "ready", data });
      })
      .catch((err: Error & { notFound?: boolean }) => {
        if (!cancelled)
          setDetailState({ status: "error", message: err.message, notFound: err.notFound });
      });

    fetch(`/api/recommendations?id=${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json()).error ?? "Request failed");
        return res.json() as Promise<Recommendation[]>;
      })
      .then((data) => {
        if (!cancelled) setRecsState({ status: "ready", data });
      })
      .catch((err: Error) => {
        if (!cancelled) setRecsState({ status: "error", message: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (detailState.status === "loading") {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16">
        <div className="h-40 animate-pulse rounded-2xl border border-graphite-200 bg-white dark:border-graphite-700 dark:bg-graphite-800" />
      </div>
    );
  }

  if (detailState.status === "error") {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16">
        <EmptyState
          title={detailState.notFound ? "Developer not found" : "Couldn't load this developer"}
          description={
            detailState.notFound
              ? "This id doesn't exist in the graph. They may have been removed."
              : detailState.message
          }
        />
        <div className="mt-6 text-center">
          <Link href="/" className="text-sm font-medium text-signal-600 hover:underline">
            ← Back to all developers
          </Link>
        </div>
      </div>
    );
  }

  const { developer, skills, projects, technologies, companies, connections } =
    detailState.data;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <Link href="/" className="text-sm font-medium text-graphite-500 hover:text-signal-600 dark:text-graphite-400 dark:hover:text-signal-400">
        ← All developers
      </Link>

      {/* Profile card */}
      <section className="mt-4 rounded-2xl border border-graphite-200 bg-white p-8 shadow-sm dark:border-graphite-700 dark:bg-graphite-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold text-graphite-900 dark:text-graphite-50">
              {developer.name}
            </h1>
            <p className="mt-1 text-base text-graphite-500 dark:text-graphite-400">{developer.role}</p>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <p className="text-xl font-semibold text-graphite-900 dark:text-graphite-50">
                {developer.experience}
              </p>
              <p className="text-xs text-graphite-400 dark:text-graphite-500">years exp.</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-graphite-900 dark:text-graphite-50">{skills.length}</p>
              <p className="text-xs text-graphite-400 dark:text-graphite-500">skills</p>
            </div>
            <div>
              <p className="text-xl font-semibold text-graphite-900 dark:text-graphite-50">{projects.length}</p>
              <p className="text-xs text-graphite-400 dark:text-graphite-500">projects</p>
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-graphite-500 dark:text-graphite-400">📍 {developer.location}</p>

        {companies.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-graphite-100 pt-4 dark:border-graphite-700">
            {companies.map((c) => (
              <span
                key={c.name}
                className="rounded-full bg-graphite-100 px-3 py-1 text-xs font-medium text-graphite-600 dark:bg-graphite-700 dark:text-graphite-300"
              >
                {c.name}
                {c.from ? ` · ${c.from}${c.to ? `–${c.to}` : "–present"}` : ""}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Skills */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">Skills</h2>
        {skills.length === 0 ? (
          <EmptyState title="No skills recorded yet" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <SkillBadge
                key={skill.name}
                name={skill.name}
                category={skill.category}
                level={skill.level}
              />
            ))}
          </div>
        )}
      </section>

      {/* Projects */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">
          Projects built
        </h2>
        {projects.length === 0 ? (
          <EmptyState title="No projects recorded yet" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl border border-graphite-200 bg-white p-5 dark:border-graphite-700 dark:bg-graphite-800"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-graphite-900 dark:text-graphite-50">{project.name}</h3>
                  <span className="shrink-0 rounded-full bg-signal-50 px-2 py-0.5 text-xs font-medium text-signal-700 dark:bg-signal-700/20 dark:text-signal-400">
                    {project.difficulty}
                  </span>
                </div>
                <p className="mt-2 text-sm text-graphite-500 dark:text-graphite-400">{project.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Technologies — surfaced via the Developer -> Project -> Technology traversal */}
      <section className="mt-8">
        <h2 className="mb-1 font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">
          Technologies used
        </h2>
        <p className="mb-3 text-xs text-graphite-400 dark:text-graphite-500">
          Discovered by traversing built projects two hops out to their technologies.
        </p>
        {technologies.length === 0 ? (
          <EmptyState title="No technologies discovered through built projects" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <span
                key={tech.name}
                className="rounded-full border border-graphite-200 bg-graphite-50 px-3 py-1 text-xs font-medium text-graphite-600 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-300"
              >
                {tech.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Recommended collaborators */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">
          Recommended collaborators
        </h2>
        {recsState.status === "loading" && (
          <div className="h-16 animate-pulse rounded-2xl border border-graphite-200 bg-white dark:border-graphite-700 dark:bg-graphite-800" />
        )}
        {recsState.status === "error" && (
          <EmptyState title="Couldn't load recommendations" description={recsState.message} />
        )}
        {recsState.status === "ready" && recsState.data.length === 0 && (
          <EmptyState title="No shared-skill matches found" />
        )}
        {recsState.status === "ready" && recsState.data.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {recsState.data.map((rec) => (
              <Link
                key={rec.id}
                href={`/developers/${rec.id}`}
                className="flex items-center justify-between rounded-xl border border-graphite-200 bg-white px-4 py-3 transition-colors hover:border-signal-300 dark:border-graphite-700 dark:bg-graphite-800 dark:hover:border-signal-500"
              >
                <div>
                  <p className="text-sm font-semibold text-graphite-900 dark:text-graphite-50">{rec.name}</p>
                  <p className="text-xs text-graphite-500 dark:text-graphite-400">{rec.role}</p>
                </div>
                <span className="rounded-full bg-graphite-100 px-2 py-1 text-xs font-medium text-graphite-600 dark:bg-graphite-700 dark:text-graphite-300">
                  {rec.sharedSkills} shared skill{rec.sharedSkills === 1 ? "" : "s"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Connected developers */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-graphite-900 dark:text-graphite-50">
          Connected developers
        </h2>
        {connections.length === 0 ? (
          <EmptyState title="No direct connections recorded" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {connections.map((conn) => (
              <Link
                key={conn.id}
                href={`/developers/${conn.id}`}
                className="rounded-full border border-graphite-200 bg-white px-3 py-1.5 text-xs font-medium text-graphite-700 hover:border-signal-300 dark:border-graphite-700 dark:bg-graphite-800 dark:text-graphite-300 dark:hover:border-signal-500"
              >
                {conn.name}
                <span className="ml-1.5 text-graphite-400 dark:text-graphite-500">· {conn.strength}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
