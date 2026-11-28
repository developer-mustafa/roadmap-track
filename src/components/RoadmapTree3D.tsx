"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Compass,
  Crosshair,
  ExternalLink,
  GitBranch,
  Layers,
  Maximize2,
  Minimize2,
  Orbit,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { RoadmapPhase, RoadmapTopic, TopicProgress, TopicStatus } from "@/data/roadmap";
import type { TeachingMap, TeachingStatus } from "@/lib/role-info";
import { useLocale } from "@/lib/i18n/context";
import { formatMessage } from "@/lib/i18n/messages";
import { localizePhase, localizeTopic } from "@/lib/i18n/roadmap-bn";

interface RoadmapTree3DProps {
  phases: RoadmapPhase[];
  progress: Record<string, TopicProgress>;
  teachingMap: TeachingMap;
  theme: "light" | "dark";
  onSelectTopic: (topicId: string) => void;
  nextFocusTopicId?: string | null;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

type TreeViewMode = "3d" | "step";
type TreeNodeKind = "root" | "phase" | "topic" | "subtopic";

interface TreeNode3D {
  id: string;
  kind: TreeNodeKind;
  pos: Vec3;
  color: string;
  radius: number;
  label: string;
  badge?: string;
  phaseId?: string;
  topicId?: string;
  phaseAngle?: number;
  topic?: RoadmapTopic;
  phase?: RoadmapPhase;
  status?: TopicStatus;
  teachingStatus?: TeachingStatus;
  doneCount?: number;
  totalCount?: number;
  skillChecked?: boolean;
}

interface TreeEdge3D {
  from: Vec3;
  to: Vec3;
  ctrl: Vec3;
  color: string;
  phaseId?: string;
  topicId?: string;
  active: boolean;
  completed: boolean;
  live: boolean;
  pulseOffset: number;
}

interface ProjectedNode {
  node: TreeNode3D;
  sx: number;
  sy: number;
  scale: number;
  depth: number;
  screenRadius: number;
}

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return [99, 102, 241];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [
    Number.isFinite(r) ? r : 99,
    Number.isFinite(g) ? g : 102,
    Number.isFinite(b) ? b : 241,
  ];
}

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha))})`;
}

function projectPoint(
  p: Vec3,
  rotY: number,
  rotX: number,
  cameraDist: number,
  fov: number,
  cx: number,
  cy: number
): { sx: number; sy: number; scale: number; depth: number } | null {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.z * cosY + p.x * sinY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = z1 * cosX + p.y * sinX;

  const depth = z2 + cameraDist;
  if (depth < 70) return null;

  const scale = fov / depth;
  return {
    sx: cx + x1 * scale,
    sy: cy + y2 * scale,
    scale,
    depth,
  };
}

function evalQuadBezier(a: Vec3, ctrl: Vec3, b: Vec3, t: number): Vec3 {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * ctrl.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * ctrl.y + t * t * b.y,
    z: u * u * a.z + 2 * u * t * ctrl.z + t * t * b.z,
  };
}

function createStarfield(count = 85): StarParticle[] {
  const stars: StarParticle[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const yNorm = 1 - 2 * t;
    const rAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = golden * i;
    const radius = 360 + ((i * 73) % 150);
    stars.push({
      x: Math.cos(theta) * rAtY * radius,
      y: yNorm * radius * 0.78,
      z: Math.sin(theta) * rAtY * radius,
      size: 1 + (i % 3) * 0.65,
      alpha: 0.22 + (i % 5) * 0.1,
    });
  }
  return stars;
}

/**
 * Interactive 3D Technology Tree visualization with dual view modes:
 * 1) 3D Orbital Tree (with interactive orbit, zoom, phase focus & 3D sub-topic leaves)
 * 2) Step-by-Step Progress Tree (expandable phases, topics, and sub-topic skill checklist)
 * Supports true fullscreen mode and localized Bengali/English labels.
 */
export function RoadmapTree3D({
  phases,
  progress,
  teachingMap,
  theme,
  onSelectTopic,
  nextFocusTopicId,
}: RoadmapTree3DProps) {
  const { locale, msg } = useLocale();
  const sectionRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [viewMode, setViewMode] = useState<TreeViewMode>("3d");
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredInfo, setHoveredInfo] = useState<{
    node: TreeNode3D;
    x: number;
    y: number;
  } | null>(null);

  // Step-by-Step Tree expand/collapse state
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    phases.slice(0, 2).forEach((p) => {
      initial[p.id] = true;
    });
    return initial;
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (nextFocusTopicId) initial[nextFocusTopicId] = true;
    return initial;
  });

  // Camera state stored in refs for 60fps animation without React re-renders
  const camRef = useRef({
    rotY: 0.35,
    rotX: -0.18,
    zoom: 1,
    targetRotY: 0.35,
    targetRotX: -0.18,
    targetZoom: 1,
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    pointerX: -9999,
    pointerY: -9999,
    hoveredNodeId: null as string | null,
  });

  const projectedNodesRef = useRef<ProjectedNode[]>([]);
  const starsRef = useRef<StarParticle[]>(createStarfield(88));
  const selectedPhaseRef = useRef<string | null>(null);
  const autoRotateRef = useRef(true);
  const themeRef = useRef(theme);

  useEffect(() => {
    selectedPhaseRef.current = selectedPhaseId;
  }, [selectedPhaseId]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Sync browser fullscreen + Escape key exit
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (sectionRef.current && !document.fullscreenElement) {
          await sectionRef.current.requestFullscreen();
        }
      } catch {
        // Fallback to CSS fixed inset-0 fullscreen if native API is blocked
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
  }, [isFullscreen]);

  // Build 3D tree nodes & edges (including sub-topic skill leaves for focused phase)
  const treeGraph = useMemo(() => {
    const nodes: TreeNode3D[] = [];
    const edges: TreeEdge3D[] = [];

    const rootPos: Vec3 = { x: 0, y: 182, z: 0 };
    nodes.push({
      id: "root-core",
      kind: "root",
      pos: rootPos,
      color: "#6366f1",
      radius: 17,
      label: msg.treeView.rootLabel,
    });

    const totalPhases = Math.max(1, phases.length);
    let prevSpinePos: Vec3 = rootPos;

    phases.forEach((rawPhase, pIdx) => {
      const phase = localizePhase(rawPhase, locale);
      const angle = (pIdx / totalPhases) * Math.PI * 2 - Math.PI / 2;
      const spineY = 122 - (pIdx / Math.max(1, totalPhases - 1)) * 244;
      const spinePos: Vec3 = { x: 0, y: spineY, z: 0 };

      edges.push({
        from: prevSpinePos,
        to: spinePos,
        ctrl: {
          x: Math.cos(angle) * 6,
          y: (prevSpinePos.y + spinePos.y) / 2,
          z: Math.sin(angle) * 6,
        },
        color: phase.color,
        active: true,
        completed: true,
        live: false,
        pulseOffset: pIdx * 0.14,
      });
      prevSpinePos = spinePos;

      const phaseRadius = 148 + (pIdx % 2 === 0 ? 0 : 18);
      const phasePos: Vec3 = {
        x: Math.cos(angle) * phaseRadius,
        y: spineY - 10,
        z: Math.sin(angle) * phaseRadius,
      };

      const doneCount = rawPhase.topics.filter(
        (t) => (progress[t.id]?.status ?? "not-started") === "completed"
      ).length;
      const hasInProgress = rawPhase.topics.some(
        (t) => (progress[t.id]?.status ?? "not-started") === "in-progress"
      );
      const hasLive = rawPhase.topics.some(
        (t) => teachingMap[t.id]?.status === "TEACHING_NOW"
      );

      nodes.push({
        id: `phase-${rawPhase.id}`,
        kind: "phase",
        pos: phasePos,
        color: phase.color,
        radius: 13.5,
        label: phase.title,
        badge: `${phase.step}. ${phase.badge}`,
        phaseId: rawPhase.id,
        phaseAngle: angle,
        phase,
        doneCount,
        totalCount: rawPhase.topics.length,
      });

      edges.push({
        from: spinePos,
        to: phasePos,
        ctrl: {
          x: phasePos.x * 0.45,
          y: spinePos.y - 26,
          z: phasePos.z * 0.45,
        },
        color: phase.color,
        phaseId: rawPhase.id,
        active: hasInProgress || doneCount > 0,
        completed: doneCount === rawPhase.topics.length && rawPhase.topics.length > 0,
        live: hasLive,
        pulseOffset: pIdx * 0.21,
      });

      const topicCount = rawPhase.topics.length;
      const isFocusedPhase = selectedPhaseId === rawPhase.id;

      rawPhase.topics.forEach((rawTopic, tIdx) => {
        const topic = localizeTopic(rawTopic, locale);
        const spreadOffset =
          topicCount > 1 ? (tIdx - (topicCount - 1) / 2) * 0.28 : 0;
        const topicAngle = angle + spreadOffset;
        const distFromCenter = phaseRadius + 95 + (tIdx % 2) * 42;
        const arcY =
          phasePos.y - 24 - Math.cos(spreadOffset * 1.4) * 26 - (tIdx % 2) * 14;

        const topicPos: Vec3 = {
          x: Math.cos(topicAngle) * distFromCenter,
          y: arcY,
          z: Math.sin(topicAngle) * distFromCenter,
        };

        const topicProg = progress[rawTopic.id];
        const status: TopicStatus = topicProg?.status ?? "not-started";
        const teachingStatus: TeachingStatus =
          teachingMap[rawTopic.id]?.status ?? "UPCOMING";

        nodes.push({
          id: rawTopic.id,
          kind: "topic",
          pos: topicPos,
          color: phase.color,
          radius: status === "completed" ? 9.5 : status === "in-progress" ? 10 : 8.5,
          label: topic.title,
          badge: phase.badge,
          phaseId: rawPhase.id,
          topicId: rawTopic.id,
          phaseAngle: topicAngle,
          topic,
          phase,
          status,
          teachingStatus,
        });

        edges.push({
          from: phasePos,
          to: topicPos,
          ctrl: {
            x: (phasePos.x + topicPos.x) * 0.5,
            y: phasePos.y - 28,
            z: (phasePos.z + topicPos.z) * 0.5,
          },
          color: phase.color,
          phaseId: rawPhase.id,
          topicId: rawTopic.id,
          active: status === "in-progress" || teachingStatus === "TEACHING_NOW",
          completed: status === "completed",
          live: teachingStatus === "TEACHING_NOW",
          pulseOffset: (pIdx * 0.19 + tIdx * 0.13) % 1,
        });

        // Bloom 3D Sub-topic (Skill) mini-nodes when this phase is focused
        if (isFocusedPhase && topic.skills.length > 0) {
          const checkedSet = new Set(topicProg?.checkedSkills ?? []);
          topic.skills.forEach((skillLabel, sIdx) => {
            const subSpread =
              topic.skills.length > 1
                ? (sIdx - (topic.skills.length - 1) / 2) * 0.14
                : 0;
            const subAngle = topicAngle + subSpread;
            const subDist = distFromCenter + 68 + (sIdx % 2) * 18;
            const subY = topicPos.y - 16 - (sIdx % 2) * 12;
            const subPos: Vec3 = {
              x: Math.cos(subAngle) * subDist,
              y: subY,
              z: Math.sin(subAngle) * subDist,
            };
            const isChecked = checkedSet.has(sIdx) || status === "completed";

            nodes.push({
              id: `${rawTopic.id}::skill-${sIdx}`,
              kind: "subtopic",
              pos: subPos,
              color: phase.color,
              radius: 5.5,
              label: skillLabel,
              badge: topic.title,
              phaseId: rawPhase.id,
              topicId: rawTopic.id,
              topic,
              phase,
              status: isChecked ? "completed" : "not-started",
              skillChecked: isChecked,
            });

            edges.push({
              from: topicPos,
              to: subPos,
              ctrl: {
                x: (topicPos.x + subPos.x) * 0.5,
                y: topicPos.y - 12,
                z: (topicPos.z + subPos.z) * 0.5,
              },
              color: phase.color,
              phaseId: rawPhase.id,
              topicId: rawTopic.id,
              active: !isChecked && status === "in-progress",
              completed: isChecked,
              live: false,
              pulseOffset: (sIdx * 0.22) % 1,
            });
          });
        }
      });
    });

    return { nodes, edges };
  }, [phases, progress, teachingMap, locale, msg.treeView.rootLabel, selectedPhaseId]);

  const focusOnPhase = useCallback(
    (phaseId: string | null) => {
      setSelectedPhaseId(phaseId);
      if (phaseId) {
        setExpandedPhases((prev) => ({ ...prev, [phaseId]: true }));
      }
      if (!phaseId) {
        camRef.current.targetZoom = 1;
        camRef.current.targetRotX = -0.18;
        return;
      }
      const pNode = treeGraph.nodes.find(
        (n) => n.kind === "phase" && n.phaseId === phaseId
      );
      if (pNode && typeof pNode.phaseAngle === "number") {
        camRef.current.targetRotY = Math.PI / 2 - pNode.phaseAngle;
        camRef.current.targetRotX = -0.15;
        camRef.current.targetZoom = 1.12;
        setAutoRotate(false);
      }
    },
    [treeGraph.nodes]
  );

  const focusOnNextTopic = useCallback(() => {
    if (!nextFocusTopicId) return;
    const tNode = treeGraph.nodes.find(
      (n) => n.kind === "topic" && n.id === nextFocusTopicId
    );
    if (tNode && typeof tNode.phaseAngle === "number") {
      setSelectedPhaseId(tNode.phaseId ?? null);
      if (tNode.phaseId) {
        setExpandedPhases((prev) => ({ ...prev, [tNode.phaseId!]: true }));
      }
      setExpandedTopics((prev) => ({ ...prev, [nextFocusTopicId]: true }));
      camRef.current.targetRotY = Math.PI / 2 - tNode.phaseAngle;
      camRef.current.targetRotX = -0.2;
      camRef.current.targetZoom = 1.25;
      setAutoRotate(false);
    }
  }, [nextFocusTopicId, treeGraph.nodes]);

  const resetCamera = useCallback(() => {
    setSelectedPhaseId(null);
    camRef.current.targetRotY = 0.35;
    camRef.current.targetRotX = -0.18;
    camRef.current.targetZoom = 1;
    setAutoRotate(true);
  }, []);

  const adjustZoom = useCallback((delta: number) => {
    camRef.current.targetZoom = Math.max(
      0.55,
      Math.min(2.2, camRef.current.targetZoom + delta)
    );
  }, []);

  // Main 60fps 3D Canvas Render Loop (only active in "3d" mode)
  useEffect(() => {
    if (viewMode !== "3d") return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = container.clientWidth;
    let height = container.clientHeight;

    const resize = () => {
      if (!container || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const render = (now: number) => {
      const tSec = now * 0.001;
      const cam = camRef.current;
      const isDark = themeRef.current === "dark";
      const activePhaseFilter = selectedPhaseRef.current;

      if (autoRotateRef.current && !cam.isDragging && !cam.hoveredNodeId) {
        cam.targetRotY += 0.0024;
      }

      cam.rotY += (cam.targetRotY - cam.rotY) * 0.11;
      cam.rotX += (cam.targetRotX - cam.rotX) * 0.11;
      cam.zoom += (cam.targetZoom - cam.zoom) * 0.12;

      const cx = width / 2;
      const cy = height / 2 + 12;
      const fov = Math.min(width, height) * 1.15;
      const cameraDist = 660 / cam.zoom;

      const bgGrad = ctx.createRadialGradient(
        cx,
        cy * 0.85,
        20,
        cx,
        cy,
        Math.max(width, height) * 0.78
      );
      if (isDark) {
        bgGrad.addColorStop(0, "#131b36");
        bgGrad.addColorStop(0.55, "#090e1f");
        bgGrad.addColorStop(1, "#040711");
      } else {
        bgGrad.addColorStop(0, "#f8faff");
        bgGrad.addColorStop(0.6, "#eef2ff");
        bgGrad.addColorStop(1, "#e2e8f0");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Perspective floor grid ring
      ctx.save();
      const ringSegments = 48;
      const ringRadius = 290;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= ringSegments; i++) {
        const a = (i / ringSegments) * Math.PI * 2;
        const p = projectPoint(
          { x: Math.cos(a) * ringRadius, y: 190, z: Math.sin(a) * ringRadius },
          cam.rotY,
          cam.rotX,
          cameraDist,
          fov,
          cx,
          cy
        );
        if (p) {
          if (!started) {
            ctx.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        }
      }
      ctx.strokeStyle = isDark
        ? "rgba(99, 102, 241, 0.16)"
        : "rgba(99, 102, 241, 0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Ambient starfield
      for (const s of starsRef.current) {
        const p = projectPoint(
          s,
          cam.rotY * 0.65 + tSec * 0.015,
          cam.rotX * 0.65,
          cameraDist,
          fov,
          cx,
          cy
        );
        if (!p) continue;
        const r = Math.max(0.6, s.size * p.scale * 0.75);
        ctx.fillStyle = isDark
          ? `rgba(199, 210, 254, ${s.alpha})`
          : `rgba(99, 102, 241, ${s.alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project & sort edges
      const projectedEdges = treeGraph.edges
        .map((edge) => {
          const pFrom = projectPoint(edge.from, cam.rotY, cam.rotX, cameraDist, fov, cx, cy);
          const pTo = projectPoint(edge.to, cam.rotY, cam.rotX, cameraDist, fov, cx, cy);
          const pCtrl = projectPoint(edge.ctrl, cam.rotY, cam.rotX, cameraDist, fov, cx, cy);
          if (!pFrom || !pTo || !pCtrl) return null;
          return {
            edge,
            pFrom,
            pTo,
            pCtrl,
            depth: (pFrom.depth + pTo.depth) * 0.5,
          };
        })
        .filter((e): e is NonNullable<typeof e> => e !== null)
        .sort((a, b) => b.depth - a.depth);

      for (const item of projectedEdges) {
        const { edge, pFrom, pTo, pCtrl } = item;
        const rgb = hexToRgb(edge.color);
        const dimmed =
          activePhaseFilter !== null &&
          edge.phaseId !== undefined &&
          edge.phaseId !== activePhaseFilter;

        let alpha = dimmed ? 0.09 : edge.completed ? 0.72 : edge.active ? 0.6 : 0.28;
        if (edge.topicId && cam.hoveredNodeId === edge.topicId) {
          alpha = 0.95;
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pFrom.sx, pFrom.sy);
        ctx.quadraticCurveTo(pCtrl.sx, pCtrl.sy, pTo.sx, pTo.sy);
        ctx.strokeStyle = rgba(rgb, isDark ? alpha : Math.min(0.9, alpha + 0.12));
        ctx.lineWidth = Math.max(
          0.85,
          (edge.completed || edge.live ? 2.2 : 1.4) * ((pFrom.scale + pTo.scale) * 0.5)
        );
        ctx.stroke();

        if (!dimmed && (edge.active || edge.live)) {
          const pulseT = (tSec * (edge.live ? 0.65 : 0.4) + edge.pulseOffset) % 1;
          const pt3d = evalQuadBezier(edge.from, edge.ctrl, edge.to, pulseT);
          const pPulse = projectPoint(pt3d, cam.rotY, cam.rotX, cameraDist, fov, cx, cy);
          if (pPulse) {
            const pr = Math.max(1.8, 3.1 * pPulse.scale);
            ctx.fillStyle = edge.live
              ? "rgba(244, 63, 94, 0.95)"
              : rgba(rgb, 0.95);
            ctx.beginPath();
            ctx.arc(pPulse.sx, pPulse.sy, pr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Project & sort nodes
      const projectedNodes: ProjectedNode[] = [];
      for (const node of treeGraph.nodes) {
        const p = projectPoint(node.pos, cam.rotY, cam.rotX, cameraDist, fov, cx, cy);
        if (!p) continue;
        projectedNodes.push({
          node,
          sx: p.sx,
          sy: p.sy,
          scale: p.scale,
          depth: p.depth,
          screenRadius: Math.max(3.5, node.radius * p.scale),
        });
      }
      projectedNodes.sort((a, b) => b.depth - a.depth);
      projectedNodesRef.current = projectedNodes;

      // Hit test
      let hitNode: ProjectedNode | null = null;
      if (!cam.isDragging) {
        for (let i = projectedNodes.length - 1; i >= 0; i--) {
          const pn = projectedNodes[i];
          const dx = cam.pointerX - pn.sx;
          const dy = cam.pointerY - pn.sy;
          const hitR = pn.screenRadius + 6;
          if (dx * dx + dy * dy <= hitR * hitR) {
            hitNode = pn;
            break;
          }
        }
      }
      const nextHoveredId = hitNode ? hitNode.node.id : null;
      if (nextHoveredId !== cam.hoveredNodeId) {
        cam.hoveredNodeId = nextHoveredId;
        if (hitNode) {
          setHoveredInfo({ node: hitNode.node, x: hitNode.sx, y: hitNode.sy });
        } else {
          setHoveredInfo(null);
        }
      } else if (hitNode) {
        setHoveredInfo({ node: hitNode.node, x: hitNode.sx, y: hitNode.sy });
      }

      // Render nodes
      for (const pn of projectedNodes) {
        const { node, sx, sy, screenRadius, scale } = pn;
        const rgb = hexToRgb(node.color);
        const isHovered = cam.hoveredNodeId === node.id;
        const dimmed =
          activePhaseFilter !== null &&
          node.kind !== "root" &&
          node.phaseId !== activePhaseFilter;
        const opacity = dimmed ? 0.2 : 1;

        ctx.save();
        ctx.globalAlpha = opacity;

        const isLive = node.teachingStatus === "TEACHING_NOW";
        const isCompleted = node.status === "completed" || node.skillChecked;
        const isInProgress = node.status === "in-progress";

        if (node.kind === "root" || isHovered || isLive || isCompleted || isInProgress) {
          const pulse = 1 + Math.sin(tSec * 3.2) * 0.14;
          const haloR = screenRadius * (isHovered ? 2.4 : isLive ? 2.2 * pulse : 1.7);
          const haloGrad = ctx.createRadialGradient(sx, sy, screenRadius * 0.3, sx, sy, haloR);
          const haloRgb: [number, number, number] = isLive
            ? [244, 63, 94]
            : isCompleted
              ? [16, 185, 129]
              : rgb;
          haloGrad.addColorStop(0, rgba(haloRgb, isHovered ? 0.55 : 0.34));
          haloGrad.addColorStop(1, rgba(haloRgb, 0));
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        const sphereGrad = ctx.createRadialGradient(
          sx - screenRadius * 0.32,
          sy - screenRadius * 0.32,
          screenRadius * 0.1,
          sx,
          sy,
          screenRadius
        );
        if (
          (node.kind === "topic" || node.kind === "subtopic") &&
          !isCompleted &&
          !isInProgress &&
          !isHovered
        ) {
          sphereGrad.addColorStop(0, isDark ? "rgba(226,232,240,0.85)" : "rgba(255,255,255,0.95)");
          sphereGrad.addColorStop(0.55, rgba(rgb, isDark ? 0.45 : 0.55));
          sphereGrad.addColorStop(1, isDark ? "rgba(15,23,42,0.9)" : "rgba(100,116,139,0.75)");
        } else {
          sphereGrad.addColorStop(0, "#ffffff");
          sphereGrad.addColorStop(0.35, rgba(rgb, 0.95));
          sphereGrad.addColorStop(
            1,
            rgba(
              [Math.max(0, rgb[0] - 60), Math.max(0, rgb[1] - 60), Math.max(0, rgb[2] - 60)],
              0.98
            )
          );
        }

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, screenRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = Math.max(1.1, 1.7 * scale);
        ctx.strokeStyle = isLive
          ? "#f43f5e"
          : isCompleted
            ? "#10b981"
            : isInProgress
              ? "#f59e0b"
              : isHovered
                ? "#ffffff"
                : rgba(rgb, 0.7);
        ctx.stroke();

        if ((node.kind === "topic" || node.kind === "subtopic") && isCompleted && screenRadius >= 5.5) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(1.2, screenRadius * 0.22);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(sx - screenRadius * 0.36, sy + screenRadius * 0.02);
          ctx.lineTo(sx - screenRadius * 0.08, sy + screenRadius * 0.3);
          ctx.lineTo(sx + screenRadius * 0.38, sy - screenRadius * 0.26);
          ctx.stroke();
        }

        const showLabel =
          node.kind === "root" ||
          node.kind === "phase" ||
          isHovered ||
          isLive ||
          (node.kind === "topic" && activePhaseFilter !== null && node.phaseId === activePhaseFilter) ||
          (node.kind === "topic" && scale > 1.08 && screenRadius > 8);

        if (showLabel && !dimmed) {
          const fontSize =
            node.kind === "root"
              ? 12
              : node.kind === "phase"
              ? Math.max(10, Math.min(13, 11 * scale))
              : node.kind === "subtopic"
              ? 10
              : Math.max(9.5, Math.min(12, 10 * scale));
          ctx.font = `${node.kind === "topic" || node.kind === "subtopic" ? 600 : 700} ${fontSize.toFixed(1)}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "top";

          const text =
            node.kind === "phase"
              ? node.badge ?? node.label
              : node.label.length > 22 && !isHovered
                ? `${node.label.slice(0, 20)}…`
                : node.label;

          const ty = sy + screenRadius + 5;
          const metrics = ctx.measureText(text);
          const padX = 6;
          const boxW = metrics.width + padX * 2;
          const boxH = fontSize + 6;

          ctx.fillStyle = isDark
            ? "rgba(15, 23, 42, 0.8)"
            : "rgba(255, 255, 255, 0.9)";
          ctx.beginPath();
          ctx.roundRect(sx - boxW / 2, ty - 2, boxW, boxH, 6);
          ctx.fill();

          ctx.fillStyle = isDark ? "#f1f5f9" : "#0f172a";
          ctx.fillText(text, sx, ty + 1);
        }

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [treeGraph, viewMode]);

  // Pointer & Wheel Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    camRef.current.isDragging = true;
    camRef.current.dragMoved = false;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    camRef.current.pointerX = e.clientX - rect.left;
    camRef.current.pointerY = e.clientY - rect.top;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    camRef.current.pointerX = e.clientX - rect.left;
    camRef.current.pointerY = e.clientY - rect.top;

    if (!camRef.current.isDragging) return;

    const dx = e.clientX - camRef.current.lastX;
    const dy = e.clientY - camRef.current.lastY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      camRef.current.dragMoved = true;
    }
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;

    camRef.current.targetRotY += dx * 0.0075;
    camRef.current.targetRotX = Math.max(
      -0.85,
      Math.min(0.85, camRef.current.targetRotX + dy * 0.0065)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasClick = !camRef.current.dragMoved;
    camRef.current.isDragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick) {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nodes = projectedNodesRef.current;
      for (let i = nodes.length - 1; i >= 0; i--) {
        const pn = nodes[i];
        const dx = px - pn.sx;
        const dy = py - pn.sy;
        const hitR = pn.screenRadius + 8;
        if (dx * dx + dy * dy <= hitR * hitR) {
          if (pn.node.kind === "topic") {
            onSelectTopic(pn.node.id);
          } else if (pn.node.kind === "subtopic" && pn.node.topicId) {
            onSelectTopic(pn.node.topicId);
          } else if (pn.node.kind === "phase" && pn.node.phaseId) {
            focusOnPhase(
              selectedPhaseId === pn.node.phaseId ? null : pn.node.phaseId
            );
          } else if (pn.node.kind === "root") {
            resetCamera();
          }
          break;
        }
      }
    }
  };

  const handlePointerLeave = () => {
    camRef.current.isDragging = false;
    camRef.current.pointerX = -9999;
    camRef.current.pointerY = -9999;
    camRef.current.hoveredNodeId = null;
    setHoveredInfo(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    adjustZoom(delta);
  };

  const toggleAllStepTree = (expand: boolean) => {
    const nextPhases: Record<string, boolean> = {};
    const nextTopics: Record<string, boolean> = {};
    phases.forEach((p) => {
      nextPhases[p.id] = expand;
      p.topics.forEach((t) => {
        nextTopics[t.id] = expand;
      });
    });
    setExpandedPhases(nextPhases);
    setExpandedTopics(nextTopics);
  };

  const visibleStepPhases = useMemo(
    () =>
      selectedPhaseId
        ? phases.filter((p) => p.id === selectedPhaseId)
        : phases,
    [phases, selectedPhaseId]
  );

  return (
    <section
      ref={sectionRef}
      className={`relative border overflow-hidden transition-all flex flex-col ${
        theme === "dark"
          ? "border-slate-800 bg-slate-950"
          : "border-slate-200 bg-slate-50 shadow-sm"
      } ${
        isFullscreen
          ? "fixed inset-0 z-40 rounded-none h-screen w-screen"
          : "rounded-2xl h-[660px] sm:h-[720px]"
      }`}
    >
      {/* Unified Top Bar (View Switcher + Controls + Fullscreen) */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {msg.treeView.title}
            </h2>
          </div>

          {/* Mode Switcher: 3D Orbital <-> Step-by-Step Tree */}
          <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === "3d"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              {msg.treeView.mode3d}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("step")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === "step"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              {msg.treeView.modeStep}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {viewMode === "3d" ? (
            <>
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  autoRotate
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-xs"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{msg.treeView.autoRotate}</span>
              </button>

              {nextFocusTopicId && (
                <button
                  type="button"
                  onClick={focusOnNextTopic}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  <Crosshair className="w-3.5 h-3.5 text-amber-500" />
                  <span className="hidden sm:inline">{msg.treeView.focusNext}</span>
                </button>
              )}

              <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => adjustZoom(0.18)}
                  title={msg.treeView.zoomIn}
                  aria-label={msg.treeView.zoomIn}
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.18)}
                  title={msg.treeView.zoomOut}
                  aria-label={msg.treeView.zoomOut}
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border-l border-slate-200 dark:border-slate-700"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={resetCamera}
                  title={msg.treeView.resetCamera}
                  aria-label={msg.treeView.resetCamera}
                  className="p-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border-l border-slate-200 dark:border-slate-700"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleAllStepTree(true)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {msg.treeView.expandAll}
              </button>
              <button
                type="button"
                onClick={() => toggleAllStepTree(false)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                {msg.treeView.collapseAll}
              </button>
            </div>
          )}

          {/* Prominent Fullscreen Button */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              isFullscreen
                ? "bg-rose-600 hover:bg-rose-700 text-white border-rose-500"
                : "bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 border-transparent"
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>{msg.treeView.exitFullscreen}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{msg.treeView.fullscreen}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* MODE 1: 3D ORBITAL CANVAS */}
      {viewMode === "3d" && (
        <div ref={containerRef} className="flex-1 w-full relative overflow-hidden">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            onWheel={handleWheel}
            className={`w-full h-full block touch-none ${
              hoveredInfo ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
            }`}
          />

          {/* Subtitle hint pill */}
          <div className="pointer-events-none absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-slate-900/75 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-sm">
              {msg.treeView.dragHint}
            </span>
          </div>

          {/* Floating Hover Tooltip */}
          {hoveredInfo && (
            <div
              className="pointer-events-none absolute z-20 w-64 rounded-xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 shadow-xl text-xs"
              style={{
                left: Math.min(
                  Math.max(12, hoveredInfo.x + 16),
                  (containerRef.current?.clientWidth ?? 600) - 270
                ),
                top: Math.min(
                  Math.max(44, hoveredInfo.y - 20),
                  (containerRef.current?.clientHeight ?? 600) - 160
                ),
              }}
            >
              {hoveredInfo.node.kind === "topic" && hoveredInfo.node.topic && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: hoveredInfo.node.color }}
                    >
                      {hoveredInfo.node.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {hoveredInfo.node.topic.hours} {msg.treeView.hoursUnit} •{" "}
                      {formatMessage(msg.treeView.skillsCount, {
                        n: hoveredInfo.node.topic.skills.length,
                      })}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    {hoveredInfo.node.topic.title}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                    {hoveredInfo.node.topic.summary}
                  </p>
                  <div className="pt-1 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {hoveredInfo.node.status
                        ? msg.topicStatus[hoveredInfo.node.status]
                        : ""}
                    </span>
                    <span className="text-slate-400">{msg.treeView.clickToOpen}</span>
                  </div>
                </div>
              )}

              {hoveredInfo.node.kind === "subtopic" && (
                <div className="space-y-1">
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                    style={{ backgroundColor: hoveredInfo.node.color }}
                  >
                    {hoveredInfo.node.badge}
                  </span>
                  <p className="font-bold text-xs text-slate-900 dark:text-white leading-snug">
                    {hoveredInfo.node.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {msg.treeView.clickToOpen}
                  </p>
                </div>
              )}

              {hoveredInfo.node.kind === "phase" && hoveredInfo.node.phase && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: hoveredInfo.node.color }}
                    >
                      {hoveredInfo.node.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {formatMessage(msg.treeView.phaseProgress, {
                        done: hoveredInfo.node.doneCount ?? 0,
                        total: hoveredInfo.node.totalCount ?? 0,
                      })}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {hoveredInfo.node.phase.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {msg.treeView.clickToFocus}
                  </p>
                </div>
              )}

              {hoveredInfo.node.kind === "root" && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-white">
                    <Compass className="w-4 h-4 text-indigo-500" />
                    {hoveredInfo.node.label}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {msg.treeView.dragHint}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Bottom HUD: Phase Filter Pills + Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-col lg:flex-row lg:items-end justify-between gap-2.5">
            <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto max-w-full rounded-2xl border border-slate-200/70 dark:border-white/10 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md p-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => focusOnPhase(null)}
                className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors ${
                  selectedPhaseId === null
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {msg.treeView.allPhases}
              </button>
              {phases.map((rawPhase) => {
                const phase = localizePhase(rawPhase, locale);
                const active = selectedPhaseId === rawPhase.id;
                return (
                  <button
                    key={rawPhase.id}
                    type="button"
                    onClick={() => focusOnPhase(active ? null : rawPhase.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors ${
                      active
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: phase.color }}
                    />
                    <span>{phase.badge}</span>
                  </button>
                );
              })}
            </div>

            <div className="pointer-events-auto self-start lg:self-auto inline-flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-white/85 dark:bg-slate-900/80 backdrop-blur-md px-3 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-lg">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-400/40" />
                {msg.treeView.legendCompleted}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-400/40" />
                {msg.treeView.legendInProgress}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400/70 border border-slate-300 dark:border-slate-500" />
                {msg.treeView.legendNotStarted}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-400/50 animate-pulse" />
                {msg.treeView.legendTeachingNow}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: STEP-BY-STEP PROGRESS TREE WITH SUB-TOPICS */}
      {viewMode === "step" && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20">
          {/* Phase Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedPhaseId(null)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedPhaseId === null
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              }`}
            >
              {msg.treeView.allPhases}
            </button>
            {phases.map((rawPhase) => {
              const phase = localizePhase(rawPhase, locale);
              const active = selectedPhaseId === rawPhase.id;
              return (
                <button
                  key={rawPhase.id}
                  type="button"
                  onClick={() => setSelectedPhaseId(active ? null : rawPhase.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: phase.color }}
                  />
                  {phase.step}. {phase.badge}
                </button>
              );
            })}
          </div>

          {/* Step-by-Step Spine & Branches */}
          <div className="relative pl-6 sm:pl-8 space-y-5">
            {/* Vertical Trunk Spine */}
            <div className="absolute left-2.5 sm:left-3.5 top-3 bottom-3 w-0.5 bg-gradient-to-b from-indigo-500 via-violet-500 to-emerald-500 opacity-35 rounded-full" />

            {visibleStepPhases.map((rawPhase) => {
              const phase = localizePhase(rawPhase, locale);
              const totalTopics = rawPhase.topics.length;
              const doneTopics = rawPhase.topics.filter(
                (t) => (progress[t.id]?.status ?? "not-started") === "completed"
              ).length;
              const pct = totalTopics > 0 ? Math.round((doneTopics / totalTopics) * 100) : 0;
              const isPhaseOpen = expandedPhases[rawPhase.id] ?? false;

              return (
                <div key={rawPhase.id} className="relative">
                  {/* Phase Node Marker on Spine */}
                  <div
                    className="absolute -left-6 sm:-left-8 top-4 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 shadow-md flex items-center justify-center text-[10px] font-bold text-white"
                    style={{ backgroundColor: phase.color }}
                  >
                    {phase.step}
                  </div>

                  {/* Phase Card */}
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPhases((prev) => ({
                          ...prev,
                          [rawPhase.id]: !isPhaseOpen,
                        }))
                      }
                      className="w-full px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isPhaseOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white shrink-0"
                          style={{ backgroundColor: phase.color }}
                        >
                          {formatMessage(msg.treeView.stepLabel, { n: phase.step })}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                            {phase.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {phase.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: phase.color,
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                          {formatMessage(msg.treeView.phaseProgress, {
                            done: doneTopics,
                            total: totalTopics,
                          })}
                        </span>
                      </div>
                    </button>

                    {/* Topics Branch List */}
                    {isPhaseOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                        <div className="relative pl-5 space-y-3 mt-2">
                          <div
                            className="absolute left-1.5 top-2 bottom-2 w-0.5 rounded-full opacity-40"
                            style={{ backgroundColor: phase.color }}
                          />

                          {rawPhase.topics.map((rawTopic) => {
                            const topic = localizeTopic(rawTopic, locale);
                            const prog = progress[rawTopic.id];
                            const status: TopicStatus = prog?.status ?? "not-started";
                            const checkedSet = new Set(prog?.checkedSkills ?? []);
                            const teachStatus: TeachingStatus =
                              teachingMap[rawTopic.id]?.status ?? "UPCOMING";
                            const isTopicOpen = expandedTopics[rawTopic.id] ?? false;

                            return (
                              <div key={rawTopic.id} className="relative">
                                {/* Horizontal branch connector */}
                                <div
                                  className="absolute -left-3.5 top-5 w-3.5 h-0.5 opacity-50"
                                  style={{ backgroundColor: phase.color }}
                                />

                                <div
                                  className={`rounded-xl border p-3 transition-all ${
                                    status === "completed"
                                      ? "border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20"
                                      : status === "in-progress"
                                      ? "border-amber-200 dark:border-amber-900/70 bg-amber-50/40 dark:bg-amber-950/20"
                                      : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedTopics((prev) => ({
                                          ...prev,
                                          [rawTopic.id]: !isTopicOpen,
                                        }))
                                      }
                                      className="flex items-center gap-2 text-left min-w-0 flex-1"
                                    >
                                      {isTopicOpen ? (
                                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                                      )}
                                      {status === "completed" ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                      ) : status === "in-progress" ? (
                                        <GitBranch className="w-4 h-4 text-amber-500 shrink-0" />
                                      ) : (
                                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                                      )}
                                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                        {topic.title}
                                      </span>
                                    </button>

                                    <div className="flex items-center gap-2 shrink-0">
                                      {teachStatus === "TEACHING_NOW" && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/30">
                                          <Radio className="w-2.5 h-2.5 animate-pulse" />
                                          {msg.teachingStatus.TEACHING_NOW}
                                        </span>
                                      )}
                                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <Clock className="w-3 h-3" />
                                        {topic.hours} {msg.treeView.hoursUnit}
                                      </span>
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                                        {msg.topicStatus[status]}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => onSelectTopic(rawTopic.id)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                                      >
                                        <span>{msg.treeView.openTopicBtn}</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Sub-topics / Skills Tree Leaves */}
                                  {isTopicOpen && topic.skills.length > 0 && (
                                    <div className="mt-3 pl-6 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60">
                                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                                        {msg.treeView.subtopicsLabel} ({topic.skills.length})
                                      </p>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                        {topic.skills.map((skill, sIdx) => {
                                          const done =
                                            checkedSet.has(sIdx) || status === "completed";
                                          return (
                                            <button
                                              key={sIdx}
                                              type="button"
                                              onClick={() => onSelectTopic(rawTopic.id)}
                                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs border transition-colors ${
                                                done
                                                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-800 dark:text-emerald-200"
                                                  : "bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                                              }`}
                                            >
                                              {done ? (
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                              ) : (
                                                <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                              )}
                                              <span className="truncate">{skill}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
