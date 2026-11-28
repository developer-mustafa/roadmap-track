"use client";

import React, { useEffect, useRef } from "react";
import { Map as MapIcon } from "lucide-react";
import { LanguageSwitcher } from "@/lib/i18n/context";

export const AUTH_LABEL_CLASS =
  "block text-xs font-semibold text-slate-200 mb-1.5 tracking-wide";

export const AUTH_INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/[0.06] text-sm text-white placeholder:text-slate-400/80 outline-none transition-all focus:border-indigo-400/80 focus:bg-white/[0.1] focus:ring-2 focus:ring-indigo-500/30";

export const AUTH_BUTTON_CLASS =
  "w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600 hover:from-indigo-400 hover:via-violet-400 hover:to-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.99]";

export const AUTH_ERROR_CLASS =
  "rounded-xl bg-rose-500/15 border border-rose-400/35 px-3.5 py-2.5 text-xs font-medium text-rose-200 backdrop-blur-sm";

export const AUTH_SUCCESS_CLASS =
  "rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-3 text-xs font-medium text-emerald-200 backdrop-blur-sm space-y-1";

interface Particle3D {
  x: number;
  y: number;
  z: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  colorIdx: number;
  phase: number;
  layer: "orbital" | "starfield";
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  scale: number;
  depth: number;
  alpha: number;
  size: number;
  colorIdx: number;
  layer: "orbital" | "starfield";
}

const PARTICLE_COLORS: ReadonlyArray<readonly [number, number, number]> = [
  [129, 140, 248], // indigo-400
  [167, 139, 250], // violet-400
  [56, 189, 248],  // sky-400
  [244, 114, 182], // pink-400
  [226, 232, 240], // slate-200 starlight
];

/**
 * Pre-renders radial glow sprites for each palette color so the 3D particle loop
 * can composite hundreds of glowing particles smoothly at 60fps.
 */
