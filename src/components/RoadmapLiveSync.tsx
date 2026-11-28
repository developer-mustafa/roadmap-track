"use client";

import { useCallback, useEffect, useState } from "react";
import type { SealedLiveQuery } from "@neon/realtime/client";
import { useLiveQuery } from "@neon/realtime-react";
import type { RoadmapPhase, RoadmapState } from "@/data/roadmap";
import type { TeachingMap } from "@/lib/role-info";

interface RoadmapRecordRow {
  id: string;
  userId: string;
  data: RoadmapState | string;
  updatedAt: Date | string;
}

interface GlobalRoadmapRow {
  id: string;
  phases: RoadmapPhase[] | string;
  teaching: TeachingMap | string;
  updatedAt: Date | string;
}

function parseJsonValue<T>(val: T | string): T | null {
  if (val == null) return null;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return null;
    }
  }
  return val;
}

function UserLiveSubscriber({
  sealedQuery,
  refreshQuery,
  onRemoteState,
  onStatusChange,
}: {
  sealedQuery: SealedLiveQuery<RoadmapRecordRow>;
  refreshQuery: () => Promise<SealedLiveQuery<RoadmapRecordRow>>;
  onRemoteState: (remote: RoadmapState) => void;
  onStatusChange: (status: string) => void;
}) {
  const { data, status } = useLiveQuery(sealedQuery, { refreshQuery });

  useEffect(() => {
    onStatusChange(status);
  }, [status, onStatusChange]);

  useEffect(() => {
    const parsed = parseJsonValue<RoadmapState>(data?.[0]?.data ?? "");
    if (parsed?.phases && parsed?.progress) {
      onRemoteState(parsed);
    }
  }, [data, onRemoteState]);

  return null;
}

function GlobalLiveSubscriber({
  sealedQuery,
  refreshQuery,
  onRemoteGlobal,
}: {
  sealedQuery: SealedLiveQuery<GlobalRoadmapRow>;
  refreshQuery: () => Promise<SealedLiveQuery<GlobalRoadmapRow>>;
  onRemoteGlobal: (payload: { phases: RoadmapPhase[]; teaching: TeachingMap }) => void;
}) {
  const { data } = useLiveQuery(sealedQuery, { refreshQuery });

  useEffect(() => {
    const row = data?.[0];
    if (!row) return;
    const phases = parseJsonValue<RoadmapPhase[]>(row.phases);
    const teaching = parseJsonValue<TeachingMap>(row.teaching);
    if (Array.isArray(phases) && teaching && typeof teaching === "object") {
      onRemoteGlobal({ phases, teaching });
    }
  }, [data, onRemoteGlobal]);

  return null;
}

interface RoadmapLiveSyncProps {
  onRemoteState: (remote: RoadmapState) => void;
  onRemoteGlobal: (payload: { phases: RoadmapPhase[]; teaching: TeachingMap }) => void;
  onStatusChange: (status: string) => void;
}

export function RoadmapLiveSync({
  onRemoteState,
  onRemoteGlobal,
  onStatusChange,
}: RoadmapLiveSyncProps) {
  const [userSealed, setUserSealed] =
    useState<SealedLiveQuery<RoadmapRecordRow> | null>(null);
  const [globalSealed, setGlobalSealed] =
    useState<SealedLiveQuery<GlobalRoadmapRow> | null>(null);

  const fetchUserSealed = useCallback(async () => {
    const res = await fetch("/api/realtime/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (!res.ok) {
      throw new Error(`Failed to seal user realtime query (${res.status})`);
    }
    return (await res.json()) as SealedLiveQuery<RoadmapRecordRow>;
  }, []);

  const fetchGlobalSealed = useCallback(async () => {
    const res = await fetch("/api/realtime/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "global" }),
    });
    if (!res.ok) {
      throw new Error(`Failed to seal global realtime query (${res.status})`);
    }
    return (await res.json()) as SealedLiveQuery<GlobalRoadmapRow>;
  }, []);

  useEffect(() => {
    let active = true;
    fetchUserSealed()
      .then((q) => {
        if (active) setUserSealed(q);
      })
      .catch(() => {
        if (active) onStatusChange("offline");
      });
    fetchGlobalSealed()
      .then((q) => {
        if (active) setGlobalSealed(q);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fetchUserSealed, fetchGlobalSealed, onStatusChange]);

  return (
    <>
      {userSealed && (
        <UserLiveSubscriber
          sealedQuery={userSealed}
          refreshQuery={fetchUserSealed}
          onRemoteState={onRemoteState}
          onStatusChange={onStatusChange}
        />
      )}
      {globalSealed && (
        <GlobalLiveSubscriber
          sealedQuery={globalSealed}
          refreshQuery={fetchGlobalSealed}
          onRemoteGlobal={onRemoteGlobal}
        />
      )}
    </>
  );
}
