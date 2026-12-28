"use client";

import React from "react";
import { CelebrationLocation } from "@/lib/locations";

interface MidnightCountdownOverlayProps {
  /** Integer 10..1 during the final 10 seconds, 0 during the celebration banner, or null when idle */
  secondsLeft: number | null;
  location: CelebrationLocation | null;
}

export default function MidnightCountdownOverlay({
  secondsLeft,
  location,
}: MidnightCountdownOverlayProps) {
  if (secondsLeft === null || !location) return null;

  const isMidnight = secondsLeft === 0;
  const isFinalThree = secondsLeft > 0 && secondsLeft <= 3;

  return (
    <div className="pointer-events-none fixed inset-0 z-[28] flex items-center justify-center px-4">
      {isMidnight ? (
        <div
          key="midnight-2027"
          className="animate-countdown-pop flex flex-col items-center text-center"
        >
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-slate-950/70 px-4 py-1.5 text-xs font-semibold tracking-[0.22em] text-amber-200 uppercase backdrop-blur-md">
            <span>{location.flag}</span>
            <span>{location.city} • {location.country}</span>
          </div>
          <h2 className="bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text font-display text-5xl font-bold tracking-tight text-transparent drop-shadow-[0_0_38px_rgba(251,191,36,0.75)] sm:text-7xl md:text-8xl">
            HAPPY 2027!
          </h2>
          <p className="mt-2 font-display text-sm font-medium tracking-widest text-slate-200 uppercase drop-shadow sm:text-base">
            Welcome to the New Year • {location.landmark}
          </p>
        </div>
      ) : (
        <div
          key={`tick-${secondsLeft}`}
          className="animate-countdown-pop relative flex flex-col items-center justify-center text-center"
        >
          {/* Expanding luminous champagne-gold ring */}
          <div
            className={`absolute h-52 w-52 rounded-full border-2 sm:h-64 sm:w-64 ${
              isFinalThree
                ? "border-amber-300/80 shadow-[0_0_60px_rgba(251,191,36,0.55)]"
                : "border-sky-300/50 shadow-[0_0_45px_rgba(56,189,248,0.35)]"
            } animate-ping`}
            style={{ animationDuration: "1s" }}
          />
          <div className="mb-1 rounded-full border border-white/15 bg-slate-950/65 px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-amber-200 uppercase backdrop-blur-md">
            {location.flag} {location.city} • Final Countdown
          </div>
          <div
            className={`font-display text-[8.5rem] leading-none font-bold sm:text-[11rem] ${
              isFinalThree
                ? "bg-gradient-to-b from-white via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_44px_rgba(251,191,36,0.85)]"
                : "bg-gradient-to-b from-white via-sky-100 to-sky-300 bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(56,189,248,0.65)]"
            }`}
          >
            {secondsLeft}
          </div>
        </div>
      )}
    </div>
  );
}
