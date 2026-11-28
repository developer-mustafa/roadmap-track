"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  FolderGit2,
  Hammer,
  Paperclip,
  Sparkles,
  Target,
  User as UserIcon,
} from "lucide-react";
import type { AppRole } from "@/types/next-auth";
import type { RoadmapPhase, RoadmapState, RoadmapTopic, TopicProgress } from "@/data/roadmap";
import { computeRoadmapStats } from "@/lib/roadmap-stats";
import { ROLE_META } from "@/lib/role-info";

export interface StudentProfileUser {
  id: string;
  name: string | null;
  email: string | null;
  role: AppRole;
  learningGoal?: string | null;
  createdAt?: string | null;
  isActive?: boolean;
}

interface StudentProfileShowcaseProps {
  user: StudentProfileUser;
  state: RoadmapState;
  updatedAt?: string | null;
  readOnly?: boolean;
  onOpenTopic?: (topicId: string) => void;
}

interface ProjectCardItem {
  phase: RoadmapPhase;
  topic: RoadmapTopic;
  prog: TopicProgress;
  hasSubmission: boolean;
}

function getInitials(name: string | null, email: string | null): string {
  const src = (name || email || "U").trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function computeStreak(state: RoadmapState): number {
  const dayKeys = new Set<string>();
  for (const entry of state.journal) {
    const ts = Date.parse(entry.date);
    if (!Number.isNaN(ts)) {
      dayKeys.add(new Date(ts).toISOString().slice(0, 10));
    }
  }
  let streak = 0;
  const cursor = new Date();
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!dayKeys.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (dayKeys.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function StudentProfileShowcase({
  user,
  state,
  updatedAt,
  readOnly = false,
  onOpenTopic,
}: StudentProfileShowcaseProps) {
  const [projectFilter, setProjectFilter] = useState<"submitted" | "active" | "all">("submitted");

  const stats = useMemo(() => computeRoadmapStats(state), [state]);
  const streak = useMemo(() => computeStreak(state), [state]);
  const roleMeta = ROLE_META[user.role] ?? ROLE_META.STUDENT;

  const projectItems = useMemo<ProjectCardItem[]>(() => {
    const list: ProjectCardItem[] = [];
    for (const phase of state.phases) {
      for (const topic of phase.topics) {
        const prog: TopicProgress = state.progress[topic.id] ?? {
          status: "not-started",
          checkedSkills: [],
          notes: "",
          minutesLogged: 0,
          resources: [],
        };
        const hasSubmission = Boolean(
          prog.projectUrl?.trim() || (prog.attachments && prog.attachments.length > 0)
        );
        list.push({ phase, topic, prog, hasSubmission });
      }
    }
    return list;
  }, [state.phases, state.progress]);

  const submittedCount = useMemo(
    () => projectItems.filter((p) => p.hasSubmission).length,
    [projectItems]
  );

  const visibleProjects = useMemo(() => {
    if (projectFilter === "submitted") {
      const subs = projectItems.filter((p) => p.hasSubmission);
      return subs.length > 0
        ? subs
        : projectItems.filter((p) => p.prog.status !== "not-started");
    }
    if (projectFilter === "active") {
      return projectItems.filter(
        (p) => p.hasSubmission || p.prog.status !== "not-started"
      );
    }
    return projectItems;
  }, [projectItems, projectFilter]);

  const openAttachment = async (key: string) => {
    try {
      const res = await fetch(`/api/storage/attachments?key=${encodeURIComponent(key)}`);
      if (!res.ok) return;
      const json = await res.json();
      if (json?.url) window.open(json.url, "_blank", "noopener,noreferrer");
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {/* Beautiful Student Profile Hero */}
      <section className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 px-6 py-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur border border-white/25 flex items-center justify-center text-xl font-extrabold tracking-tight shrink-0">
                {getInitials(user.name, user.email)}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold truncate">
                    {user.name || "DevPath Learner"}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-white/20 border border-white/30">
                    {roleMeta.label}
                  </span>
                  {user.isActive === false && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-rose-500/80">
                      Suspended
                    </span>
                  )}
                </div>
                <p className="text-xs text-indigo-100 truncate">{user.email}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-indigo-100 pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Target className="w-3.5 h-3.5" />
                    {user.learningGoal || "Full-Stack Next.js Developer"}
                  </span>
                  {updatedAt && (
                    <span className="opacity-85">
                      Synced {new Date(updatedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Overall Mastery Ring / Pill */}
            <div className="bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-center shrink-0">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-indigo-100">
                Roadmap Mastery
              </div>
              <div className="text-3xl font-black leading-tight">{stats.percent}%</div>
              <div className="text-[11px] text-indigo-100">
                {stats.completed} / {stats.totalTopics} topics
              </div>
            </div>
          </div>
        </div>

        {/* 4 Clean Profile Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800">
          <div className="bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-indigo-600" /> Topics Completed
            </div>
            <div className="mt-1 text-lg font-extrabold">
              {stats.completed}{" "}
              <span className="text-xs font-normal text-slate-500">
                ({stats.inProgress} active)
              </span>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Sub-Skills
            </div>
            <div className="mt-1 text-lg font-extrabold">
              {stats.doneSkills}{" "}
              <span className="text-xs font-normal text-slate-500">
                / {stats.totalSkills}
              </span>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <FolderGit2 className="w-3.5 h-3.5 text-violet-600" /> Projects Submitted
            </div>
            <div className="mt-1 text-lg font-extrabold">
              {submittedCount}{" "}
              <span className="text-xs font-normal text-slate-500">
                / {projectItems.length}
              </span>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500" /> Study &amp; Streak
            </div>
            <div className="mt-1 text-lg font-extrabold">
              {stats.loggedHours.toFixed(1)}h{" "}
              <span className="text-xs font-normal text-slate-500">
                · {streak}d streak
              </span>
            </div>
          </div>
        </div>

        {/* Phase-by-Phase Skill Bars */}
        <div className="p-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
              <UserIcon className="w-3.5 h-3.5 text-indigo-600" /> Phase Progress Breakdown
            </h3>
            {stats.nextFocus && (
              <span className="text-xs text-slate-500">
                Current Focus:{" "}
                <strong className="text-indigo-600 dark:text-indigo-400">
                  {stats.nextFocus.topic.title}
                </strong>
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {state.phases.map((phase) => {
              const done = phase.topics.filter(
                (t) => state.progress[t.id]?.status === "completed"
              ).length;
              const pct = phase.topics.length
                ? Math.round((done / phase.topics.length) * 100)
                : 0;
              return (
                <div
                  key={phase.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold truncate">
                      {phase.step}. {phase.badge}
                    </span>
                    <span className="font-semibold text-slate-500">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: phase.color }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {done}/{phase.topics.length} topics
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Project Portfolio Cards Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" /> Project Portfolio &amp; Mini-Projects
            </h3>
            <p className="text-xs text-slate-500">
              {submittedCount > 0
                ? `${submittedCount} submitted project${submittedCount === 1 ? "" : "s"} with live demos or evidence files.`
                : "Mini-projects started or completed across the curriculum."}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
            {(
              [
                ["submitted", `Submitted (${submittedCount})`],
                ["active", "In Progress / Done"],
                ["all", `All (${projectItems.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setProjectFilter(key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  projectFilter === key
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
            <Hammer className="w-7 h-7 text-indigo-500 mx-auto" />
            <p className="text-sm font-semibold">No projects in this filter yet</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {readOnly
                ? "This student hasn't submitted project links or started any mini-projects yet."
                : "Open any topic in the Roadmap, paste your GitHub or demo link, or attach a screenshot to showcase your build here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleProjects.map(({ phase, topic, prog, hasSubmission }) => {
              const skillsDone = prog.checkedSkills?.length ?? 0;
              const statusLabel = hasSubmission
                ? "Submitted"
                : prog.status === "completed"
                ? "Completed"
                : prog.status === "in-progress"
                ? "In Progress"
                : "Not Started";
              const statusClass = hasSubmission
                ? "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800"
                : prog.status === "completed"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                : prog.status === "in-progress"
                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
                : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";

              return (
                <article
                  key={topic.id}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
                >
                  <div>
                    <div
                      className="h-1.5 w-full"
                      style={{ backgroundColor: phase.color }}
                    />
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white"
                          style={{ backgroundColor: phase.color }}
                        >
                          Phase {phase.step} · {phase.badge}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold leading-snug">
                          {topic.title}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {topic.project}
                        </p>
                      </div>

                      {prog.notes?.trim() && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 border border-slate-200/70 dark:border-slate-800">
                          “{prog.notes.trim()}”
                        </div>
                      )}

                      {prog.attachments && prog.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {prog.attachments.map((att) => (
                            <button
                              key={att.key}
                              type="button"
                              onClick={() => openAttachment(att.key)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold hover:underline"
                            >
                              <Paperclip className="w-3 h-3" />
                              <span className="truncate max-w-[140px]">{att.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500 inline-flex items-center gap-2">
                      <span>
                        {skillsDone}/{topic.skills.length} skills
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {prog.minutesLogged ?? 0}m
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {prog.projectUrl?.trim() && (
                        <a
                          href={prog.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                        >
                          Live / Repo <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {!readOnly && onOpenTopic && (
                        <button
                          type="button"
                          onClick={() => onOpenTopic(topic.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {hasSubmission ? "Edit" : "Submit"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