function buildGlowSprites(): HTMLCanvasElement[] {
  return PARTICLE_COLORS.map(([r, g, b]) => {
    const sprite = document.createElement("canvas");
    const size = 64;
    sprite.width = size;
    sprite.height = size;
    const sctx = sprite.getContext("2d");
    if (!sctx) return sprite;

    const half = size / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    grad.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.92)`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.35)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, size, size);
    return sprite;
  });
}

function createParticles(): Particle3D[] {
  const particles: Particle3D[] = [];
  const orbitalCount = 128;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Layer 1: Fibonacci 3D orbital cloud with constellation filaments
  for (let i = 0; i < orbitalCount; i++) {
    const t = i / (orbitalCount - 1);
    const yNorm = 1 - 2 * t;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const shellRadius = 330 + Math.sin(i * 0.7) * 85;

    const x = Math.cos(theta) * radiusAtY * shellRadius;
    const y = yNorm * shellRadius * 0.82;
    const z = Math.sin(theta) * radiusAtY * shellRadius;

    particles.push({
      x,
      y,
      z,
      baseX: x,
      baseY: y,
      baseZ: z,
      vx: 0,
      vy: 0,
      vz: 0,
      size: 16 + (i % 5) * 3.5,
      colorIdx: i % 4, // indigo, violet, cyan, pink
      phase: (i * 0.37) % (Math.PI * 2),
      layer: "orbital",
    });
  }

  // Layer 2: Deep ambient drifting starfield
  const starCount = 96;
  for (let i = 0; i < starCount; i++) {
    const x = (Math.random() - 0.5) * 1650;
    const y = (Math.random() - 0.5) * 1100;
    const z = (Math.random() - 0.5) * 1200;
    particles.push({
      x,
      y,
      z,
      baseX: x,
      baseY: y,
      baseZ: z,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.14,
      vz: 0.45 + Math.random() * 0.75,
      size: 10 + Math.random() * 14,
      colorIdx: Math.random() > 0.35 ? 4 : i % 3,
      phase: Math.random() * Math.PI * 2,
      layer: "starfield",
    });
  }

  return particles;
}

/**
 * Interactive 3D perspective particle constellation and depth-of-field starfield
 * rendered on a full-viewport high-DPI canvas.
 */
export function ParticleField3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites = buildGlowSprites();
    const particles = createParticles();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetPointerX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetPointerY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    const onPointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      pointerX += (targetPointerX - pointerX) * 0.05;
      pointerY += (targetPointerY - pointerY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Subtle mouse-following nebula spotlight
      const spotX = width * (0.5 + pointerX * 0.16);
      const spotY = height * (0.48 + pointerY * 0.14);
      const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, Math.max(width, height) * 0.45);
      spotGrad.addColorStop(0, "rgba(99, 102, 241, 0.14)");
      spotGrad.addColorStop(0.5, "rgba(139, 92, 246, 0.06)");
      spotGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = spotGrad;
      ctx.fillRect(0, 0, width, height);

      const rotY = elapsed * 0.16 + pointerX * 0.55;
      const rotX = Math.sin(elapsed * 0.22) * 0.18 - pointerY * 0.42;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const focal = 680;
      const cx = width / 2;
      const cy = height / 2;
      const projectedOrbitals: ProjectedPoint[] = [];
      const allProjected: ProjectedPoint[] = [];

      for (const p of particles) {
        let px: number;
        let py: number;
        let pz: number;

        if (p.layer === "orbital") {
          const wave = Math.sin(elapsed * 1.15 + p.phase) * 18;
          px = p.baseX + wave * 0.6;
          py = p.baseY + Math.cos(elapsed * 0.9 + p.phase) * 16;
          pz = p.baseZ + wave;
        } else {
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            p.z -= p.vz;
            if (p.z < -580) {
              p.z = 620;
              p.x = (Math.random() - 0.5) * 1650;
              p.y = (Math.random() - 0.5) * 1100;
            }
          }
          px = p.x;
          py = p.y;
          pz = p.z;
        }

        // 3D rotation around Y then X
        const rx = px * cosY - pz * sinY;
        const rz1 = px * sinY + pz * cosY;
        const ry = py * cosX - rz1 * sinX;
        const rz = py * sinX + rz1 * cosX;

        const depth = focal + rz;
        if (depth <= 55) continue;

        const scale = focal / depth;
        const sx = cx + rx * scale;
        const sy = cy + ry * scale;

        if (sx < -120 || sx > width + 120 || sy < -120 || sy > height + 120) continue;

        const twinkle = 0.72 + 0.28 * Math.sin(elapsed * 2.1 + p.phase);
        const depthFade = Math.min(1, Math.max(0.12, (1250 - depth) / 920));
        const alpha = depthFade * twinkle * (p.layer === "orbital" ? 0.95 : 0.78);

        const point: ProjectedPoint = {
          sx,
          sy,
          scale,
          depth,
          alpha,
          size: p.size * scale,
          colorIdx: p.colorIdx,
          layer: p.layer,
        };
        allProjected.push(point);
        if (p.layer === "orbital") projectedOrbitals.push(point);
      }

      // Draw luminous 3D constellation connections across orbital particles
      const maxLinkDist = Math.min(175, Math.max(115, width * 0.13));
      const maxLinkDistSq = maxLinkDist * maxLinkDist;
      ctx.lineWidth = 1;

      for (let i = 0; i < projectedOrbitals.length; i++) {
        const a = projectedOrbitals[i];
        let links = 0;
        for (let j = i + 1; j < projectedOrbitals.length; j++) {
          const b = projectedOrbitals[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq > maxLinkDistSq) continue;

          const dist = Math.sqrt(distSq);
          const prox = 1 - dist / maxLinkDist;
          const lineAlpha = prox * Math.min(a.alpha, b.alpha) * 0.34;
          if (lineAlpha < 0.015) continue;

          const [r, g, bl] = PARTICLE_COLORS[a.colorIdx];
          ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${lineAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();

          links++;
          if (links >= 4) break;
        }
      }

      // Painter's algorithm: far -> near
      allProjected.sort((a, b) => b.depth - a.depth);
      ctx.globalCompositeOperation = "lighter";
      for (const pt of allProjected) {
        const sprite = sprites[pt.colorIdx] || sprites[0];
        const drawSize = Math.max(4, pt.size);
        ctx.globalAlpha = pt.alpha;
        ctx.drawImage(sprite, pt.sx - drawSize / 2, pt.sy - drawSize / 2, drawSize, drawSize);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(startTime);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 h-full w-full z-0"
    />
  );
}

/**
 * Shared cosmic 3D-particle and frosted-glass layout wrapper for authentication pages.
 */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 bg-[#040714] text-slate-100">
      {/* Volumetric cosmic aurora ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-36 -left-32 h-[30rem] w-[30rem] rounded-full bg-indigo-600/25 blur-[120px] animate-pulse" />
        <div className="absolute -bottom-40 -right-28 h-[32rem] w-[32rem] rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[22rem] w-[38rem] rounded-full bg-sky-500/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 45%, transparent 0%, #040714 78%)",
          }}
        />
      </div>

      <ParticleField3D />

      <div className="fixed top-4 right-4 z-20">
        <LanguageSwitcher variant="auth" />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-slate-950/60 backdrop-blur-2xl border border-white/15 shadow-[0_24px_90px_-15px_rgba(79,70,229,0.5)] p-6 sm:p-8 space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/70 to-transparent"
        />

        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/35 ring-1 ring-white/20 shrink-0">
            <MapIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">{title}</h1>
            <p className="text-xs text-slate-300/80">{subtitle}</p>
          </div>
        </div>

        {children}
      </div>
    </main>
  );
}
