"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpenCheck,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { AppRole } from "@/types/next-auth";
import type { RoadmapState } from "@/data/roadmap";
import type { ComputedRoadmapStats } from "@/lib/roadmap-stats";
import { StudentProfileShowcase } from "@/components/StudentProfileShowcase";
import { useLocale } from "@/lib/i18n/context";
import { formatMessage } from "@/lib/i18n/messages";

interface ProgressSummary {
  percent: number;
  completed: number;
  inProgress: number;
  totalTopics: number;
  doneSkills: number;
  totalSkills: number;
  loggedHours: number;
  journalCount: number;
  updatedAt: string | null;
}

interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  role: AppRole;
  isActive: boolean;
  learningGoal: string | null;
  createdAt: string;
  progressSummary: ProgressSummary | null;
}

interface InspectedUserDetail {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: AppRole;
    isActive: boolean;
    learningGoal: string | null;
    createdAt: string;
  };
  data: RoadmapState | null;
  stats: ComputedRoadmapStats | null;
  updatedAt: string | null;
}

interface AdminStudentsPanelProps {
  currentUserId: string;
  onNotify: (msg: string) => void;
}

export function AdminStudentsPanel({
  currentUserId,
  onNotify,
}: AdminStudentsPanelProps) {
  const { locale, msg } = useLocale();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | AppRole>("ALL");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [detail, setDetail] = useState<InspectedUserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<AppRole>("TEACHER");
  const [inviting, setInviting] = useState(false);
  const [sendingTestMail, setSendingTestMail] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      if (!res.ok) {
        onNotify(msg.admin.notifications.loadUsersFailed);
        return;
      }
      const json = await res.json();
      setUsers(Array.isArray(json?.users) ? json.users : []);
    } catch {
      onNotify(msg.admin.notifications.loadUsersFailed);
    } finally {
      setLoading(false);
    }
  }, [onNotify, msg.admin.notifications.loadUsersFailed]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const inspectUser = async (userId: string) => {
    setSelectedUserId(userId);
    setDetailLoading(true);
    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/roadmap`
      );
      if (!res.ok) {
        onNotify(msg.admin.notifications.loadRoadmapFailed);
        setDetail(null);
        return;
      }
      const json = (await res.json()) as InspectedUserDetail;
      setDetail(json);
    } catch {
      onNotify(msg.admin.notifications.loadRoadmapFailed);
    } finally {
      setDetailLoading(false);
    }
  };

  const updateUser = async (
    userId: string,
    patch: { role?: AppRole; isActive?: boolean }
  ) => {
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...patch }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error || msg.admin.notifications.updateUserFailed);
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, ...json.user } : u))
      );
      if (detail?.user.id === userId) {
        setDetail((prev) =>
          prev ? { ...prev, user: { ...prev.user, ...json.user } } : prev
        );
      }
      onNotify(msg.admin.notifications.updatedUser);
    } catch {
      onNotify(msg.admin.notifications.updateUserFailed);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inviteName,
          email: inviteEmail,
          role: inviteRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error || msg.admin.notifications.inviteFailed);
        return;
      }
      setUsers((prev) => [json.user, ...prev]);
      setInviteName("");
      setInviteEmail("");
      setShowInvite(false);
      onNotify(
        json.emailSent
          ? formatMessage(msg.admin.notifications.invitedViaResend, {
            email: json.user.email,
            role: msg.roles[inviteRole].label,
          })
          : json.emailWarning ||
          formatMessage(msg.admin.notifications.accountCreated, {
            email: json.user.email,
          })
      );
    } catch {
      onNotify(msg.admin.notifications.inviteFailed);
    } finally {
      setInviting(false);
    }
  };

  const handleTestEmail = async () => {
    setSendingTestMail(true);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json?.error || msg.admin.notifications.testMailFailed);
        return;
      }
      onNotify(
        json.delivered
          ? formatMessage(msg.admin.notifications.testMailSent, { to: json.to })
          : msg.admin.notifications.testMailLogged
      );
    } catch {
      onNotify(msg.admin.notifications.testMailFailed);
    } finally {
      setSendingTestMail(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (
        q &&
        !`${u.name || ""} ${u.email} ${u.learningGoal || ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, roleFilter]);

  return (
    <section className="space-y-5">
      {/* Header & Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" /> {msg.admin.title}
            </h2>
            <p className="text-xs text-slate-500">{msg.admin.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={sendingTestMail}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold disabled:opacity-60"
            >
              <Mail className="w-3.5 h-3.5" />
              {sendingTestMail ? msg.admin.sending : msg.admin.testEmailBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowInvite((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {msg.admin.inviteBtn}
            </button>
            <button
              type="button"
              onClick={loadUsers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {msg.common.refresh}
            </button>
          </div>
        </div>

        {showInvite && (
          <form
            onSubmit={handleInvite}
            className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                {msg.admin.inviteFullName}
              </label>
              <input
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder={msg.admin.inviteNamePlaceholder}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                {msg.common.email}
              </label>
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder={msg.admin.inviteEmailPlaceholder}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold mb-1">
                {msg.admin.inviteRole}
              </label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as AppRole)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="TEACHER">{msg.roles.TEACHER.label}</option>
                <option value="SUPER_ADMIN">
                  {msg.roles.SUPER_ADMIN.label}
                </option>
                <option value="STUDENT">{msg.roles.STUDENT.label}</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={inviting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              {inviting ? msg.admin.inviting : msg.admin.sendInviteBtn}
            </button>
          </form>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={msg.admin.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "ALL" | AppRole)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          >
            <option value="ALL">
              {formatMessage(msg.admin.allRoles, { n: users.length })}
            </option>
            <option value="STUDENT">
              {formatMessage(msg.admin.studentsCount, {
                n: users.filter((u) => u.role === "STUDENT").length,
              })}
            </option>
            <option value="TEACHER">
              {formatMessage(msg.admin.teachersCount, {
                n: users.filter((u) => u.role === "TEACHER").length,
              })}
            </option>
            <option value="SUPER_ADMIN">
              {formatMessage(msg.admin.adminsCount, {
                n: users.filter((u) => u.role === "SUPER_ADMIN").length,
              })}
            </option>
          </select>
        </div>
      </div>

      {/* Main grid: User list + clicked student inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          className={`${selectedUserId ? "lg:col-span-5" : "lg:col-span-12"
            } space-y-2.5`}
        >
          {loading && users.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              {msg.admin.loadingUsers}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              {msg.admin.noMatchingUsers}
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isSelected = selectedUserId === u.id;
              const isSelf = u.id === currentUserId;
              const summary = u.progressSummary;
              return (
                <div
                  key={u.id}
                  onClick={() => inspectUser(u.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      inspectUser(u.id);
                    }
                  }}
                  className={`rounded-2xl p-4 border cursor-pointer transition-colors space-y-3 ${isSelected
                      ? "bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-700"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700"
                    }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold truncate">
                          {u.name || msg.common.unnamedUser}
                        </span>
                        {isSelf && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700">
                            {msg.common.you}
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${u.role === "SUPER_ADMIN"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : u.role === "TEACHER"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                : "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                            }`}
                        >
                          {msg.roles[u.role].label}
                        </span>
                        {!u.isActive && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                            {msg.admin.suspendedBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {u.email}
                      </p>
                      {u.learningGoal && (
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {msg.common.goalPrefix} {u.learningGoal}
                        </p>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label={`Role for ${u.email}`}
                        disabled={isSelf || updatingId === u.id}
                        value={u.role}
                        onChange={(e) =>
                          updateUser(u.id, { role: e.target.value as AppRole })
                        }
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs disabled:opacity-50"
                      >
                        <option value="STUDENT">
                          {msg.roles.STUDENT.label}
                        </option>
                        <option value="TEACHER">
                          {msg.roles.TEACHER.label}
                        </option>
                        <option value="SUPER_ADMIN">
                          {msg.roles.SUPER_ADMIN.label}
                        </option>
                      </select>
                      <button
                        type="button"
                        disabled={isSelf || updatingId === u.id}
                        onClick={() =>
                          updateUser(u.id, { isActive: !u.isActive })
                        }
                        className={`px-2 py-1 rounded-lg text-xs font-semibold border disabled:opacity-50 ${u.isActive
                            ? "border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-800"
                            : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-800"
                          }`}
                      >
                        {u.isActive
                          ? msg.admin.suspendBtn
                          : msg.admin.activateBtn}
                      </button>
                    </div>
                  </div>

                  {summary ? (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">
                          {formatMessage(msg.admin.roadmapLine, {
                            pct: summary.percent,
                            done: summary.completed,
                            total: summary.totalTopics,
                          })}
                        </span>
                        <span>
                          {summary.loggedHours.toFixed(1)}
                          {msg.common.hoursShort} · {summary.journalCount}{" "}
                          {msg.common.logsWord}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${summary.percent}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      {msg.admin.noPersonalTracking}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Selected Student Roadmap Inspector */}
        {selectedUserId && (
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-5 h-fit">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-indigo-600">
                  {msg.admin.inspectorKicker}
                </p>
                <h3 className="text-lg font-bold">
                  {detail?.user.name ||
                    detail?.user.email ||
                    msg.common.loading}
                </h3>
                {detail?.user && (
                  <p className="text-xs text-slate-500">
                    {detail.user.email} · {msg.roles[detail.user.role].label}
                    {detail.updatedAt
                      ? ` · ${formatMessage(msg.admin.lastUpdated, {
                        date: new Date(detail.updatedAt).toLocaleString(
                          locale === "bn" ? "bn-BD" : undefined
                        ),
                      })}`
                      : ""}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedUserId(null);
                  setDetail(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close inspector"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailLoading ? (
              <p className="text-sm text-slate-500">
                {msg.admin.loadingDetail}
              </p>
            ) : !detail?.data || !detail.stats ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-500 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                {msg.admin.noDetailYet}
              </div>
            ) : (
              <div className="space-y-5">
                <StudentProfileShowcase
                  user={detail.user}
                  state={detail.data}
                  updatedAt={detail.updatedAt}
                  readOnly
                />

                {/* Recent Study Journal */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                    <BookOpenCheck className="w-3.5 h-3.5" />{" "}
                    {msg.admin.recentJournal}
                  </h4>
                  {detail.data.journal.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {msg.admin.noJournalYet}
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {detail.data.journal.slice(0, 10).map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-2.5 text-xs"
                        >
                          <div className="flex justify-between font-semibold">
                            <span>{entry.topicTitle}</span>
                            <span className="text-slate-500">
                              {formatMessage(msg.admin.confidenceLine, {
                                mins: entry.minutes,
                                conf: entry.confidence,
                              })}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                            {entry.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
