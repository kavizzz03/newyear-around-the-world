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
  /**
   * "none" -> zero ambient fireworks (e.g. during 10->1 countdown or calm globe browsing)
   * "sparse" -> rare single gentle distant firework before midnight
   * "celebration" -> lively continuous celebration fireworks after New Year 2027 begins!
   */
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
  trail: { x: number; y: number }[];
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

    useEffect(() => {
      paletteRef.current = activePalette;
    }, [activePalette]);

    useEffect(() => {
      ambientModeRef.current = ambientMode;
      // Immediately pause scheduled rockets when switching to "none" (e.g., 10->1 countdown)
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
      const targetY = (0.1 + Math.random() * 0.34) * h;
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

      rocketsRef.current.push({
        x,
        y: h + 14,
        vx: (Math.random() - 0.5) * 2.1,
        vy: -(Math.random() * 4.4 + 11.0),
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
        for (let i = 0; i < count; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.18 +
                (i / Math.max(1, count - 1)) * 0.64 +
                (Math.random() - 0.5) * 0.05
            );
          }, i * 190);
          timeoutsRef.current.push(tid);
        }
        autoTimerRef.current = Math.max(autoTimerRef.current, 120);
      },
      triggerFinale(palette: string[]) {
        for (let i = 0; i < 8; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.12 + i * 0.108,
              i % 2 === 0 ? "chrysanthemum" : "crossette"
            );
          }, i * 110);
          timeoutsRef.current.push(tid);
        }
        for (let i = 0; i < 9; i++) {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(
              palette,
              0.15 + Math.random() * 0.7,
              i % 3 === 0 ? "willow" : i % 3 === 1 ? "saturn" : "strobe"
            );
          }, 950 + i * 140);
          timeoutsRef.current.push(tid);
        }
        autoTimerRef.current = Math.max(autoTimerRef.current, 260);
      },
      triggerGrandShow(palette: string[]) {
        const acts: { delay: number; x: number; type: ShellType }[] = [
          { delay: 0, x: 0.28, type: "saturn" },
          { delay: 180, x: 0.72, type: "saturn" },
          { delay: 450, x: 0.5, type: "crown" },
          { delay: 1100, x: 0.16, type: "crossette" },
          { delay: 1260, x: 0.33, type: "crossette" },
          { delay: 1420, x: 0.5, type: "crossette" },
          { delay: 1580, x: 0.67, type: "crossette" },
          { delay: 1740, x: 0.84, type: "crossette" },
          { delay: 2600, x: 0.25, type: "willow" },
          { delay: 2800, x: 0.5, type: "willow" },
          { delay: 3000, x: 0.75, type: "willow" },
          { delay: 4100, x: 0.15, type: "chrysanthemum" },
          { delay: 4200, x: 0.3, type: "strobe" },
          { delay: 4300, x: 0.45, type: "willow" },
          { delay: 4400, x: 0.55, type: "crown" },
          { delay: 4500, x: 0.7, type: "strobe" },
          { delay: 4600, x: 0.85, type: "chrysanthemum" },
          { delay: 5400, x: 0.22, type: "willow" },
          { delay: 5500, x: 0.5, type: "willow" },
          { delay: 5600, x: 0.78, type: "willow" },
        ];
        acts.forEach((a) => {
          const tid = window.setTimeout(() => {
            spawnRocketInternal(palette, a.x, a.type);
          }, a.delay);
          timeoutsRef.current.push(tid);
        });
        autoTimerRef.current = Math.max(autoTimerRef.current, 360);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const resize = () => {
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
          r.shellType === "willow" || r.shellType === "crown" ? 1.15 : 0.9,
          hasCrackle
        );
        onFlashRef.current?.(r.color, r.shellType === "willow" ? 8.2 : 5.5);

        glowsRef.current.push({
          x: r.x,
          y: r.y,
          radius: r.shellType === "willow" ? 160 : 120,
          color: r.color,
          alpha: 0.52,
        });

        if (r.shellType === "saturn") {
          const tilt = 0.38 + Math.random() * 0.35;
          [4.8, 2.9].forEach((speed, ringIdx) => {
            const count = ringIdx === 0 ? 54 : 30;
            for (let i = 0; i < count; i++) {
              const ang = (Math.PI * 2 * i) / count;
              particles.push({
                x: r.x,
                y: r.y,
                vx: Math.cos(ang) * speed,
                vy: Math.sin(ang) * speed * tilt,
                alpha: 1,
                decay: 0.013 + Math.random() * 0.006,
                color:
                  ringIdx === 0
                    ? r.palette[i % r.palette.length] || r.color
                    : "#ffffff",
                size: ringIdx === 0 ? 2.4 : 1.9,
                gravity: 0.036,
                drag: 0.984,
                flicker: true,
                trail: [],
              });
            }
          });
          return;
        }

        if (r.shellType === "crossette") {
          for (let i = 0; i < 16; i++) {
            const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.12;
            const speed = 4.6 + Math.random() * 1.4;
            particles.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              alpha: 1,
              decay: 0.024,
              color: r.palette[i % r.palette.length] || r.color,
              size: 2.7,
              gravity: 0.05,
              drag: 0.985,
              flicker: false,
              crossette: true,
              trail: [],
            });
          }
          return;
        }

        if (r.shellType === "crown") {
          for (let i = 0; i < 84; i++) {
            const ang = (Math.PI * 2 * i) / 84;
            const wave = 1 + 0.34 * Math.sin(ang * 6);
            const speed = 4.8 * wave + Math.random() * 0.6;
            particles.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(ang) * speed,
              vy: Math.sin(ang) * speed,
              alpha: 1,
              decay: 0.011 + Math.random() * 0.006,
              color: i % 2 === 0 ? "#fde047" : r.color,
              size: 2.3,
              gravity: 0.048,
              drag: 0.982,
              flicker: true,
              trail: [],
            });
          }
          return;
        }

        const isWillow = r.shellType === "willow";
        const isStrobe = r.shellType === "strobe";
        const count = isWillow ? 92 : 72 + Math.floor(Math.random() * 30);

        for (let i = 0; i < count; i++) {
          const angle =
            (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = isWillow
            ? Math.random() * 4.6 + 1.2
            : Math.random() * 6.0 + 1.5;
          particles.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: isWillow
              ? 0.0068 + Math.random() * 0.004
              : isStrobe
              ? 0.011 + Math.random() * 0.008
              : 0.012 + Math.random() * 0.01,
            color:
              isWillow && Math.random() > 0.25
                ? "#fde047"
                : Math.random() > 0.28
                ? r.palette[Math.floor(Math.random() * r.palette.length)]
                : r.color,
            size: isWillow ? 2.2 : 1.9 + Math.random() * 1.6,
            gravity: isWillow ? 0.08 : 0.052,
            drag: isWillow ? 0.978 : 0.984,
            flicker: isStrobe || Math.random() > 0.45,
            crackle: isStrobe && i % 4 === 0,
            trail: [],
          });
        }
      };

      const maxParticles = getAdaptiveRenderProfile().maxFireworkParticles;
      let rafId = 0;
      const tick = () => {
        rafId = requestAnimationFrame(tick);
        if (document.visibilityState === "hidden") return;

        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "lighter";

        const glows = glowsRef.current;
        for (let i = glows.length - 1; i >= 0; i--) {
          const g = glows[i];
          g.alpha *= 0.88;
          g.radius *= 1.03;
          if (g.alpha < 0.015) {
            glows.splice(i, 1);
            continue;
          }
          const radGrad = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, g.radius);
          radGrad.addColorStop(0, g.color);
          radGrad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = g.alpha;
          ctx.fillStyle = radGrad;
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        const rockets = rocketsRef.current;
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.088;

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
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -0.4) {
            explodeRocket(r);
            rockets.splice(i, 1);
          }
        }

        const particles = particlesRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            if (p.crossette && particles.length < maxParticles) {
              for (let c = 0; c < 4; c++) {
                const a = (Math.PI / 2) * c + Math.random() * 0.4;
                particles.push({
                  x: p.x,
                  y: p.y,
                  vx: Math.cos(a) * 2.8,
                  vy: Math.sin(a) * 2.8,
                  alpha: 0.95,
                  decay: 0.025,
                  color: "#ffffff",
                  size: 1.8,
                  gravity: 0.045,
                  drag: 0.98,
                  flicker: true,
                  trail: [],
                });
              }
            } else if (p.crackle && particles.length < maxParticles) {
              for (let c = 0; c < 4; c++) {
                const a = Math.random() * Math.PI * 2;
                particles.push({
                  x: p.x,
                  y: p.y,
                  vx: Math.cos(a) * 1.9,
                  vy: Math.sin(a) * 1.9,
                  alpha: 0.92,
                  decay: 0.042,
                  color: "#fef08a",
                  size: 1.6,
                  gravity: 0.03,
                  drag: 0.98,
                  flicker: true,
                  trail: [],
                });
              }
            }
            particles.splice(i, 1);
            continue;
          }

          const flickerAlpha =
            p.flicker && Math.random() > 0.68 ? p.alpha * 0.3 : p.alpha;
          ctx.globalAlpha = flickerAlpha;

          if (p.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(p.trail[0].x, p.trail[0].y);
            for (let t = 1; t < p.trail.length; t++) {
              ctx.lineTo(p.trail[t].x, p.trail[t].y);
            }
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1.1, p.size * 0.7);
            ctx.stroke();
          }

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Ambient fireworks rules:
        // - "none": ZERO rockets (during 10->1 countdown or calm pre-NY globe)
        // - "sparse": very rare single distant firework (~1 every 10-12s before midnight in 3D view)
        // - "celebration": rich full fireworks show once 2027 begins!
        const mode = ambientModeRef.current;
        if (mode !== "none") {
          if (autoTimerRef.current > 0) {
            autoTimerRef.current--;
            if (Math.random() < 0.048) {
              spawnRocketInternal(paletteRef.current);
            }
          } else if (mode === "celebration" && Math.random() < 0.03) {
            spawnRocketInternal(paletteRef.current);
          } else if (mode === "sparse" && Math.random() < 0.0018) {
            spawnRocketInternal(paletteRef.current, undefined, "peony");
          }
        }
      };
      tick();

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
        className="pointer-events-none fixed inset-0 z-[15] h-screen w-screen"
      />
    );
  }
);

export default FireworksOverlay;
