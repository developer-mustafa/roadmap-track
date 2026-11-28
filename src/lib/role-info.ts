import type { AppRole } from "@/types/next-auth";

export type TeachingStatus = "UPCOMING" | "TEACHING_NOW" | "TAUGHT";

export interface TeachingEntry {
  status: TeachingStatus;
  teacherNote: string;
  updatedBy: string;
  updatedAt: string;
}

export type TeachingMap = Record<string, TeachingEntry>;

export interface RoleMeta {
  role: AppRole;
  label: string;
  badgeClass: string;
  bannerClass: string;
  summary: string;
  capabilities: string[];
}

export const ROLE_META: Record<AppRole, RoleMeta> = {
  SUPER_ADMIN: {
    role: "SUPER_ADMIN",
    label: "Super Admin",
    badgeClass:
      "bg-amber-500/20 text-amber-200 border border-amber-400/40",
    bannerClass:
      "border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30",
    summary:
      "Full platform access: manage users & roles, inspect every student's roadmap progress, update class teaching progress, and track your own roadmap.",
    capabilities: [
      "View all students & click any student to inspect their personal roadmap progress, notes, and journal",
      "Promote/demote user roles (Student, Teacher, Super Admin) and activate or suspend accounts",
      "Mark global class teaching progress (Upcoming, Teaching Now, Taught) and publish teacher notes",
      "Track your own personal roadmap progress and Neon Object Storage cloud snapshots",
    ],
  },
  TEACHER: {
    role: "TEACHER",
    label: "Teacher",
    badgeClass:
      "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40",
    bannerClass:
      "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30",
    summary:
      "Instructor access: publish live class teaching progress & notes that all students can see, plus track your own roadmap.",
    capabilities: [
      "Mark topics as Upcoming, Teaching Now, or Taught for the whole class",
      "Write class teaching notes visible to every student in real time",
      "Track your own personal roadmap progress and cloud snapshots",
    ],
  },
  STUDENT: {
    role: "STUDENT",
    label: "Student",
    badgeClass:
      "bg-indigo-500/20 text-indigo-200 border border-indigo-400/40",
    bannerClass:
      "border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/30",
    summary:
      "Learner access: follow the teacher's live class progress and track your own private roadmap, sub-skills, notes, and study journal.",
    capabilities: [
      "See live Teacher class progress (Upcoming, Teaching Now, Taught) and teacher notes",
      "Track your own personal topic status, sub-skills, study hours, notes, and journal",
      "Save and restore personal roadmap snapshots in Neon Object Storage",
    ],
  },
};

export const TEACHING_STATUS_META: Record<
  TeachingStatus,
  { label: string; badgeClass: string }
> = {
  UPCOMING: {
    label: "Upcoming",
    badgeClass:
      "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
  },
  TEACHING_NOW: {
    label: "Teaching Now",
    badgeClass:
      "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800",
  },
  TAUGHT: {
    label: "Taught",
    badgeClass:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
};
