"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Cloud,
  Compass,
  Download,
  ExternalLink,
  Flame,
  GitBranch,
  Hammer,
  ListChecks,
  Map as MapIcon,
  Minus,
  Moon,
  Network,
  Paperclip,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Star,
  StickyNote,
  Sun,
  Trash2,
  TrendingUp,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { RoadmapLiveSync } from "@/components/RoadmapLiveSync";
import { AdminStudentsPanel } from "@/components/AdminStudentsPanel";
import { StudentProfileShowcase } from "@/components/StudentProfileShowcase";
import { RoadmapTree3D } from "@/components/RoadmapTree3D";
import type { AppRole } from "@/types/next-auth";
import {
  ROLE_META,
  TEACHING_STATUS_META,
  type TeachingMap,
  type TeachingStatus,
} from "@/lib/role-info";
import { computeRoadmapStats } from "@/lib/roadmap-stats";
import { useLocale } from "@/lib/i18n/context";
import { formatMessage } from "@/lib/i18n/messages";
import { localizePhase, localizeTopic } from "@/lib/i18n/roadmap-bn";
import {
  createInitialState,
  RoadmapPhase,
  RoadmapState,
  RoadmapTopic,
  TopicLevel,
  TopicProgress,
  TopicStatus,
} from "@/data/roadmap";

const STORAGE_KEY = "devpath_nextjs_roadmap_v1";

type ViewTab = "roadmap" | "tree" | "profile" | "journey" | "manage" | "admin";

interface CloudSnapshot {
  key: string;
  name: string;
  size: number;
  contentType: string;
  url: string;
}

interface CurrentUserInfo {
  id: string;
  name: string | null;
  email: string | null;
  role: AppRole;
  learningGoal?: string | null;
  createdAt?: string | null;
}

interface RoadmapAppProps {
  currentUser: CurrentUserInfo;
}

