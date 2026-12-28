"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { audioEngine } from "@/lib/audioEngine";
import { getAdaptiveRenderProfile } from "@/lib/devicePerformance";

export type FireworksIntensity = "none" | "sparse" | "celebration";

export interface FireworksHandle {
  triggerBurst: (palette: string[], count?: number) => void;
  triggerFinale: (palette: string[]) => void;
  triggerGrandShow: (palette: string[]) => void;
  spawnRocket: (palette: string[], xNorm?: number) => void;
  clearAll: () => void;
}

interface FireworksOverlayProps {
  activePalette: string[];
  ambientMode: FireworksIntensity;
  onFlash?: (hexColor: string, intensity: number) => void;
}

type ShellType =
  | "peony"
  | "chrysanthemum"
  | "willow"
  | "saturn"
  | "crossette"
  | "crown"
  | "strobe";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  palette: string[];
  shellType: ShellType;
  trail: { x: number; y: number }[];
}

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  flicker: boolean;
  crackle?: boolean;
  crossette?: boolean;
}

interface BurstGlow {
  x: number;
  y: number;
  radius: number;
  color: string;
  alpha: number;
}

const FireworksOverlay = forwardRef<FireworksHandle, FireworksOverlayProps>(
  function FireworksOverlay({ activePalette, ambientMode, onFlash }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rocketsRef = useRef<Rocket[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const glowsRef = useRef<BurstGlow[]>([]);
    const autoTimerRef = useRef<number>(0);
    const paletteRef = useRef<string[]>(activePalette);
    const ambientModeRef = useRef<FireworksIntensity>(ambientMode);
    const onFlashRef = useRef(onFlash);
    const timeoutsRef = useRef<number[]>([]);
    const wasIdleRef = useRef<boolean>(true);

    useEffect(() => {
      paletteRef.current = activePalette;
    }, [activePalette]);

    useEffect(() => {
      ambientModeRef.current = ambientMode;
      if (ambientMode === "none") {
        autoTimerRef.current = 0;
        timeoutsRef.current.forEach((tid) => clearTimeout(tid));
        timeoutsRef.current = [];
        rocketsRef.current = [];
      }
    }, [ambientMode]);

    useEffect(() => {
      onFlashRef.current = onFlash;
    }, [onFlash]);

    const spawnRocketInternal = (
      palette: string[],
      xNorm?: number,
      forcedType?: ShellType
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const nx =
        typeof xNorm === "number" ? xNorm : 0.14 + Math.random() * 0.72;
      const x = nx * w;
      const targetY = (0.12 + Math.random() * 0.32) * h;
      const color =
        palette[Math.floor(Math.random() * palette.length)] || "#f5c451";
      const types: ShellType[] = [
        "peony",
        "chrysanthemum",
        "willow",
        "saturn",
        "crossette",
        "crown",
        "strobe",
      ];
      const shellType =
        forcedType || types[Math.floor(Math.random() * types.length)];

      // Scale launch velocity proportionally to viewport height so mobile & desktop match speed!
      const speedScale = Math.max(0.72, Math.min(1.15, h / 820));
      rocketsRef.current.push({
        x,
        y: h + 12,
        vx: (Math.random() - 0.5) * 1.9,
        vy: -(Math.random() * 4.0 + 11.2) * speedScale,
        targetY,
        color,
        palette,
        shellType,
        trail: [],
      });

      audioEngine.playLaunch(nx * 2 - 1);
    };

    useImperativeHandle(ref, () => ({
      spawnRocket(palette: string[], xNorm?: number) {
        spawnRocketInternal(palette, xNorm);
      },
      clearAll() {
        autoTimerRef.current = 0;
        timeoutsRef.current.forEach((tid) => clearTimeout(tid));
        timeoutsRef.current = [];
        rocketsRef.current = [];
      },
      triggerBurst(palette: string[], count = 5) {
        const capped = Math.min(count, 6);
        for (let i = 0; i < capped; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.18 +
                (i / Math.max(1, capped - 1)) * 0.64 +
                (Math.random() - 0.5) * 0.05
            );
          }, i * 190);
          timeoutsRef.current.push(tid);
        }
        autoTimerRef.current = Math.max(autoTimerRef.current, 100);
      },
      triggerFinale(palette: string[]) {
        for (let i = 0; i < 6; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.14 + i * 0.144,
              i % 2 === 0 ? "chrysanthemum" : "crossette"
            );
          }, i * 130);
          timeoutsRef.current.push(tid);
        }
        for (let i = 0; i < 7; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.16 + Math.random() * 0.68,
              i % 3 === 0 ? "willow" : i % 3 === 1 ? "saturn" : "strobe"
            );
          }, 960 + i * 170);
          timeoutsRef.current.push(tid);
        }
        autoTimerRef.current = Math.max(autoTimerRef.current, 200);
      },
      triggerGrandShow(palette: string[]) {
        const acts: { delay: number; x: number; type: ShellType }[] = [
          { delay: 0, x: 0.28, type: "saturn" },
          { delay: 200, x: 0.72, type: "saturn" },
          { delay: 480, x: 0.5, type: "crown" },
          { delay: 1150, x: 0.18, type: "crossette" },
          { delay: 1350, x: 0.38, type: "crossette" },
          { delay: 1550, x: 0.62, type: "crossette" },
          { delay: 1750, x: 0.82, type: "crossette" },
          { delay: 2600, x: 0.26, type: "willow" },
          { delay: 2820, x: 0.5, type: "willow" },
          { delay: 3040, x: 0.74, type: "willow" },
          { delay: 4100, x: 0.18, type: "chrysanthemum" },
          { delay: 4260, x: 0.38, type: "strobe" },
          { delay: 4420, x: 0.58, type: "crown" },
          { delay: 4580, x: 0.82, type: "chrysanthemum" },
          { delay: 5400, x: 0.25, type: "willow" },
          { delay: 5560, x: 0.5, type: "willow" },
          { delay: 5720, x: 0.75, type: "willow" },
        ];
        acts.forEach((a) => {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(palette, a.x, a.type);
          }, a.delay);
          timeoutsRef.current.push(tid);
        });
        autoTimerRef.current = Math.max(autoTimerRef.current, 260);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) return;

      const profile = getAdaptiveRenderProfile();
      const isLow = profile.tier === "low";
      const maxParticles = profile.maxFireworkParticles;
      const shellScale = profile.fireworkShellScale;

      const resize = () => {
        // Keep internal canvas resolution lean on high-DPI mobile screens for 60fps smoothness!
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      resize();
      window.addEventListener("resize", resize);

      const explodeRocket = (r: Rocket) => {
        const particles = particlesRef.current;
        const w = canvas.width || 1;
        const pan = (r.x / w) * 2 - 1;
        const hasCrackle =
          r.shellType === "strobe" ||
          r.shellType === "crossette" ||
          Math.random() > 0.65;

        audioEngine.playExplosion(
          pan,
          r.shellType === "willow" || r.shellType === "crown" ? 1.1 : 0.88,
          hasCrackle
        );
        onFlashRef.current?.(r.color, r.shellType === "willow" ? 7.8 : 5.2);

        glowsRef.current.push({
          x: r.x,
          y: r.y,
          radius: r.shellType === "willow" ? 135 : 100,
          color: r.color,
          alpha: isLow ? 0.28 : 0.48,
        });

        // Respect particle cap cleanly on low-resource devices
        if (particles.length >= maxParticles) return;

        const addParticle = (p: Particle) => {
          if (particles.length < maxParticles) {
            particles.push(p);
          }
        };

        if (r.shellType === "saturn") {
          const tilt = 0.4 + Math.random() * 0.3;
          [4.8, 2.9].forEach((speed, ringIdx) => {
            const count = Math.max(
              14,
              Math.round((ringIdx === 0 ? 46 : 24) * shellScale)
            );
            for (let i = 0; i < count; i++) {
              const ang = (Math.PI * 2 * i) / count;
              addParticle({
                x: r.x,
                y: r.y,
                px: r.x,
                py: r.y,
                vx: Math.cos(ang) * speed,
                vy: Math.sin(ang) * speed * tilt,
                alpha: 1,
                decay: 0.015 + Math.random() * 0.006,
                color:
                  ringIdx === 0
                    ? r.palette[i % r.palette.length] || r.color
                    : "#ffffff",
                size: ringIdx === 0 ? 2.4 : 1.9,
                gravity: 0.036,
                drag: 0.984,
                flicker: true,
              });
            }
          });
          return;
        }

        if (r.shellType === "crossette") {
          const count = Math.max(10, Math.round(14 * shellScale));
          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
            const speed = 4.6 + Math.random() * 1.3;
            addParticle({
              x: r.x,
              y: r.y,
              px: r.x,
              py: r.y,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              alpha: 1,
              decay: 0.025,
              color: r.palette[i % r.palette.length] || r.color,
              size: 2.6,
              gravity: 0.05,
              drag: 0.985,
              flicker: false,
              crossette: true,
            });
          }
          return;
        }

        if (r.shellType === "crown") {
          const count = Math.max(28, Math.round(70 * shellScale));
          for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count;
            const wave = 1 + 0.34 * Math.sin(ang * 6);
            const speed = 4.8 * wave + Math.random() * 0.5;
            addParticle({
              x: r.x,
              y: r.y,
              px: r.x,
              py: r.y,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              alpha: 1,
              decay: 0.013 + Math.random() * 0.006,
              color: i % 2 === 0 ? "#fde047" : r.color,
              size: 2.3,
              gravity: 0.048,
              drag: 0.982,
              flicker: true,
            });
          }
          return;
        }

        const isWillow = r.shellType === "willow";
        const isStrobe = r.shellType === "strobe";
        const baseCount = isWillow ? 76 : 62 + Math.floor(Math.random() * 20);
        const count = Math.max(24, Math.round(baseCount * shellScale));

        for (let i = 0; i < count; i++) {
          const angle =
            (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = isWillow
            ? Math.random() * 4.5 + 1.2
            : Math.random() * 5.8 + 1.5;
          addParticle({
            x: r.x,
            y: r.y,
            px: r.x,
            py: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: isWillow
              ? 0.0082 + Math.random() * 0.004
              : isStrobe
              ? 0.013 + Math.random() * 0.007
              : 0.014 + Math.random() * 0.009,
            color:
              isWillow && Math.random() > 0.25
                ? "#fde047"
                : Math.random() > 0.28
                ? r.palette[Math.floor(Math.random() * r.palette.length)]
                : r.color,
            size: isWillow ? 2.2 : 1.9 + Math.random() * 1.5,
            gravity: isWillow ? 0.08 : 0.052,
            drag: isWillow ? 0.978 : 0.984,
            flicker: isStrobe || Math.random() > 0.45,
            crackle: isStrobe && i % 5 === 0,
          });
        }
      };

      let rafId = 0;
      let lastTs = performance.now();
      let idleFadeFrames = 0;

      const tick = (nowTs = performance.now()) => {
        rafId = requestAnimationFrame(tick);
        const dt = Math.min(0.05, Math.max(0.001, (nowTs - lastTs) / 1000));
        lastTs = nowTs;
        if (document.visibilityState === "hidden") return;

        // Frame-rate independent physics step (1.0 = 60fps; 2.0 = 30fps -> NEVER slow-motion!)
        const step = dt * 60;
        const mode = ambientModeRef.current;

        // Spawn ambient fireworks based on mode
        if (mode !== "none") {
          if (autoTimerRef.current > 0) {
            autoTimerRef.current -= step;
            if (Math.random() < 0.042 * step) {
              spawnRocketInternal(paletteRef.current);
            }
          } else if (mode === "celebration" && Math.random() < 0.026 * step) {
            spawnRocketInternal(paletteRef.current);
          } else if (mode === "sparse" && Math.random() < 0.0018 * step) {
            spawnRocketInternal(paletteRef.current, undefined, "peony");
          }
        }

        const rockets = rocketsRef.current;
        const particles = particlesRef.current;
        const glows = glowsRef.current;

        const isEmpty =
          rockets.length === 0 && particles.length === 0 && glows.length === 0;

        // ZERO-IDLE GPU COST: stop redrawing canvas completely once trails fade out!
        if (isEmpty) {
          if (wasIdleRef.current) return;
          idleFadeFrames++;
          ctx.globalCompositeOperation = "destination-out";
          ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          if (idleFadeFrames > 14) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            wasIdleRef.current = true;
            idleFadeFrames = 0;
          }
          return;
        }

        wasIdleRef.current = false;
        idleFadeFrames = 0;

        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = isLow ? "rgba(0, 0, 0, 0.28)" : "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "lighter";

        // 1. Burst Flash Halos (ultra-fast translucent disc on low-tier mobile; radial gradient on desktop)
        for (let i = glows.length - 1; i >= 0; i--) {
          const g = glows[i];
          g.alpha *= Math.pow(0.86, step);
          g.radius *= Math.pow(1.03, step);
          if (g.alpha < 0.02) {
            glows.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = g.alpha;
          if (isLow) {
            ctx.fillStyle = g.color;
            ctx.beginPath();
            ctx.arc(g.x, g.y, g.radius * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const radGrad = ctx.createRadialGradient(
              g.x,
              g.y,
              4,
              g.x,
              g.y,
              g.radius
            );
            radGrad.addColorStop(0, g.color);
            radGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = radGrad;
            ctx.beginPath();
            ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // 2. Ascending Rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 6) r.trail.shift();

          r.x += r.vx * step;
          r.y += r.vy * step;
          r.vy += 0.09 * step;

          ctx.beginPath();
          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            if (t === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2.4;
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 3);

          if (r.y <= r.targetY || r.vy >= -0.4) {
            explodeRocket(r);
            rockets.splice(i, 1);
          }
        }

        // 3. Fast Delta-Time Pyrotechnic Particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.px = p.x;
          p.py = p.y;

          const dragPow = Math.pow(p.drag, step);
          p.x += p.vx * step;
          p.y += p.vy * step;
          p.vx *= dragPow;
          p.vy = p.vy * dragPow + p.gravity * step;
          p.alpha -= p.decay * step;

          if (p.alpha <= 0) {
            if (p.crossette && particles.length < maxParticles) {
              for (let c = 0; c < 4; c++) {
                const a = (Math.PI / 2) * c + Math.random() * 0.4;
                particles.push({
                  x: p.x,
                  y: p.y,
                  px: p.x,
                  py: p.y,
                  vx: Math.cos(a) * 2.8,
                  vy: Math.sin(a) * 2.8,
                  alpha: 0.95,
                  decay: 0.028,
                  color: "#ffffff",
                  size: 1.8,
                  gravity: 0.045,
                  drag: 0.98,
                  flicker: true,
                });
              }
            } else if (p.crackle && particles.length < maxParticles) {
              for (let c = 0; c < 3; c++) {
                const a = Math.random() * Math.PI * 2;
                particles.push({
                  x: p.x,
                  y: p.y,
                  px: p.x,
                  py: p.y,
                  vx: Math.cos(a) * 1.9,
                  vy: Math.sin(a) * 1.9,
                  alpha: 0.92,
                  decay: 0.045,
                  color: "#fef08a",
                  size: 1.6,
                  gravity: 0.03,
                  drag: 0.98,
                  flicker: true,
                });
              }
            }
            particles.splice(i, 1);
            continue;
          }

          const flickerAlpha =
            p.flicker && Math.random() > 0.7 ? p.alpha * 0.35 : p.alpha;
          ctx.globalAlpha = flickerAlpha;

          if (isLow) {
            // Fast 2-point streak + bright core rect (blazingly fast on mobile Safari/Android!)
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          } else {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1.2, p.size * 0.75);
            ctx.beginPath();
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();

            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      };
      rafId = requestAnimationFrame(tick);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        timeoutsRef.current.forEach((tid) => clearTimeout(tid));
        timeoutsRef.current = [];
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[15] h-[100dvh] w-screen"
      />
    );
  }
);

export default FireworksOverlay;
