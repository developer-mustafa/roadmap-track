import type { RoadmapPhase, RoadmapState, RoadmapTopic } from "@/data/roadmap";

export interface ComputedRoadmapStats {
  totalTopics: number;
  completed: number;
  inProgress: number;
  percent: number;
  totalSkills: number;
  doneSkills: number;
  plannedHours: number;
  loggedHours: number;
  nextFocus: { phase: RoadmapPhase; topic: RoadmapTopic } | null;
}

export function computeRoadmapStats(state: RoadmapState): ComputedRoadmapStats {
  let totalTopics = 0;
  let completed = 0;
  let inProgress = 0;
  let totalSkills = 0;
  let doneSkills = 0;
  let plannedHours = 0;
  let loggedMinutes = 0;
  let nextFocus: { phase: RoadmapPhase; topic: RoadmapTopic } | null = null;

  for (const phase of state.phases) {
    for (const topic of phase.topics) {
      totalTopics += 1;
      plannedHours += topic.hours;
      totalSkills += topic.skills.length;
      const prog = state.progress[topic.id];
      if (prog?.status === "completed") completed += 1;
      if (prog?.status === "in-progress") inProgress += 1;
      doneSkills += prog?.checkedSkills?.length ?? 0;
      loggedMinutes += prog?.minutesLogged ?? 0;
      if (!nextFocus && prog?.status !== "completed") {
        nextFocus = { phase, topic };
      }
    }
  }

  const percent = totalTopics ? Math.round((completed / totalTopics) * 100) : 0;
  return {
    totalTopics,
    completed,
    inProgress,
    percent,
    totalSkills,
    doneSkills,
    plannedHours,
    loggedHours: loggedMinutes / 60,
    nextFocus,
  };
}