export default function RoadmapApp({ currentUser }: RoadmapAppProps) {
  const { locale, msg } = useLocale();
  const [state, setState] = useState<RoadmapState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [activeView, setActiveView] = useState<ViewTab>("roadmap");
  const [liveStatus, setLiveStatus] = useState<string>("connecting");
  const [showCapabilities, setShowCapabilities] = useState(false);
  const [globalPhases, setGlobalPhases] = useState<RoadmapPhase[]>(
    () => createInitialState().phases
  );
  const [teachingMap, setTeachingMap] = useState<TeachingMap>({});
  const [savingTeaching, setSavingTeaching] = useState(false);
  const [drawerTeacherNote, setDrawerTeacherNote] = useState("");
  const [snapshots, setSnapshots] = useState<CloudSnapshot[]>([]);
  const [snapshotsLoading, setSnapshotsLoading] = useState(false);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const lastServerSigRef = useRef<string>("");

  const roleMeta = ROLE_META[currentUser.role] ?? ROLE_META.STUDENT;
  const localizedRole = msg.roles[currentUser.role] ?? msg.roles.STUDENT;
  const storageKey = `${STORAGE_KEY}_${currentUser.id}`;
  const canTeach =
    currentUser.role === "TEACHER" || currentUser.role === "SUPER_ADMIN";
  const isSuperAdmin = currentUser.role === "SUPER_ADMIN";
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TopicStatus>("all");
  const [classFilter, setClassFilter] = useState<"all" | TeachingStatus>("all");
  const [levelFilter, setLevelFilter] = useState<"all" | TopicLevel>("all");
  const [phaseFilter, setPhaseFilter] = useState<string>("all");
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  // Journal form state
  const [logTopicId, setLogTopicId] = useState("html-web");
  const [logMinutes, setLogMinutes] = useState(45);
  const [logConfidence, setLogConfidence] = useState(4);
  const [logSummary, setLogSummary] = useState("");

  // Custom topic form state
  const [newPhaseId, setNewPhaseId] = useState("phase-6");
  const [newTitle, setNewTitle] = useState("");
  const [newLevel, setNewLevel] = useState<TopicLevel>("Intermediate");
  const [newHours, setNewHours] = useState(6);
  const [newSkills, setNewSkills] = useState("");
  const [newProject, setNewProject] = useState("");

  // Resource bookmark form state
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const res = await fetch("/api/roadmap");
        if (res.ok) {
          const json = await res.json();
          if (active && json?.data?.phases && json?.data?.progress) {
            const incoming = json.data as RoadmapState;
            lastServerSigRef.current = JSON.stringify(incoming);
            setState(incoming);
            setHydrated(true);
            return;
          }
        }
      } catch {
        // fallback to localStorage
      }
      try {
        const saved = localStorage.getItem(storageKey);
        if (active && saved) {
          const parsed = JSON.parse(saved) as RoadmapState;
          if (parsed?.phases && parsed?.progress) setState(parsed);
        }
      } catch {
        // ignore storage errors
      }
      if (active) setHydrated(true);
    }
    hydrate();
    fetch("/api/global-roadmap")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        if (Array.isArray(json.phases)) setGlobalPhases(json.phases);
        if (json.teaching && typeof json.teaching === "object") {
          setTeachingMap(json.teaching as TeachingMap);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    const sig = JSON.stringify(state);
    if (sig === lastServerSigRef.current) return;
    const timer = setTimeout(() => {
      lastServerSigRef.current = sig;
      fetch("/api/roadmap", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: state }),
      }).catch(() => { });
    }, 500);
    return () => clearTimeout(timer);
  }, [state, hydrated, storageKey]);

  const handleRemoteState = useCallback((remote: RoadmapState) => {
    const sig = JSON.stringify(remote);
    if (sig === lastServerSigRef.current) return;
    lastServerSigRef.current = sig;
    setState(remote);
  }, []);

  const handleRemoteGlobal = useCallback(
    (payload: { phases: RoadmapPhase[]; teaching: TeachingMap }) => {
      setGlobalPhases(payload.phases);
      setTeachingMap(payload.teaching);
    },
    []
  );

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  useEffect(() => {
    if (!activeTopicId) return;
    setDrawerTeacherNote(teachingMap[activeTopicId]?.teacherNote ?? "");
  }, [activeTopicId, teachingMap]);

  const saveTeachingProgress = async (
    topicId: string,
    status: TeachingStatus,
    teacherNote: string
  ) => {
    if (!canTeach) return;
    setSavingTeaching(true);
    const nextTeaching: TeachingMap = {
      ...teachingMap,
      [topicId]: {
        status,
        teacherNote: teacherNote.trim(),
        updatedBy: currentUser.name || currentUser.email || currentUser.role,
        updatedAt: new Date().toISOString(),
      },
    };
    setTeachingMap(nextTeaching);
    try {
      const res = await fetch("/api/global-roadmap", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phases: globalPhases, teaching: nextTeaching }),
      });
      if (!res.ok) {
        notify(msg.app.toasts.teachingSaveFailed);
        return;
      }
      notify(
        formatMessage(msg.app.toasts.teachingUpdated, {
          label: msg.teachingStatus[status],
        })
      );
    } catch {
      notify(msg.app.toasts.teachingSaveFailed);
    } finally {
      setSavingTeaching(false);
    }
  };

  const fetchSnapshots = useCallback(async () => {
    setSnapshotsLoading(true);
    try {
      const res = await fetch("/api/storage/backups");
      if (res.ok) {
        const json = await res.json();
        setSnapshots(Array.isArray(json?.snapshots) ? json.snapshots : []);
      }
    } catch {
      // ignore storage errors
    } finally {
      setSnapshotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeView === "manage") {
      fetchSnapshots();
    }
  }, [activeView, fetchSnapshots]);

  const saveCloudSnapshot = async () => {
    setSavingSnapshot(true);
    try {
      const res = await fetch("/api/storage/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: state }),
      });
      if (!res.ok) {
        notify(msg.app.toasts.snapshotFailed);
        return;
      }
      notify(msg.app.toasts.snapshotSaved);
      await fetchSnapshots();
    } catch {
      notify(msg.app.toasts.snapshotFailed);
    } finally {
      setSavingSnapshot(false);
    }
  };

  const restoreCloudSnapshot = async (key: string) => {
    try {
      const res = await fetch(`/api/storage/backups?key=${encodeURIComponent(key)}`);
      if (!res.ok) {
        notify(msg.app.toasts.snapshotLoadFailed);
        return;
      }
      const json = await res.json();
      if (json?.data?.phases && json?.data?.progress) {
        setState(json.data as RoadmapState);
        notify(msg.app.toasts.snapshotRestored);
      }
    } catch {
      notify(msg.app.toasts.snapshotLoadFailed);
    }
  };

  const deleteCloudSnapshot = async (key: string) => {
    try {
      const res = await fetch(`/api/storage/backups?key=${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSnapshots((prev) => prev.filter((s) => s.key !== key));
        notify(msg.app.toasts.snapshotDeleted);
      }
    } catch {
      notify(msg.app.toasts.deleteFailed);
    }
  };

  const getProgress = (id: string): TopicProgress =>
    state.progress[id] ?? {
      status: "not-started",
      checkedSkills: [],
      notes: "",
      minutesLogged: 0,
      resources: [],
    };

  const stats = useMemo(() => computeRoadmapStats(state), [state]);

  const teachingStats = useMemo(() => {
    let total = 0;
    let taught = 0;
    let teachingNow = 0;
    const activeTopics: RoadmapTopic[] = [];
    for (const phase of state.phases) {
      for (const t of phase.topics) {
        total += 1;
        const st = teachingMap[t.id]?.status ?? "UPCOMING";
        if (st === "TAUGHT") taught += 1;
        else if (st === "TEACHING_NOW") {
          teachingNow += 1;
          activeTopics.push(t);
        }
      }
    }
    const upcoming = Math.max(0, total - taught - teachingNow);
    const percent = total ? Math.round((taught / total) * 100) : 0;
    return { total, taught, teachingNow, upcoming, percent, activeTopics };
  }, [state.phases, teachingMap]);

  const studyMetrics = useMemo(() => {
    const dayKeys = new Set<string>();
    let weekMinutes = 0;
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    for (const entry of state.journal) {
      const ts = Date.parse(entry.date);
      if (!Number.isNaN(ts)) {
        dayKeys.add(new Date(ts).toISOString().slice(0, 10));
        if (ts >= weekAgo) weekMinutes += entry.minutes;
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
    return { streak, weekHours: weekMinutes / 60 };
  }, [state.journal]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    setTimerRunning(false);
    setTimerSeconds(0);
  }, [activeTopicId]);

  const uploadTopicAttachment = async (topicId: string, file: File) => {
    setUploadingAttachment(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("topicId", topicId);
      const res = await fetch("/api/storage/attachments", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json?.attachment) {
        notify(json?.error || msg.app.toasts.uploadFailed);
        return;
      }
      setState((prev) => {
        const cur = prev.progress[topicId] ?? {
          status: "in-progress",
          checkedSkills: [],
          notes: "",
          minutesLogged: 0,
          resources: [],
        };
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [topicId]: {
              ...cur,
              attachments: [...(cur.attachments ?? []), json.attachment],
            },
          },
        };
      });
      notify(msg.app.toasts.uploadSuccess);
    } catch {
      notify(msg.app.toasts.uploadFailed);
    } finally {
      setUploadingAttachment(false);
    }
  };

  const openTopicAttachment = async (key: string) => {
    try {
      const res = await fetch(`/api/storage/attachments?key=${encodeURIComponent(key)}`);
      const json = await res.json();
      if (res.ok && json?.url) {
        window.open(json.url, "_blank", "noopener,noreferrer");
      } else {
        notify(msg.app.toasts.openFileFailed);
      }
    } catch {
      notify(msg.app.toasts.openFileFailed);
    }
  };

  const deleteTopicAttachment = async (topicId: string, key: string) => {
    try {
      const res = await fetch(`/api/storage/attachments?key=${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify(msg.app.toasts.deleteFileFailed);
        return;
      }
      setState((prev) => {
        const cur = prev.progress[topicId];
        if (!cur) return prev;
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [topicId]: {
              ...cur,
              attachments: (cur.attachments ?? []).filter((a) => a.key !== key),
            },
          },
        };
      });
      notify(msg.app.toasts.removedAttachment);
    } catch {
      notify(msg.app.toasts.deleteFileFailed);
    }
  };

  const activeRecord = useMemo(() => {
    if (!activeTopicId) return null;
    for (const phase of state.phases) {
      const topic = phase.topics.find((t) => t.id === activeTopicId);
      if (topic) return { phase, topic };
    }
    return null;
  }, [activeTopicId, state.phases]);

  const setTopicStatus = (topic: RoadmapTopic, status: TopicStatus) => {
    setState((prev) => {
      const current = prev.progress[topic.id] ?? {
        status: "not-started",
        checkedSkills: [],
        notes: "",
        minutesLogged: 0,
        resources: [],
      };
      const checkedSkills =
        status === "completed"
          ? topic.skills.map((_, idx) => idx)
          : status === "not-started"
            ? []
            : current.checkedSkills;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [topic.id]: { ...current, status, checkedSkills },
        },
      };
    });
  };

  const cycleTopicStatus = (topic: RoadmapTopic) => {
    const order: TopicStatus[] = ["not-started", "in-progress", "completed"];
    const cur = getProgress(topic.id).status;
    const next = order[(order.indexOf(cur) + 1) % order.length];
    setTopicStatus(topic, next);
    if (next === "completed") {
      notify(
        formatMessage(msg.app.toasts.completedTopic, {
          title: localizeTopic(topic, locale).title,
        })
      );
    }
  };

  const toggleSkill = (topic: RoadmapTopic, idx: number) => {
    setState((prev) => {
      const cur = prev.progress[topic.id] ?? {
        status: "not-started",
        checkedSkills: [],
        notes: "",
        minutesLogged: 0,
        resources: [],
      };
      const exists = cur.checkedSkills.includes(idx);
      const checkedSkills = exists
        ? cur.checkedSkills.filter((i) => i !== idx)
        : [...cur.checkedSkills, idx];
      const status: TopicStatus =
        checkedSkills.length === topic.skills.length
          ? "completed"
          : checkedSkills.length > 0
            ? "in-progress"
            : "not-started";
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [topic.id]: { ...cur, checkedSkills, status },
        },
      };
    });
  };

  const quickLog = (topic: RoadmapTopic, minutes: number) => {
    setState((prev) => {
      const cur = prev.progress[topic.id] ?? {
        status: "not-started",
        checkedSkills: [],
        notes: "",
        minutesLogged: 0,
        resources: [],
      };
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [topic.id]: {
            ...cur,
            status: cur.status === "not-started" ? "in-progress" : cur.status,
            minutesLogged: cur.minutesLogged + minutes,
          },
        },
        journal: [
          {
            id: `log-${Date.now()}`,
            topicId: topic.id,
            topicTitle: topic.title,
            minutes,
            confidence: 4,
            summary: `Focused study session on ${topic.title}.`,
            date: new Date().toISOString(),
          },
          ...prev.journal,
        ],
      };
    });
    notify(formatMessage(msg.app.toasts.quickLogged, { mins: minutes }));
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logSummary.trim()) return;
    let foundTopic: RoadmapTopic | undefined;
    for (const p of state.phases) {
      foundTopic = p.topics.find((t) => t.id === logTopicId);
      if (foundTopic) break;
    }
    setState((prev) => {
      const cur = prev.progress[logTopicId] ?? {
        status: "not-started",
        checkedSkills: [],
        notes: "",
        minutesLogged: 0,
        resources: [],
      };
      return {
        ...prev,
        progress: {
          ...prev.progress,
          [logTopicId]: {
            ...cur,
            status: cur.status === "not-started" ? "in-progress" : cur.status,
            minutesLogged: cur.minutesLogged + logMinutes,
          },
        },
        journal: [
          {
            id: `log-${Date.now()}`,
            topicId: logTopicId,
            topicTitle: foundTopic?.title ?? "Study Session",
            minutes: logMinutes,
            confidence: logConfidence,
            summary: logSummary.trim(),
            date: new Date().toISOString(),
          },
          ...prev.journal,
        ],
      };
    });
    setLogSummary("");
    notify(msg.app.toasts.sessionLogged);
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const id = `custom-${Date.now()}`;
    const skills = newSkills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const topic: RoadmapTopic = {
      id,
      title: newTitle.trim(),
      level: newLevel,
      hours: Math.max(1, newHours),
      summary: "Custom learning topic added to your roadmap.",
      project: newProject.trim() || `Build a mini-project using ${newTitle.trim()}.`,
      skills: skills.length ? skills : ["Core concepts", "Practice", "Mini-project"],
    };
    setState((prev) => ({
      ...prev,
      phases: prev.phases.map((p) =>
        p.id === newPhaseId ? { ...p, topics: [...p.topics, topic] } : p
      ),
      progress: {
        ...prev.progress,
        [id]: {
          status: "not-started",
          checkedSkills: [],
          notes: "",
          minutesLogged: 0,
          resources: [],
        },
      },
    }));
    setNewTitle("");
    setNewSkills("");
    setNewProject("");
    setShowAddModal(false);
    notify(formatMessage(msg.app.toasts.addedTopic, { title: topic.title }));
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devpath-roadmap-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(msg.app.toasts.exportedBackup);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RoadmapState;
        if (parsed?.phases && parsed?.progress) {
          setState(parsed);
          notify(msg.app.toasts.importedBackup);
        }
      } catch {
        notify(msg.app.toasts.invalidJson);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <RoadmapLiveSync
        onRemoteState={handleRemoteState}
        onRemoteGlobal={handleRemoteGlobal}
        onStatusChange={setLiveStatus}
      />
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs">
              <MapIcon className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <h1 className="text-base font-extrabold tracking-tight whitespace-nowrap">
                {msg.brand.shortName}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden xl:block whitespace-nowrap">
                {msg.brand.tagline}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl shrink-0">
            {(
              [
                ["roadmap", msg.app.tabs.roadmap, GitBranch],
                ["tree", msg.app.tabs.tree, Network],
                ["profile", msg.app.tabs.profile, User],
                ["journey", msg.app.tabs.journey, TrendingUp],
                ["manage", msg.app.tabs.manage, SlidersHorizontal],
                ...(isSuperAdmin
                  ? ([["admin", msg.app.tabs.admin, Users]] as const)
                  : []),
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveView(key)}
                className={`px-3 py-1.5 rounded-lg text-xs lg:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${activeView === key
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <span
              title={msg.app.liveTooltip}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${liveStatus === "live"
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                }`}
            >
              <Radio className="w-3 h-3 shrink-0" />
              {msg.app.liveStatuses[liveStatus] ?? liveStatus}
            </span>
            <button
              type="button"
              onClick={() => setShowCapabilities((v) => !v)}
              title={msg.app.roleButtonTooltip}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${showCapabilities
                  ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                  : "border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="hidden lg:inline">{localizedRole.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showCapabilities ? "rotate-180" : ""
                  }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{msg.app.addTopic}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setState((p) => ({
                  ...p,
                  theme: p.theme === "dark" ? "light" : "dark",
                }))
              }
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label={msg.app.toggleTheme}
            >
              {state.theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ["roadmap", msg.app.tabs.roadmap, GitBranch],
              ["tree", msg.app.tabs.tree, Network],
              ["profile", msg.app.tabs.profile, User],
              ["journey", msg.app.tabs.journey, TrendingUp],
              ["manage", msg.app.tabs.manage, SlidersHorizontal],
              ...(isSuperAdmin
                ? ([["admin", msg.app.tabs.admin, Users]] as const)
                : []),
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveView(key)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${activeView === key
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* On-Demand Role & Capabilities Drawer (hidden by default to save space) */}
        {showCapabilities && (
          <section className={`rounded-2xl p-4 border ${roleMeta.bannerClass}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" />
                    {msg.app.yourRole} {localizedRole.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({currentUser.email})
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {localizedRole.summary}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isSuperAdmin && activeView !== "admin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView("admin");
                      setShowCapabilities(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                  >
                    <Users className="w-3.5 h-3.5" /> {msg.app.inspectStudentsBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowCapabilities(false)}
                  className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 hover:bg-white text-slate-600"
                  aria-label={msg.app.hidePermissionsLabel}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <ul className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-700 dark:text-slate-300">
              {localizedRole.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Class Teaching Progress Strip (visible to Students, Teachers, Super Admin) */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {msg.app.classStripTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong className="text-emerald-600">
                  {formatMessage(msg.app.taughtCount, { n: teachingStats.taught })}
                </strong>{" "}
                ·{" "}
                <strong className="text-sky-600">
                  {formatMessage(msg.app.teachingNowCount, {
                    n: teachingStats.teachingNow,
                  })}
                </strong>{" "}
                ·{" "}
                <span>
                  {formatMessage(msg.app.upcomingCount, {
                    n: teachingStats.upcoming,
                  })}
                </span>
                {canTeach ? msg.app.canTeachHint : msg.app.studentHint}
              </p>
            </div>
            <div className="w-full sm:w-56 shrink-0">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold">{msg.app.classCovered}</span>
                <span className="font-bold text-emerald-600">
                  {teachingStats.percent}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${teachingStats.percent}%` }}
                />
              </div>
            </div>
          </div>

          {teachingStats.activeTopics.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase text-sky-600">
                {msg.app.inClassNow}
              </span>
              {teachingStats.activeTopics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveView("roadmap");
                    setActiveTopicId(t.id);
                  }}
                  className="px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-xs font-semibold hover:bg-sky-100"
                >
                  {localizeTopic(t, locale).title} →
                </button>
              ))}
            </div>
          )}
        </section>

        {/* KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{msg.app.kpiOverall}</span>
              <Award className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold">{stats.percent}%</span>
              <span className="text-xs text-slate-500">
                {formatMessage(msg.app.kpiTopicsOf, {
                  done: stats.completed,
                  total: stats.totalTopics,
                })}
              </span>
            </div>
            <div className="mt-2.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{msg.app.kpiSkills}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold">{stats.doneSkills}</span>
              <span className="text-xs text-slate-500">
                {formatMessage(msg.app.kpiOfTotal, { total: stats.totalSkills })}
              </span>
            </div>
            <p className="mt-2 text-xs text-amber-600">
              {formatMessage(msg.app.kpiInProgress, { n: stats.inProgress })}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{msg.app.kpiStudyStreak}</span>
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-extrabold">
                {stats.loggedHours.toFixed(1)}
                {msg.common.hoursShort}
              </span>
              <span className="text-xs text-slate-500">
                / {stats.plannedHours}
                {msg.common.hoursShort}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {formatMessage(msg.app.kpiStreakSummary, {
                streak: studyMetrics.streak,
                hours: studyMetrics.weekHours.toFixed(1),
                logs: state.journal.length,
              })}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{msg.app.kpiFocus}</span>
              <Compass className="w-4 h-4 text-violet-600" />
            </div>
            <p className="mt-2 text-sm font-bold truncate">
              {stats.nextFocus
                ? formatMessage(msg.app.phaseBadgePrefix, {
                    step: stats.nextFocus.phase.step,
                    badge: localizePhase(stats.nextFocus.phase, locale).badge,
                  })
                : msg.app.kpiAllDone}
            </p>
            {stats.nextFocus && (
              <button
                type="button"
                onClick={() => setActiveTopicId(stats.nextFocus!.topic.id)}
                className="mt-1 text-xs font-semibold text-indigo-600 hover:underline truncate block"
              >
                {formatMessage(msg.app.kpiNextTopic, {
                  title: localizeTopic(stats.nextFocus.topic, locale).title,
                })}
              </button>
            )}
          </div>
        </section>

        {/* Roadmap View */}
        {activeView === "roadmap" && (
          <section className="space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={msg.app.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as "all" | TopicStatus)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="all">{msg.app.myStatusAll}</option>
                  <option value="not-started">{msg.topicStatus["not-started"]}</option>
                  <option value="in-progress">{msg.topicStatus["in-progress"]}</option>
                  <option value="completed">{msg.topicStatus.completed}</option>
                </select>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value as "all" | TeachingStatus)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="all">{msg.app.classStatusAll}</option>
                  <option value="TEACHING_NOW">{msg.teachingStatus.TEACHING_NOW}</option>
                  <option value="TAUGHT">{msg.teachingStatus.TAUGHT}</option>
                  <option value="UPCOMING">{msg.teachingStatus.UPCOMING}</option>
                </select>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value as "all" | TopicLevel)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="all">{msg.app.allLevels}</option>
                  <option value="Beginner">{msg.topicLevel.Beginner}</option>
                  <option value="Intermediate">{msg.topicLevel.Intermediate}</option>
                  <option value="Advanced">{msg.topicLevel.Advanced}</option>
                </select>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setPhaseFilter("all")}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${phaseFilter === "all"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                >
                  {msg.app.allPhases}
                </button>
                {state.phases.map((rawPhase) => {
                  const p = localizePhase(rawPhase, locale);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPhaseFilter(p.id)}
                      className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${phaseFilter === p.id
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                    >
                      {p.step}. {p.badge}
                    </button>
                  );
                })}
              </div>
            </div>

            {state.phases.map((rawPhase) => {
              if (phaseFilter !== "all" && rawPhase.id !== phaseFilter) return null;
              const phase = localizePhase(rawPhase, locale);
              const q = searchQuery.trim().toLowerCase();
              const topics = rawPhase.topics.filter((rawTopic) => {
                const t = localizeTopic(rawTopic, locale);
                const prog = getProgress(t.id);
                const teachSt: TeachingStatus = teachingMap[t.id]?.status ?? "UPCOMING";
                if (statusFilter !== "all" && prog.status !== statusFilter) return false;
                if (classFilter !== "all" && teachSt !== classFilter) return false;
                if (levelFilter !== "all" && t.level !== levelFilter) return false;
                if (
                  q &&
                  !`${rawPhase.title} ${phase.title} ${rawTopic.title} ${t.title} ${rawTopic.summary} ${t.summary} ${rawTopic.skills.join(" ")} ${t.skills.join(" ")}`
                    .toLowerCase()
                    .includes(q)
                ) {
                  return false;
                }
                return true;
              });
              if (!topics.length) return null;
              const done = phase.topics.filter(
                (t) => getProgress(t.id).status === "completed"
              ).length;
              const pct = Math.round((done / phase.topics.length) * 100);
              const collapsed = state.collapsedPhases.includes(phase.id);

              return (
                <article
                  key={phase.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className="w-10 h-10 rounded-xl text-white font-extrabold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: phase.color }}
                      >
                        {phase.step}
                      </div>
                      <div>
                        <h2 className="text-base font-bold">{phase.title}</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {phase.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-32">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold">{pct}%</span>
                          <span className="text-slate-500">
                            {done}/{phase.topics.length}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: phase.color }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            collapsedPhases: prev.collapsedPhases.includes(phase.id)
                              ? prev.collapsedPhases.filter((id) => id !== phase.id)
                              : [...prev.collapsedPhases, phase.id],
                          }))
                        }
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-700"
                      >
                        {collapsed ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronUp className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {!collapsed && (
                    <div className="px-4 sm:px-5 pb-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {topics.map((rawTopic) => {
                        const topic = localizeTopic(rawTopic, locale);
                        const prog = getProgress(topic.id);
                        const isDone = prog.status === "completed";
                        const isInProg = prog.status === "in-progress";
                        const teach = teachingMap[topic.id];
                        const teachStatus: TeachingStatus = teach?.status ?? "UPCOMING";
                        const teachMeta = TEACHING_STATUS_META[teachStatus];
                        return (
                          <div
                            key={topic.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 flex items-start gap-3"
                          >
                            <button
                              type="button"
                              onClick={() => cycleTopicStatus(rawTopic)}
                              title={msg.app.topicToggleTitle}
                              className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${isDone
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : isInProg
                                    ? "bg-amber-500 border-amber-500 text-white"
                                    : "border-slate-300 dark:border-slate-600"
                                }`}
                            >
                              {isDone && <Check className="w-3.5 h-3.5" />}
                              {isInProg && <Minus className="w-3.5 h-3.5" />}
                            </button>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveTopicId(topic.id)}
                                  className={`text-left text-sm font-semibold hover:text-indigo-600 ${isDone ? "line-through text-slate-500" : ""
                                    }`}
                                >
                                  {topic.title}
                                </button>
                                <span
                                  className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${teachMeta.badgeClass}`}
                                  title={msg.app.drawerClassTitle}
                                >
                                  {msg.app.classBadgePrefix} {msg.teachingStatus[teachStatus]}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                                {topic.summary}
                              </p>
                              {teach?.teacherNote && (
                                <p className="mt-1 text-[11px] text-sky-700 dark:text-sky-300 line-clamp-1">
                                  {msg.app.teacherNotePrefix} {teach.teacherNote}
                                </p>
                              )}
                              {teachStatus !== "UPCOMING" && prog.status === "not-started" && (
                                <p className="mt-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                  {msg.app.catchUpNotice}
                                </p>
                              )}
                              <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1">
                                  <ListChecks className="w-3.5 h-3.5" />
                                  {prog.checkedSkills.length}/{topic.skills.length} · ~
                                  {topic.hours}
                                  {msg.common.hoursShort}
                                  {prog.notes.trim() && (
                                    <StickyNote className="w-3.5 h-3.5 text-indigo-500 ml-1" />
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveTopicId(topic.id)}
                                  className="font-semibold text-indigo-600 inline-flex items-center gap-0.5"
                                >
                                  {msg.common.open} <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* 3D Interactive Technology Tree View */}
        {activeView === "tree" && (
          <RoadmapTree3D
            phases={state.phases}
            progress={state.progress}
            teachingMap={teachingMap}
            theme={state.theme}
            onSelectTopic={(topicId) => setActiveTopicId(topicId)}
            nextFocusTopicId={stats.nextFocus?.topic.id ?? null}
          />
        )}

        {/* Journey View */}
        {activeView === "journey" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 h-fit">
              <h2 className="text-base font-bold flex items-center gap-2">
                <BookOpenCheck className="w-4 h-4 text-indigo-600" /> {msg.app.journalLogTitle}
              </h2>
              <form onSubmit={handleLogSubmit} className="mt-4 space-y-3">
                <select
                  value={logTopicId}
                  onChange={(e) => setLogTopicId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {state.phases.map((rawPhase) => {
                    const p = localizePhase(rawPhase, locale);
                    return (
                      <optgroup
                        key={p.id}
                        label={formatMessage(msg.app.phaseBadgePrefix, {
                          step: p.step,
                          badge: p.title,
                        })}
                      >
                        {rawPhase.topics.map((rawTopic) => {
                          const t = localizeTopic(rawTopic, locale);
                          return (
                            <option key={t.id} value={t.id}>
                              {t.title}
                            </option>
                          );
                        })}
                      </optgroup>
                    );
                  })}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={logMinutes}
                    onChange={(e) => setLogMinutes(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                  <select
                    value={logConfidence}
                    onChange={(e) => setLogConfidence(Number(e.target.value))}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {formatMessage(msg.app.confidenceOpt, { n })}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  value={logSummary}
                  onChange={(e) => setLogSummary(e.target.value)}
                  placeholder={msg.app.journalSummaryPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  {msg.app.saveSessionBtn}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="text-base font-bold">
                {formatMessage(msg.app.journalListTitle, { n: state.journal.length })}
              </h2>
              {state.journal.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  {msg.app.journalEmpty}
                </p>
              ) : (
                state.journal.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{entry.topicTitle}</p>
                      <p className="text-xs text-slate-500 mt-1">{entry.summary}</p>
                      <p className="text-[11px] text-slate-400 mt-1 inline-flex items-center gap-2">
                        <span>
                          {formatMessage(msg.app.minutesLabel, { n: entry.minutes })}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Star className="w-3 h-3 text-amber-500" /> {entry.confidence}/5
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          journal: prev.journal.filter((j) => j.id !== entry.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Manage View */}
        {activeView === "manage" && (
          <section className="space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="text-base font-bold">{msg.app.backupResetTitle}</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={exportJson}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                >
                  <Download className="w-4 h-4" /> {msg.app.exportJson}
                </button>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer">
                  <Upload className="w-4 h-4" /> {msg.app.importJson}
                  <input
                    type="file"
                    accept="application/json"
                    onChange={importJson}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setState(createInitialState());
                    notify(msg.app.toasts.progressReset);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-300 text-rose-600 text-sm font-semibold"
                >
                  <RotateCcw className="w-4 h-4" /> {msg.app.resetAll}
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-indigo-600" /> {msg.app.cloudSnapshotsTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {msg.app.cloudSnapshotsDesc}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={fetchSnapshots}
                    disabled={snapshotsLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${snapshotsLoading ? "animate-spin" : ""}`} />
                    {msg.common.refresh}
                  </button>
                  <button
                    type="button"
                    onClick={saveCloudSnapshot}
                    disabled={savingSnapshot}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    {savingSnapshot ? msg.app.savingSnapshot : msg.app.saveCloudSnapshot}
                  </button>
                </div>
              </div>

              {snapshots.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {snapshotsLoading ? msg.app.loadingSnapshots : msg.app.noSnapshots}
                </p>
              ) : (
                <div className="space-y-2">
                  {snapshots.map((snap) => (
                    <div
                      key={snap.key}
                      className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{snap.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {(snap.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => restoreCloudSnapshot(snap.key)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                        >
                          {msg.common.restore}
                        </button>
                        <a
                          href={snap.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                        >
                          {msg.common.download}
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteCloudSnapshot(snap.key)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                          aria-label={msg.common.delete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
        {/* Profile & Projects View */}
        {activeView === "profile" && (
          <StudentProfileShowcase
            user={currentUser}
            state={state}
            onOpenTopic={(topicId) => setActiveTopicId(topicId)}
          />
        )}

        {/* Admin & Students View (SUPER_ADMIN only) */}
        {activeView === "admin" && isSuperAdmin && (
          <AdminStudentsPanel currentUserId={currentUser.id} onNotify={notify} />
        )}
      </main>

      {/* Topic Drawer */}
      {activeRecord && (() => {
        const drawerPhase = localizePhase(activeRecord.phase, locale);
        const drawerTopic = localizeTopic(activeRecord.topic, locale);
        const entry = teachingMap[drawerTopic.id];
        const currentStatus: TeachingStatus = entry?.status ?? "UPCOMING";
        const meta = TEACHING_STATUS_META[currentStatus];

        return (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="absolute inset-0 bg-slate-950/50"
              onClick={() => setActiveTopicId(null)}
            />
            <div className="relative w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col">
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-indigo-600">
                    {formatMessage(msg.app.phaseBadgePrefix, {
                      step: drawerPhase.step,
                      badge: drawerPhase.title,
                    })}
                  </p>
                  <h2 className="text-lg font-bold">{drawerTopic.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTopicId(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto space-y-5 flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {drawerTopic.summary}
                </p>

                {/* Teacher Class Teaching Status */}
                <div className="rounded-xl border border-sky-200 dark:border-sky-800/70 bg-sky-50/60 dark:bg-sky-950/25 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-sky-800 dark:text-sky-300">
                      {msg.app.drawerClassTitle}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${meta.badgeClass}`}
                    >
                      {msg.teachingStatus[currentStatus]}
                    </span>
                  </div>

                  {canTeach ? (
                    <>
                      <div className="flex gap-2">
                        {(["UPCOMING", "TEACHING_NOW", "TAUGHT"] as TeachingStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={savingTeaching}
                              onClick={() =>
                                saveTeachingProgress(
                                  drawerTopic.id,
                                  st,
                                  drawerTeacherNote
                                )
                              }
                              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${currentStatus === st
                                  ? "bg-sky-600 text-white border-sky-600"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                                }`}
                            >
                              {msg.teachingStatus[st]}
                            </button>
                          )
                        )}
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={drawerTeacherNote}
                          onChange={(e) => setDrawerTeacherNote(e.target.value)}
                          placeholder={msg.app.drawerTeacherPlaceholder}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                        <button
                          type="button"
                          disabled={savingTeaching}
                          onClick={() =>
                            saveTeachingProgress(
                              drawerTopic.id,
                              currentStatus,
                              drawerTeacherNote
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-xs font-semibold"
                        >
                          {msg.app.saveNote}
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      {entry?.teacherNote ? (
                        <p>
                          <strong>{msg.app.teacherNotePrefix}</strong> {entry.teacherNote}
                        </p>
                      ) : (
                        <p className="text-slate-500">{msg.app.noTeacherNote}</p>
                      )}
                    </div>
                  )}

                  {entry?.updatedBy && (
                    <p className="text-[11px] text-slate-500">
                      {formatMessage(msg.app.updatedBy, { by: entry.updatedBy })}
                      {entry.updatedAt
                        ? ` · ${new Date(entry.updatedAt).toLocaleString(
                            locale === "bn" ? "bn-BD" : undefined
                          )}`
                        : ""}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {msg.app.personalTrackingTitle}
                  </p>
                </div>

                <div className="flex gap-2">
                  {(["not-started", "in-progress", "completed"] as TopicStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTopicStatus(activeRecord.topic, st)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${getProgress(drawerTopic.id).status === st
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "border-slate-200 dark:border-slate-700"
                          }`}
                      >
                        {msg.topicStatus[st]}
                      </button>
                    )
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {msg.app.subSkillsTitle}
                  </p>
                  {drawerTopic.skills.map((skill, idx) => {
                    const checked = getProgress(
                      drawerTopic.id
                    ).checkedSkills.includes(idx);
                    return (
                      <label
                        key={`${idx}-${skill}`}
                        className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSkill(activeRecord.topic, idx)}
                        />
                        <span className={`text-sm ${checked ? "line-through text-slate-400" : ""}`}>
                          {skill}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 p-3.5 text-xs space-y-2.5">
                  <div className="font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                    <Hammer className="w-3.5 h-3.5" /> {msg.app.miniProjectTitle}
                  </div>
                  <p>{drawerTopic.project}</p>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={getProgress(drawerTopic.id).projectUrl ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setState((prev) => ({
                          ...prev,
                          progress: {
                            ...prev.progress,
                            [drawerTopic.id]: {
                              ...getProgress(drawerTopic.id),
                              projectUrl: val,
                            },
                          },
                        }));
                      }}
                      placeholder={msg.app.projectUrlPlaceholder}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs"
                    />
                    {getProgress(drawerTopic.id).projectUrl?.trim() && (
                      <a
                        href={getProgress(drawerTopic.id).projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                      >
                        {msg.common.open} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer">
                      <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                      {uploadingAttachment ? msg.app.uploading : msg.app.attachFileBtn}
                      <input
                        type="file"
                        disabled={uploadingAttachment}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadTopicAttachment(drawerTopic.id, file);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-slate-500">
                      {msg.app.storageHint}
                    </span>
                  </div>

                  {(getProgress(drawerTopic.id).attachments ?? []).length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {(getProgress(drawerTopic.id).attachments ?? []).map((att) => (
                        <div
                          key={att.key}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900"
                        >
                          <button
                            type="button"
                            onClick={() => openTopicAttachment(att.key)}
                            className="text-left text-xs font-semibold text-indigo-600 hover:underline truncate"
                          >
                            📎 {att.name} ({(att.size / 1024).toFixed(1)} KB)
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTopicAttachment(drawerTopic.id, att.key)}
                            className="text-slate-400 hover:text-rose-500"
                            aria-label={msg.common.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Focus Study Timer + Quick Log */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-sky-600" /> {msg.app.focusTimerTitle}
                    </span>
                    <span className="font-mono text-sm font-bold">
                      {String(Math.floor(timerSeconds / 60)).padStart(2, "0")}:
                      {String(timerSeconds % 60).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" /> {msg.app.pause}
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" /> {msg.app.startFocus}
                        </>
                      )}
                    </button>
                    {timerSeconds > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const mins = Math.max(1, Math.round(timerSeconds / 60));
                          quickLog(activeRecord.topic, mins);
                          setTimerRunning(false);
                          setTimerSeconds(0);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        <Square className="w-3 h-3" />{" "}
                        {formatMessage(msg.app.logAndReset, {
                          mins: Math.max(1, Math.round(timerSeconds / 60)),
                        })}
                      </button>
                    )}
                    {[15, 30, 60].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => quickLog(activeRecord.topic, m)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                      >
                        +{m}
                        {msg.common.minutesShort}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {msg.app.notesTitle}
                  </p>
                  <textarea
                    rows={4}
                    value={getProgress(drawerTopic.id).notes}
                    onChange={(e) => {
                      const val = e.target.value;
                      setState((prev) => ({
                        ...prev,
                        progress: {
                          ...prev.progress,
                          [drawerTopic.id]: {
                            ...getProgress(drawerTopic.id),
                            notes: val,
                          },
                        },
                      }));
                    }}
                    placeholder={msg.app.notesPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {msg.app.bookmarksTitle}
                  </p>
                  {getProgress(drawerTopic.id).resources.length > 0 && (
                    <div className="space-y-1.5">
                      {getProgress(drawerTopic.id).resources.map((resItem, idx) => (
                        <div
                          key={`${resItem.url}-${idx}`}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                        >
                          <a
                            href={resItem.url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-indigo-600 hover:underline inline-flex items-center gap-1 truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            {resItem.title}
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                progress: {
                                  ...prev.progress,
                                  [drawerTopic.id]: {
                                    ...getProgress(drawerTopic.id),
                                    resources: getProgress(drawerTopic.id).resources.filter(
                                      (_, i) => i !== idx
                                    ),
                                  },
                                },
                              }))
                            }
                            className="text-slate-400 hover:text-rose-500"
                            aria-label={msg.common.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!resTitle.trim() || !resUrl.trim()) return;
                      setState((prev) => ({
                        ...prev,
                        progress: {
                          ...prev.progress,
                          [drawerTopic.id]: {
                            ...getProgress(drawerTopic.id),
                            resources: [
                              ...getProgress(drawerTopic.id).resources,
                              { title: resTitle.trim(), url: resUrl.trim() },
                            ],
                          },
                        },
                      }));
                      setResTitle("");
                      setResUrl("");
                      notify(msg.app.toasts.bookmarkAdded);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                      placeholder={msg.app.resourceTitlePlaceholder}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-transparent"
                    />
                    <input
                      type="url"
                      value={resUrl}
                      onChange={(e) => setResUrl(e.target.value)}
                      placeholder={msg.app.resourceUrlPlaceholder}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-transparent"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
                    >
                      {msg.common.add}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add Topic Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/50"
            onClick={() => setShowAddModal(false)}
          />
          <form
            onSubmit={handleAddTopic}
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <h2 className="text-base font-bold">{msg.app.addModalTitle}</h2>
            <select
              value={newPhaseId}
              onChange={(e) => setNewPhaseId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {state.phases.map((rawPhase) => {
                const p = localizePhase(rawPhase, locale);
                return (
                  <option key={p.id} value={p.id}>
                    {formatMessage(msg.app.phaseBadgePrefix, {
                      step: p.step,
                      badge: p.title,
                    })}
                  </option>
                );
              })}
            </select>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={msg.app.addModalTopicPlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as TopicLevel)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="Beginner">{msg.topicLevel.Beginner}</option>
                <option value="Intermediate">{msg.topicLevel.Intermediate}</option>
                <option value="Advanced">{msg.topicLevel.Advanced}</option>
              </select>
              <input
                type="number"
                min={1}
                value={newHours}
                onChange={(e) => setNewHours(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <input
              value={newSkills}
              onChange={(e) => setNewSkills(e.target.value)}
              placeholder={msg.app.addModalSkillsPlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              value={newProject}
              onChange={(e) => setNewProject(e.target.value)}
              placeholder={msg.app.addModalProjectPlaceholder}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
              >
                {msg.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
              >
                {msg.common.add}
              </button>
            </div>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
