/**
 * Cross-Device Adaptive Performance Profile
 * Reliably detects iOS, Android, low-RAM laptops, tablets, and desktops so
 * 100% of every feature runs smoothly on ANY OS with minimal GPU/CPU/RAM usage.
 */

export type PerformanceTier = "low" | "medium" | "high";

export interface RenderProfile {
  tier: PerformanceTier;
  isMobile: boolean;
  maxPixelRatio: number;
  earthTextureWidth: number;
  earthTextureHeight: number;
  sphereSegments: number;
  starCount: number;
  useBloom: boolean;
  maxFireworkParticles: number;
  fireworkShellScale: number;
  waterSegments: number;
  confettiCount: number;
}

export function getAdaptiveRenderProfile(): RenderProfile {
  if (typeof window === "undefined") {
    return {
      tier: "medium",
      isMobile: false,
      maxPixelRatio: 1.5,
      earthTextureWidth: 2048,
      earthTextureHeight: 1024,
      sphereSegments: 56,
      starCount: 1600,
      useBloom: true,
      maxFireworkParticles: 900,
      fireworkShellScale: 0.85,
      waterSegments: 28,
      confettiCount: 300,
    };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 4;
  const memoryGb = nav.deviceMemory ?? 4;
  const ua = navigator.userAgent || "";
  const isTouchMobile =
    /Mobi|Android|iPhone|iPad|iPod/i.test(ua) ||
    window.innerWidth < 820 ||
    (window.matchMedia?.("(pointer: coarse)")?.matches ?? false);
  const prefersReducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  // Mobile phones, iOS/Android, low-memory or 2-core devices:
  // Zero expensive multi-pass Bloom FBOs, fast 1024x512 / 1536x768 textures, capped DPR
  if (isTouchMobile || prefersReducedMotion || memoryGb <= 2 || cores <= 2) {
    return {
      tier: "low",
      isMobile: isTouchMobile,
      maxPixelRatio: 1.15,
      earthTextureWidth: 1536,
      earthTextureHeight: 768,
      sphereSegments: 42,
      starCount: 800,
      useBloom: false,
      maxFireworkParticles: 360,
      fireworkShellScale: 0.58,
      waterSegments: 18,
      confettiCount: 160,
    };
  }

  // Standard laptops & integrated GPUs
  if (memoryGb <= 4 || cores <= 4) {
    return {
      tier: "medium",
      isMobile: false,
      maxPixelRatio: 1.4,
      earthTextureWidth: 2048,
      earthTextureHeight: 1024,
      sphereSegments: 56,
      starCount: 1500,
      useBloom: true,
      maxFireworkParticles: 850,
      fireworkShellScale: 0.85,
      waterSegments: 28,
      confettiCount: 320,
    };
  }

  // Modern desktops & high-spec laptops
  return {
    tier: "high",
    isMobile: false,
    maxPixelRatio: 1.65,
    earthTextureWidth: 3072,
    earthTextureHeight: 1536,
    sphereSegments: 72,
    starCount: 2200,
    useBloom: true,
    maxFireworkParticles: 1400,
    fireworkShellScale: 1.0,
    waterSegments: 40,
    confettiCount: 520,
  };
}
