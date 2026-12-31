"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Bell,
  Building2,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Globe2,
  Mail,
  Menu,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  CelebrationLocation,
  LOCATIONS,
  REGION_FILTERS,
  RegionFilter,
  TARGET_2027_UTC,
  WAVE_END_UTC,
  WAVE_START_UTC,
  formatCountdown,
  formatLocalTime,
  formatUtcOffset,
  getCityDiffMs,
} from "@/lib/locations";
import { REGIONAL_TRACKS, audioEngine } from "@/lib/audioEngine";
import type { CompanionAction } from "@/lib/companionGuide";
import type { AvatarSelection } from "@/components/Avatar3DCanvas";
import FireworksOverlay, {
  FireworksHandle,
  FireworksIntensity,
} from "@/components/FireworksOverlay";
import MidnightCountdownOverlay from "@/components/MidnightCountdownOverlay";
import KavizzHost, { HostPhase } from "@/components/KavizzHost";
import PostcardStudioModal from "@/components/PostcardStudioModal";
import type {
  CameraPreset,
  LandmarkStageHandle,
} from "@/components/LandmarkStage3D";

const WorldGlobe3D = dynamic(() => import("@/components/WorldGlobe3D"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-[1] flex items-center justify-center bg-[#040814]">
      <div className="flex flex-col items-center gap-3 px-4 text-center">
        <div className="h-11 w-11 animate-spin rounded-full border-2 border-sky-400/20 border-t-amber-300" />
        <p className="font-display text-sm tracking-wide text-slate-300">
          Loading Natural Earth 3D Globe &amp; Road Networks...
        </p>
      </div>
    </div>
  ),
});

const LandmarkStage3D = dynamic(() => import("@/components/LandmarkStage3D"), {
  ssr: false,
});

const SHOWCASE_3D_IDS = [
  "colombo",
  "dubai",
  "india",
  "sydney",
  "nyc",
  "london",
  "paris",
  "tokyo",
  "singapore",
  "rio",
];

const WAVE_MILESTONES = [
  { label: "Auckland", offset: 13 },
  { label: "Sydney", offset: 11 },
  { label: "Tokyo", offset: 9 },
  { label: "Colombo", offset: 5.5 },
  { label: "Dubai", offset: 4 },
  { label: "London", offset: 0 },
  { label: "NYC", offset: -5 },
  { label: "LA", offset: -8 },
];

type DetailTab = "highlights" | "traditions" | "nearby";

export default function CelebrationPlatform() {
  const [liveUtcMs, setLiveUtcMs] = useState<number | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isWavePlaying, setIsWavePlaying] = useState(false);
  const [wavePct, setWavePct] = useState(0);

  const [selectedLocation, setSelectedLocation] =
    useState<CelebrationLocation | null>(null);
  const [focusRequestId, setFocusRequestId] = useState(0);
  const [isLandmarkView, setIsLandmarkView] = useState(false);
  const [cinemaCleanMode, setCinemaCleanMode] = useState(false);
  const [autoOrbitLandmark, setAutoOrbitLandmark] = useState(true);
  const [activeCameraPreset, setActiveCameraPreset] =
    useState<CameraPreset>("hero");

  // 3D Kavizz & Maya Host + Postcard Studio states
  const [hostPhase, setHostPhase] = useState<HostPhase>("welcome");
  const [avatarSelection, setAvatarSelection] =
    useState<AvatarSelection>("both");
  const [postcardOpen, setPostcardOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [fireworksReactPulse, setFireworksReactPulse] = useState(false);

  // 10 -> 1 Midnight Countdown State (ZERO fireworks during 10..1, grand show at 0!)
  const [manualCountdownSec, setManualCountdownSec] = useState<number | null>(
    null
  );
  const [countdownCity, setCountdownCity] =
    useState<CelebrationLocation | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>("highlights");
  const [only3DStages, setOnly3DStages] = useState(false);
  const [activeRegion, setActiveRegion] = useState<RegionFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const fireworksRef = useRef<FireworksHandle | null>(null);
  const landmarkRef = useRef<LandmarkStageHandle | null>(null);
  const celebratedIdsRef = useRef<Set<string>>(new Set());
  const lastLiveTickRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const bannerClearTimerRef = useRef<number | null>(null);
  const reactPulseTimerRef = useRef<number | null>(null);

  const custom3DLocations = useMemo(
    () => LOCATIONS.filter((l) => l.hasCustom3D),
    []
  );

  const showcaseLocations = useMemo(
    () =>
      SHOWCASE_3D_IDS.map((id) => LOCATIONS.find((l) => l.id === id)).filter(
        (l): l is CelebrationLocation => Boolean(l)
      ),
    []
  );

  const nowUtcMs = useMemo(() => {
    if (isSimulating) {
      return WAVE_START_UTC + (wavePct / 100) * (WAVE_END_UTC - WAVE_START_UTC);
    }
    return liveUtcMs ?? TARGET_2027_UTC - 3 * 86400000;
  }, [isSimulating, wavePct, liveUtcMs]);

  const triggerPartnerFireworksReaction = useCallback(() => {
    if (reactPulseTimerRef.current) clearTimeout(reactPulseTimerRef.current);
    setFireworksReactPulse(true);
    reactPulseTimerRef.current = window.setTimeout(() => {
      setFireworksReactPulse(false);
    }, 12500);
  }, []);

  // Live clock tick every 1s
  useEffect(() => {
    const initId = window.setTimeout(() => {
      setLiveUtcMs(Date.now());
    }, 0);
    const id = window.setInterval(() => {
      setLiveUtcMs(Date.now());
    }, 1000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  // Sync Regional Background Music whenever the active city changes
  useEffect(() => {
    if (selectedLocation) {
      audioEngine.setRegion(selectedLocation.region);
    }
  }, [selectedLocation]);

  // Read shareable URL params (?city=colombo&view=landmark) or initialize desktop layout cleanly
  useEffect(() => {
    const tid = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const cityParam = params.get("city");
      const viewParam = params.get("view");
      const isDesktop = window.innerWidth >= 1024;

      if (cityParam) {
        const match = LOCATIONS.find((l) => l.id === cityParam.toLowerCase());
        if (match) {
          setSelectedLocation(match);
          setFocusRequestId((n) => n + 1);
          if (viewParam === "landmark") {
            setIsLandmarkView(true);
            setSidebarOpen(false);
            setDetailOpen(false);
          } else {
            setSidebarOpen(isDesktop);
            setDetailOpen(true);
          }
          return;
        }
      }

      const colombo =
        LOCATIONS.find((l) => l.id === "colombo") || LOCATIONS[0];
      setSelectedLocation(colombo);
      if (isDesktop) {
        setSidebarOpen(true);
        setDetailOpen(true);
      }
    }, 0);
    return () => clearTimeout(tid);
  }, []);

  // Auto-play Wave Simulator
  useEffect(() => {
    if (!isWavePlaying) return;
    const interval = window.setInterval(() => {
      setWavePct((prev) => {
        if (prev >= 100) {
          setIsWavePlaying(false);
          return 100;
        }
        return Math.min(100, prev + 0.32);
      });
    }, 80);
    return () => clearInterval(interval);
  }, [isWavePlaying]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (bannerClearTimerRef.current) clearTimeout(bannerClearTimerRef.current);
      if (reactPulseTimerRef.current) clearTimeout(reactPulseTimerRef.current);
    };
  }, []);

  const { nextCity, nextCityDiff, reachedCount } = useMemo(() => {
    let next: CelebrationLocation | null = null;
    let minDiff = Infinity;
    let reached = 0;

    for (const loc of LOCATIONS) {
      const diff = getCityDiffMs(loc, nowUtcMs);
      if (diff <= 0) {
        reached++;
      } else if (diff < minDiff) {
        minDiff = diff;
        next = loc;
      }
    }
    return { nextCity: next, nextCityDiff: minDiff, reachedCount: reached };
  }, [nowUtcMs]);

  const liveFinalCountdown = useMemo<{
    sec: number | null;
    loc: CelebrationLocation | null;
  }>(() => {
    if (liveUtcMs === null || isSimulating) return { sec: null, loc: null };
    const focus = selectedLocation || nextCity;
    if (!focus) return { sec: null, loc: null };
    const diff = getCityDiffMs(focus, nowUtcMs);
    if (diff > 0 && diff <= 10500) {
      return { sec: Math.ceil(diff / 1000), loc: focus };
    }
    if (diff <= 0 && diff > -5000) {
      return { sec: 0, loc: focus };
    }
    return { sec: null, loc: null };
  }, [liveUtcMs, isSimulating, selectedLocation, nextCity, nowUtcMs]);

  const overlaySec =
    manualCountdownSec !== null ? manualCountdownSec : liveFinalCountdown.sec;
  const overlayLoc =
    manualCountdownSec !== null ? countdownCity : liveFinalCountdown.loc;

  const isFinalTenSeconds = overlaySec !== null && overlaySec > 0;

  useEffect(() => {
    audioEngine.setCountdownDucking(isFinalTenSeconds);
    if (isFinalTenSeconds) {
      fireworksRef.current?.clearAll();
    }
  }, [isFinalTenSeconds]);

  useEffect(() => {
    const sec = liveFinalCountdown.sec;
    if (sec === null || manualCountdownSec !== null) {
      lastLiveTickRef.current = null;
      return;
    }
    if (sec !== lastLiveTickRef.current) {
      lastLiveTickRef.current = sec;
      if (sec > 0 && sec <= 10) {
        audioEngine.playCountdownTick(sec);
      } else if (sec === 0 && liveFinalCountdown.loc) {
        audioEngine.playMidnightFanfare();
        fireworksRef.current?.triggerGrandShow(liveFinalCountdown.loc.palette);
      }
    }
  }, [liveFinalCountdown, manualCountdownSec]);

  useEffect(() => {
    if (liveUtcMs === null || isFinalTenSeconds) return;
    for (const loc of LOCATIONS) {
      const diff = getCityDiffMs(loc, nowUtcMs);
      if (diff <= 0 && !celebratedIdsRef.current.has(loc.id)) {
        celebratedIdsRef.current.add(loc.id);
        fireworksRef.current?.triggerBurst(loc.palette, 6);
        if (loc.hasBellChime && audioEnabled) {
          audioEngine.playBellChime(loc.id === "london" ? 196 : 220);
        }
      } else if (diff > 0 && celebratedIdsRef.current.has(loc.id)) {
        celebratedIdsRef.current.delete(loc.id);
      }
    }
  }, [nowUtcMs, liveUtcMs, audioEnabled, isFinalTenSeconds]);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LOCATIONS.filter((loc) => {
      if (only3DStages && !loc.hasCustom3D) return false;
      const matchesRegion =
        activeRegion === "All" || loc.region === activeRegion;
      const matchesSearch =
        !q ||
        loc.city.toLowerCase().includes(q) ||
        loc.country.toLowerCase().includes(q) ||
        loc.landmark.toLowerCase().includes(q) ||
        (loc.others && loc.others.toLowerCase().includes(q));
      return matchesRegion && matchesSearch;
    });
  }, [activeRegion, searchQuery, only3DStages]);

  const handleSelectLocation = useCallback(
    (loc: CelebrationLocation, flyTo = true) => {
      setSelectedLocation(loc);
      setDetailOpen(true);
      setDetailTab("highlights");
      // On mobile, close the locations drawer automatically so it never overlaps the detail sheet!
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
      if (flyTo) {
        setFocusRequestId((n) => n + 1);
        const diff = getCityDiffMs(loc, nowUtcMs);
        if (diff <= 0) {
          fireworksRef.current?.triggerBurst(loc.palette, 4);
        }
      }
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("city", loc.id);
        url.searchParams.delete("view");
        window.history.replaceState({}, "", url.toString());
      }
    },
    [nowUtcMs]
  );

  const handleEnterLandmarkView = useCallback(
    (loc: CelebrationLocation) => {
      setSelectedLocation(loc);
      setIsLandmarkView(true);
      setCinemaCleanMode(false);
      setSidebarOpen(false);
      setDetailOpen(false);
      setActiveCameraPreset("hero");

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("city", loc.id);
        url.searchParams.set("view", "landmark");
        window.history.replaceState({}, "", url.toString());
      }

      const diff = getCityDiffMs(loc, nowUtcMs);
      window.setTimeout(() => {
        if (diff <= 0) {
          fireworksRef.current?.triggerFinale(loc.palette);
          triggerPartnerFireworksReaction();
          if (loc.hasBellChime) {
            audioEngine.playBellChime(loc.id === "london" ? 196 : 220);
          }
        }
      }, 260);
    },
    [nowUtcMs, triggerPartnerFireworksReaction]
  );

  const handleCycle3DLandmark = useCallback(
    (dir: -1 | 1) => {
      const list = custom3DLocations;
      if (list.length === 0) return;
      const curIdx = selectedLocation
        ? list.findIndex((l) => l.id === selectedLocation.id)
        : 0;
      const nextIdx =
        ((curIdx === -1 ? 0 : curIdx) + dir + list.length) % list.length;
      handleEnterLandmarkView(list[nextIdx]);
    },
    [custom3DLocations, selectedLocation, handleEnterLandmarkView]
  );

  const handleExitLandmarkView = useCallback(() => {
    setIsLandmarkView(false);
    setCinemaCleanMode(false);
    setDetailOpen(true);
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
      const url = new URL(window.location.href);
      url.searchParams.delete("view");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  const handleJumpWaveOffset = useCallback((utcOffset: number) => {
    const cityMidnightUtc = TARGET_2027_UTC - utcOffset * 3600000;
    const pct =
      ((cityMidnightUtc + 1000 - WAVE_START_UTC) /
        (WAVE_END_UTC - WAVE_START_UTC)) *
      100;
    setIsWavePlaying(false);
    setIsSimulating(true);
    setWavePct(Math.max(0, Math.min(100, pct)));
  }, []);

  const handleStartTenSecondCountdown = useCallback(
    (loc: CelebrationLocation) => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (bannerClearTimerRef.current) clearTimeout(bannerClearTimerRef.current);

      fireworksRef.current?.clearAll();

      if (!audioEngine.isSfxEnabled()) {
        audioEngine.setRegion(loc.region);
        audioEngine.setAudioEnabled(true);
        setAudioEnabled(true);
      } else {
        audioEngine.setRegion(loc.region);
      }

      setCountdownCity(loc);
      let current = 10;
      setManualCountdownSec(current);
      audioEngine.playCountdownTick(current);

      countdownTimerRef.current = window.setInterval(() => {
        current -= 1;
        if (current > 0) {
          setManualCountdownSec(current);
          audioEngine.playCountdownTick(current);
        } else {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          setManualCountdownSec(0);
          handleJumpWaveOffset(loc.utcOffset);
          audioEngine.playMidnightFanfare();
          fireworksRef.current?.triggerGrandShow(loc.palette);
          landmarkRef.current?.triggerFlash(loc.palette[0] || "#f5c451", 9.5);
          triggerPartnerFireworksReaction();
          if (loc.hasBellChime) {
            audioEngine.playBellChime(loc.id === "london" ? 196 : 220);
            landmarkRef.current?.triggerBellWave();
          }
          bannerClearTimerRef.current = window.setTimeout(() => {
            setManualCountdownSec(null);
            setCountdownCity(null);
          }, 5400);
        }
      }, 1000);
    },
    [handleJumpWaveOffset, triggerPartnerFireworksReaction]
  );

  const handleResetLive = useCallback(() => {
    setIsWavePlaying(false);
    setIsSimulating(false);
    setWavePct(0);
    celebratedIdsRef.current.clear();
  }, []);

  const handleToggleAudio = useCallback(() => {
    const targetRegion = selectedLocation?.region ?? "Sri Lanka & India";
    audioEngine.setRegion(targetRegion);
    const next = audioEngine.setAudioEnabled(!audioEnabled);
    setAudioEnabled(next);
  }, [audioEnabled, selectedLocation]);

  const handleStartWithAvatar = useCallback(
    (sel: AvatarSelection) => {
      setAvatarSelection(sel);
      setHostPhase("companion");
      const target =
        selectedLocation ||
        LOCATIONS.find((l) => l.id === "colombo") ||
        LOCATIONS[0];
      setSelectedLocation(target);
      if (typeof window !== "undefined" && window.innerWidth >= 1024) {
        setDetailOpen(true);
      }
      setFocusRequestId((n) => n + 1);
      audioEngine.setRegion(target.region);
      audioEngine.setAudioEnabled(true);
      setAudioEnabled(true);
    },
    [selectedLocation]
  );

  const handleCompanionAction = useCallback(
    (action: CompanionAction) => {
      const target =
        selectedLocation ||
        LOCATIONS.find((l) => l.id === "colombo") ||
        LOCATIONS[0];

      if (action.type === "open_postcard") {
        setHostPhase((p) => (p === "goodbye" ? "companion" : p));
        setPostcardOpen(true);
      } else if (action.type === "enter_3d") {
        handleEnterLandmarkView(target);
      } else if (action.type === "start_countdown") {
        handleStartTenSecondCountdown(target);
      } else if (action.type === "toggle_music") {
        handleToggleAudio();
      } else if (action.type === "play_wave") {
        setIsLandmarkView(false);
        setIsSimulating(true);
        setIsWavePlaying(true);
      } else if (action.type === "fly_city") {
        const dest = LOCATIONS.find((l) => l.id === action.cityId);
        if (dest) {
          if (isLandmarkView) handleEnterLandmarkView(dest);
          else handleSelectLocation(dest, true);
        }
      } else if (action.type === "hide_avatar") {
        setHostPhase("deactivated");
      } else if (action.type === "say_goodbye") {
        setHostPhase("goodbye");
      }
    },
    [
      selectedLocation,
      isLandmarkView,
      handleEnterLandmarkView,
      handleSelectLocation,
      handleStartTenSecondCountdown,
      handleToggleAudio,
    ]
  );

  const handleCopyShareLink = useCallback(() => {
    if (!selectedLocation || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("city", selectedLocation.id);
    if (isLandmarkView) url.searchParams.set("view", "landmark");
    else url.searchParams.delete("view");
    navigator.clipboard?.writeText(url.toString()).catch(() => {});
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2000);
  }, [selectedLocation, isLandmarkView]);

  const handleFireworkFlash = useCallback(
    (hexColor: string, intensity: number) => {
      landmarkRef.current?.triggerFlash(hexColor, intensity);
    },
    []
  );

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    setActiveCameraPreset(preset);
    landmarkRef.current?.setCameraPreset(preset);
  }, []);

  const simUtcOffset = Math.round((TARGET_2027_UTC - nowUtcMs) / 3600000);
  const selectedDiff = selectedLocation
    ? getCityDiffMs(selectedLocation, nowUtcMs)
    : 0;
  const activeRegionKey = selectedLocation?.region ?? "Sri Lanka & India";
  const currentTrack = REGIONAL_TRACKS[activeRegionKey];

  const ambientFireworksMode: FireworksIntensity = useMemo(() => {
    if (isFinalTenSeconds) return "none";
    if (overlaySec === 0) return "celebration";
    if (isLandmarkView) {
      return selectedDiff <= 0 ? "celebration" : "sparse";
    }
    return "none";
  }, [isFinalTenSeconds, overlaySec, isLandmarkView, selectedDiff]);

  const activeLocationSafe =
    selectedLocation ||
    LOCATIONS.find((l) => l.id === "colombo") ||
    LOCATIONS[0];

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden select-none">
      {/* 1 & 2. Single Active Main WebGL Context (Defer mount during Open Screen & pause under modals for zero mobile lag!) */}
      {hostPhase !== "welcome" &&
        (!isLandmarkView ? (
          <div className="touch-none">
            <WorldGlobe3D
              visible
              paused={hostPhase === "goodbye" || postcardOpen || aiModalOpen}
              nowUtcMs={nowUtcMs}
              selectedLocation={selectedLocation}
              focusRequestId={focusRequestId}
              nextCityId={nextCity?.id ?? null}
              onSelectLocation={(loc) => handleSelectLocation(loc, true)}
            />
          </div>
        ) : (
          <div className="touch-none">
            <LandmarkStage3D
              ref={landmarkRef}
              visible
              paused={hostPhase === "goodbye" || postcardOpen || aiModalOpen}
              location={selectedLocation}
              autoOrbit={autoOrbitLandmark}
            />
          </div>
        ))}

      {/* 3. Synchronized Fireworks Overlay */}
      <FireworksOverlay
        ref={fireworksRef}
        activePalette={
          selectedLocation?.palette ?? [
            "#f5c451",
            "#38bdf8",
            "#e879f9",
            "#34d399",
          ]
        }
        ambientMode={ambientFireworksMode}
        onFlash={handleFireworkFlash}
      />

      {/* 4. Broadcast 10 -> 1 Midnight Countdown & HAPPY 2027! Climax Overlay */}
      <MidnightCountdownOverlay
        secondsLeft={overlaySec}
        location={overlayLoc}
      />

      {/* 5. Full-Body 3D Kavizz & Maya Voice Host System */}
      <KavizzHost
        phase={hostPhase}
        selection={avatarSelection}
        nowUtcMs={nowUtcMs}
        activeLocation={activeLocationSafe}
        isFireworksCelebrating={fireworksReactPulse || overlaySec === 0}
        onChangeSelection={setAvatarSelection}
        onStartWithAvatar={handleStartWithAvatar}
        onDeactivateAvatar={() => setHostPhase("deactivated")}
        onSayGoodbye={() => setHostPhase("goodbye")}
        onResumeTour={() => setHostPhase("companion")}
        onCompanionAction={handleCompanionAction}
        onModalOpenChange={setAiModalOpen}
      />

      {/* 6. Trilingual (Sinhala / Tamil / English) WhatsApp Postcard Studio */}
      <PostcardStudioModal
        open={postcardOpen}
        location={activeLocationSafe}
        onClose={() => setPostcardOpen(false)}
      />

      {/* =====================================================================
          IMMERSIVE 3D LANDMARK VIEW HUD (Mobile + Desktop Responsive)
      ===================================================================== */}
      {isLandmarkView && selectedLocation && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5">
          {/* Top Bar */}
          <div className="pointer-events-auto flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleExitLandmarkView}
                className="glass flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white transition hover:border-amber-300/60 hover:text-amber-200 sm:px-4 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Globe</span>
              </button>

              <button
                onClick={() => setCinemaCleanMode((c) => !c)}
                className={`glass flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                  cinemaCleanMode
                    ? "border-sky-400/60 text-sky-300"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                {cinemaCleanMode ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {cinemaCleanMode ? "Show UI" : "Clean View"}
                </span>
              </button>

              {!cinemaCleanMode && (
                <>
                  <button
                    onClick={handleToggleAudio}
                    className={`glass flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                      audioEnabled
                        ? "border-amber-300/50 text-amber-200"
                        : "text-slate-300 hover:text-white"
                    }`}
                    title={`Calm Regional Music: ${currentTrack.title}`}
                  >
                    {audioEnabled ? (
                      <Volume2 className="h-4 w-4 text-amber-300" />
                    ) : (
                      <VolumeX className="h-4 w-4" />
                    )}
                    <span className="hidden md:inline">
                      {audioEnabled ? currentTrack.title : "Music"}
                    </span>
                  </button>

                  <button
                    onClick={() => setPostcardOpen(true)}
                    className="glass flex items-center gap-1.5 rounded-full border-emerald-400/40 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/15"
                    title="2027 WhatsApp Postcard"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Postcard</span>
                  </button>

                  <button
                    onClick={handleCopyShareLink}
                    className="glass flex items-center gap-1 rounded-full p-2 text-slate-200 transition hover:text-sky-300"
                    title="Copy Share Link"
                  >
                    {copiedShare ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                  </button>
                </>
              )}
            </div>

            {!cinemaCleanMode && (
              <div className="glass-gold flex w-full items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2 sm:w-auto sm:justify-start sm:px-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="text-xl leading-none sm:text-2xl">
                    {selectedLocation.flag}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="truncate font-display text-xs font-bold text-white sm:text-base">
                        {selectedLocation.city}
                      </h2>
                      <span className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-sky-300 sm:text-[10px]">
                        {formatUtcOffset(selectedLocation.utcOffset)}
                      </span>
                    </div>
                    <div className="truncate text-[10px] text-slate-300 sm:text-[11px]">
                      {selectedLocation.landmark}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 border-l border-white/15 pl-2.5 text-right">
                  <div className="font-mono text-xs font-bold text-amber-300 sm:text-sm">
                    {selectedDiff <= 0
                      ? "🎉 2027"
                      : formatCountdown(selectedDiff)}
                  </div>
                  <div className="hidden font-mono text-[10px] text-slate-400 sm:block">
                    {liveUtcMs !== null
                      ? formatLocalTime(selectedLocation, nowUtcMs)
                      : "--:--:--"}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Director Dock */}
          {!cinemaCleanMode && (
            <div className="pointer-events-auto mx-auto flex w-full max-w-4xl flex-col gap-2">
              <div className="no-scrollbar flex items-center justify-start gap-1.5 overflow-x-auto pb-0.5 sm:justify-center">
                {showcaseLocations.map((loc) => {
                  const active = loc.id === selectedLocation.id;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => handleEnterLandmarkView(loc)}
                      className={`glass flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        active
                          ? "border-amber-300/70 bg-amber-300/18 text-amber-200"
                          : "text-slate-200 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <span>{loc.flag}</span>
                      <span>{loc.city.split(" & ")[0]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCycle3DLandmark(-1)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200 transition hover:bg-white/20"
                    title="Previous 3D Location"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleCycle3DLandmark(1)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200 transition hover:bg-white/20"
                    title="Next 3D Location"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
                  <Camera className="hidden h-3.5 w-3.5 text-sky-300 sm:block" />
                  {(["hero", "waterfront", "aerial"] as CameraPreset[]).map(
                    (preset) => (
                      <button
                        key={preset}
                        onClick={() => handleCameraPreset(preset)}
                        className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold capitalize transition sm:px-2.5 sm:text-[11px] ${
                          activeCameraPreset === preset
                            ? "bg-sky-400 text-slate-950"
                            : "bg-white/8 text-slate-200 hover:bg-white/16"
                        }`}
                      >
                        {preset === "waterfront" ? "Low" : preset}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => setAutoOrbitLandmark((v) => !v)}
                    className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold transition sm:px-2.5 sm:text-[11px] ${
                      autoOrbitLandmark
                        ? "bg-amber-300/20 text-amber-200"
                        : "bg-white/8 text-slate-300 hover:bg-white/16"
                    }`}
                  >
                    {autoOrbitLandmark ? "Orbit" : "Static"}
                  </button>
                </div>

                <div className="flex flex-1 items-center justify-end gap-1.5 sm:flex-none sm:gap-2">
                  {selectedLocation.hasBellChime && (
                    <button
                      onClick={() => {
                        if (!audioEnabled) {
                          audioEngine.setAudioEnabled(true);
                          setAudioEnabled(true);
                        }
                        audioEngine.playBellChime(
                          selectedLocation.id === "london" ? 196 : 220
                        );
                        landmarkRef.current?.triggerBellWave();
                      }}
                      className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 text-xs font-semibold text-amber-200 transition hover:border-amber-300/50"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Bell</span>
                    </button>
                  )}

                  <button
                    onClick={() =>
                      handleStartTenSecondCountdown(selectedLocation)
                    }
                    className="flex items-center gap-1 rounded-xl border border-sky-400/40 bg-sky-400/15 px-3 py-2 font-display text-[11px] font-bold text-sky-200 transition hover:bg-sky-400/25 sm:text-xs"
                  >
                    <Timer className="h-3.5 w-3.5" />
                    <span>10→1</span>
                  </button>

                  <button
                    onClick={() => {
                      fireworksRef.current?.triggerGrandShow(
                        selectedLocation.palette
                      );
                      landmarkRef.current?.triggerFlash(
                        selectedLocation.palette[0] || "#f5c451",
                        9.0
                      );
                      triggerPartnerFireworksReaction();
                    }}
                    className="animate-pulse-gold flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-3 py-2 font-display text-[11px] font-bold text-slate-950 transition hover:brightness-110 sm:px-4 sm:text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Finale</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          WORLD GLOBE CLEAN SPATIAL UI (Mobile-First + Desktop)
      ===================================================================== */}
      {!isLandmarkView && (
        <>
          {/* TOP NAVIGATION BAR */}
          <header className="pointer-events-none fixed top-2.5 right-2.5 left-2.5 z-20 flex flex-col items-stretch justify-between gap-2 sm:top-3 sm:right-3 sm:left-3 sm:flex-row sm:items-center">
            <div className="pointer-events-auto flex items-center justify-between gap-1.5 sm:justify-start sm:gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => {
                    setSidebarOpen((o) => {
                      const next = !o;
                      if (
                        next &&
                        typeof window !== "undefined" &&
                        window.innerWidth < 1024
                      ) {
                        setDetailOpen(false);
                      }
                      return next;
                    });
                  }}
                  className="glass flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-sky-300 transition hover:border-sky-400/50 hover:text-white sm:px-3.5"
                  title="Locations List"
                >
                  <Menu className="h-4 w-4" />
                  <span className="hidden sm:inline">Locations</span>
                </button>

                <div className="glass flex items-center gap-2 rounded-full border-amber-300/25 px-3 py-1.5 sm:px-3.5 sm:py-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-sky-400/25 to-amber-300/25 ring-1 ring-amber-300/40">
                    <Globe2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  </span>
                  <h1 className="font-display text-xs font-bold tracking-tight text-white sm:text-sm">
                    New Year{" "}
                    <span className="bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
                      2027
                    </span>
                  </h1>
                  <span className="hidden items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200 md:inline-flex">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    {reachedCount}/{LOCATIONS.length}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={handleToggleAudio}
                  className={`glass flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                    audioEnabled
                      ? "border-amber-300/50 text-amber-200"
                      : "text-slate-300 hover:text-white"
                  }`}
                  title={`Regional Music (${activeRegionKey}): ${currentTrack.title}`}
                >
                  {audioEnabled ? (
                    <Music2 className="h-3.5 w-3.5 text-amber-300" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden xl:inline">
                    {audioEnabled
                      ? `${activeRegionKey}: ${currentTrack.title}`
                      : "Regional Music"}
                  </span>
                </button>

                <button
                  onClick={() => setPostcardOpen(true)}
                  className="glass flex items-center gap-1.5 rounded-full border-emerald-400/40 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-400/15"
                  title="Create 2027 New Year Postcard for WhatsApp"
                >
                  <Mail className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="hidden sm:inline">Postcard</span>
                </button>

                {hostPhase === "deactivated" && (
                  <button
                    onClick={() => setHostPhase("welcome")}
                    className="glass flex items-center gap-1.5 rounded-full border-amber-300/40 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-300/15"
                    title="Re-activate 3D Kavizz & Maya Voice Hosts"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    <span className="hidden md:inline">3D Host</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right: Next Upcoming City Countdown Pill */}
            <button
              onClick={() => {
                if (nextCity) handleSelectLocation(nextCity, true);
              }}
              className="glass-gold pointer-events-auto flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2 text-left transition hover:border-amber-300 sm:justify-end sm:px-4"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-lg leading-none sm:text-xl">
                  {nextCity ? nextCity.flag : "🎉"}
                </span>
                <div className="min-w-0">
                  <div className="text-[9px] font-semibold tracking-wider text-sky-300 uppercase sm:text-[10px]">
                    Next to welcome 2027
                  </div>
                  <div className="truncate text-xs font-bold text-white sm:text-sm">
                    {nextCity
                      ? `${nextCity.city}, ${nextCity.country}`
                      : "Entire World in 2027!"}
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-mono text-xs font-bold tracking-wider text-amber-300 sm:text-base">
                  {liveUtcMs === null
                    ? "--:--:--:--"
                    : nextCity
                    ? formatCountdown(nextCityDiff)
                    : "HAPPY 2027!"}
                </div>
                {isSimulating && (
                  <div className="text-[9px] font-semibold text-sky-300 sm:text-[10px]">
                    WAVE PREVIEW
                  </div>
                )}
              </div>
            </button>
          </header>

          {/* LEFT LOCATIONS EXPLORER (Clean Full Slide-Over on Mobile, Docked Sidebar on Desktop) */}
          <aside
            className={`glass fixed top-24 bottom-24 left-2.5 z-30 flex w-[calc(100vw-20px)] max-w-[330px] flex-col overflow-hidden rounded-3xl transition-transform duration-300 ease-out sm:top-20 sm:bottom-28 sm:left-3 sm:z-20 sm:max-w-[315px] ${
              sidebarOpen ? "translate-x-0" : "-translate-x-[120%]"
            }`}
          >
            <div className="h-0.5 w-full bg-gradient-to-r from-sky-400/70 via-amber-300/80 to-rose-400/60" />
            <div className="border-b border-white/10 p-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search city, country, landmark..."
                    className="w-full rounded-xl border border-white/10 bg-slate-950/65 py-2 pr-3 pl-9 text-xs text-white placeholder-slate-400 transition outline-none focus:border-sky-400/60"
                  />
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-slate-200 lg:hidden"
                  title="Close Locations"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex rounded-lg bg-white/5 p-0.5 text-[11px]">
                  <button
                    onClick={() => setOnly3DStages(false)}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      !only3DStages
                        ? "bg-white/15 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    All ({LOCATIONS.length})
                  </button>
                  <button
                    onClick={() => setOnly3DStages(true)}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                      only3DStages
                        ? "bg-sky-400 text-slate-950"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Building2 className="h-3 w-3" />
                    <span>3D ({custom3DLocations.length})</span>
                  </button>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {filteredLocations.length} places
                </span>
              </div>

              <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {REGION_FILTERS.map((region) => {
                  const active = activeRegion === region;
                  return (
                    <button
                      key={region}
                      onClick={() => setActiveRegion(region)}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        active
                          ? "bg-amber-300 text-slate-950"
                          : "bg-white/8 text-slate-200 hover:bg-white/15"
                      }`}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 space-y-1.5 overflow-y-auto p-2">
              {filteredLocations.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No destinations match &ldquo;{searchQuery}&rdquo;.
                </div>
              ) : (
                filteredLocations.map((loc) => {
                  const diff = getCityDiffMs(loc, nowUtcMs);
                  const isReached = diff <= 0;
                  const isSelected = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => handleSelectLocation(loc, true)}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border p-2.5 text-left transition ${
                        isSelected
                          ? "border-amber-300/50 bg-amber-300/12"
                          : "border-white/5 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="shrink-0 text-lg">{loc.flag}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                            <span className="truncate">{loc.city}</span>
                            {loc.hasCustom3D && (
                              <span className="shrink-0 rounded bg-sky-400/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300">
                                3D
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {loc.landmark}
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`font-mono text-[10px] font-bold ${
                            isReached ? "text-amber-300" : "text-sky-300"
                          }`}
                        >
                          {liveUtcMs === null
                            ? "--:--"
                            : isReached
                            ? "2027!"
                            : formatCountdown(diff)}
                        </div>
                        <div className="font-mono text-[9px] text-slate-500">
                          {formatUtcOffset(loc.utcOffset)}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* RIGHT LOCATION DETAIL CARD (Sleek Bottom Sheet on Mobile, Right Floating Card on Desktop) */}
          <section
            className={`glass-gold fixed inset-x-2.5 bottom-2.5 z-30 flex max-h-[68dvh] flex-col overflow-hidden rounded-3xl transition-all duration-300 sm:inset-x-auto sm:top-20 sm:right-3 sm:bottom-28 sm:z-20 sm:max-h-none sm:w-[375px] ${
              detailOpen && selectedLocation
                ? "pointer-events-auto translate-y-0 opacity-100 sm:translate-x-0"
                : "pointer-events-none translate-y-[120%] opacity-0 sm:translate-x-[120%] sm:translate-y-0"
            }`}
          >
            {selectedLocation && (
              <>
                <div className="h-0.5 w-full bg-gradient-to-r from-amber-300 via-rose-400 to-sky-400" />
                <div className="border-b border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent p-3.5 sm:p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5 sm:gap-3">
                      <span className="mt-0.5 text-2xl leading-none sm:text-3xl">
                        {selectedLocation.flag}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h2 className="font-display text-base leading-tight font-bold text-white sm:text-lg">
                            {selectedLocation.city}
                          </h2>
                          <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                            {formatUtcOffset(selectedLocation.utcOffset)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 sm:text-xs">
                          {selectedLocation.country} • {selectedLocation.region}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-amber-300">
                          {selectedLocation.landmark}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={handleCopyShareLink}
                        className="rounded-xl bg-white/8 p-1.5 text-slate-200 transition hover:bg-white/16"
                        title="Copy Share Link"
                      >
                        {copiedShare ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => setDetailOpen(false)}
                        className="rounded-xl bg-white/8 p-1.5 text-slate-200 transition hover:bg-white/16"
                        title="Close"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Local Time & Countdown Box */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 sm:mt-3 sm:px-3.5 sm:py-2.5">
                    <div>
                      <div className="flex items-center gap-1 text-[10px] tracking-wider text-slate-400 uppercase">
                        <Clock className="h-3 w-3" /> Local Time
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-semibold text-white">
                        {liveUtcMs !== null
                          ? formatLocalTime(selectedLocation, nowUtcMs)
                          : "--:--:--"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] tracking-wider text-sky-300 uppercase">
                        {selectedDiff <= 0 ? "Status" : "2027 Countdown"}
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-bold text-amber-300 sm:text-sm">
                        {liveUtcMs === null
                          ? "--:--:--:--"
                          : selectedDiff <= 0
                          ? "🎉 HAPPY 2027!"
                          : formatCountdown(selectedDiff)}
                      </div>
                    </div>
                  </div>

                  {/* Calm Regional Music Strip */}
                  <div className="mt-2 flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.03] px-3 py-1.5 text-[11px]">
                    <div className="flex min-w-0 items-center gap-2 text-slate-300">
                      <Music2 className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                      <span className="truncate">
                        {REGIONAL_TRACKS[selectedLocation.region].title}
                      </span>
                    </div>
                    <button
                      onClick={handleToggleAudio}
                      className="shrink-0 font-semibold text-sky-300 hover:text-amber-300"
                    >
                      {audioEnabled ? "Mute" : "Play"}
                    </button>
                  </div>

                  {/* Primary Action Suite */}
                  <div className="mt-2.5 space-y-2">
                    <button
                      onClick={() => handleEnterLandmarkView(selectedLocation)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-400 to-cyan-300 px-4 py-2.5 font-display text-xs font-bold text-slate-950 shadow-lg transition hover:brightness-110 sm:text-sm"
                    >
                      <Compass className="h-4 w-4" />
                      <span>Enter Realistic 3D Stage</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          handleStartTenSecondCountdown(selectedLocation)
                        }
                        className="animate-pulse-gold flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-3 py-2 font-display text-xs font-bold text-slate-950 transition hover:brightness-110"
                      >
                        <Timer className="h-3.5 w-3.5" />
                        <span>10→1 Countdown</span>
                      </button>

                      <button
                        onClick={() => setPostcardOpen(true)}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-400/12 px-3 py-2 font-display text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/20"
                      >
                        <Mail className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Make Postcard</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Segmented Tabs */}
                <div className="flex border-b border-white/10 bg-slate-950/30 px-3 pt-2 text-[11px] font-semibold">
                  {(
                    [
                      { id: "highlights", label: "Highlights" },
                      { id: "traditions", label: "Traditions" },
                      { id: "nearby", label: "More Spots" },
                    ] as { id: DetailTab; label: string }[]
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setDetailTab(tab.id)}
                      className={`flex-1 border-b-2 pb-2 transition ${
                        detailTab === tab.id
                          ? "border-amber-300 text-amber-200"
                          : "border-transparent text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs sm:p-4">
                  {detailTab === "highlights" && (
                    <>
                      {selectedLocation.subLandmarks &&
                        selectedLocation.subLandmarks.length > 0 && (
                          <div className="space-y-2">
                            {selectedLocation.subLandmarks.map((sub) => (
                              <div
                                key={sub.name}
                                className="rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 sm:p-3"
                              >
                                <div className="text-[11px] font-bold text-white">
                                  {sub.name}
                                </div>
                                <div className="mt-1 text-[11px] leading-relaxed text-slate-300">
                                  {sub.desc}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      <ul className="space-y-1.5 text-slate-200">
                        {selectedLocation.style.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 rounded-xl bg-white/[0.03] px-3 py-2"
                          >
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" />
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {detailTab === "traditions" && (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 leading-relaxed text-slate-200">
                      <div className="mb-1 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                        Cultural Traditions
                      </div>
                      {selectedLocation.traditions}
                    </div>
                  )}

                  {detailTab === "nearby" && (
                    <div className="space-y-2.5">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <div className="mb-2 text-[10px] font-bold tracking-wider text-sky-300 uppercase">
                          Signature Pyrotechnics Palette
                        </div>
                        <div className="flex items-center gap-2">
                          {selectedLocation.palette.map((hex) => (
                            <span
                              key={hex}
                              style={{ backgroundColor: hex }}
                              className="h-5 w-5 rounded-full border border-white/30 shadow-md"
                            />
                          ))}
                        </div>
                      </div>
                      {selectedLocation.others && (
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                          <div className="mb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Other Notable Celebration Spots
                          </div>
                          <p className="leading-relaxed text-slate-200">
                            {selectedLocation.others}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>

          {/* BOTTOM SIMPLE LEGEND + WAVE SIMULATOR */}
          <footer className="pointer-events-none fixed right-2.5 bottom-2.5 left-2.5 z-20 flex flex-col items-center gap-1.5 pb-[env(safe-area-inset-bottom)] sm:right-3 sm:bottom-3 sm:left-3 sm:gap-2">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              <div className="glass hidden items-center gap-3 rounded-full px-3.5 py-1 text-[10px] text-slate-300 md:flex">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-300" />
                  In 2027
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Next Up
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-3.5 rounded bg-amber-300/80" />
                  Major Roads
                </span>
              </div>

              <div className="no-scrollbar flex max-w-[94vw] items-center gap-1.5 overflow-x-auto">
                {showcaseLocations.slice(0, 6).map((loc) => {
                  const active = selectedLocation?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => handleSelectLocation(loc, true)}
                      onDoubleClick={() => handleEnterLandmarkView(loc)}
                      className={`glass flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition sm:text-[11px] ${
                        active
                          ? "border-amber-300/70 bg-amber-300/18 text-amber-200"
                          : "text-slate-200 hover:border-sky-400/50 hover:text-white"
                      }`}
                    >
                      <span>{loc.flag}</span>
                      <span>{loc.city.split(" & ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass pointer-events-auto flex w-full max-w-2xl flex-col gap-1.5 rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-2.5">
                <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-auto sm:justify-start">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsWavePlaying((p) => {
                          const next = !p;
                          if (next) {
                            setIsSimulating(true);
                            if (wavePct >= 100) setWavePct(0);
                          }
                          return next;
                        });
                      }}
                      className={`flex h-7 w-7 items-center justify-center rounded-xl transition sm:h-8 sm:w-8 ${
                        isWavePlaying
                          ? "bg-amber-300 text-slate-950"
                          : "bg-white/10 text-sky-300 hover:bg-white/20"
                      }`}
                      title={
                        isWavePlaying ? "Pause Wave" : "Auto-Play 2027 Wave"
                      }
                    >
                      {isWavePlaying ? (
                        <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      ) : (
                        <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </button>
                    <div>
                      <div className="text-[10px] leading-tight font-bold text-white sm:text-[11px]">
                        Wave Simulator
                      </div>
                      <div className="font-mono text-[9px] leading-tight text-sky-300 sm:text-[10px]">
                        {isSimulating
                          ? `Wave: ${formatUtcOffset(simUtcOffset)}`
                          : "Live 2026→2027"}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleResetLive}
                    className="flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-white/20 sm:py-1.5 sm:text-[11px]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Live</span>
                  </button>
                </div>

                <div className="flex w-full flex-1 flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 font-mono text-[9px] text-slate-400 sm:text-[10px]">
                      +14
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.25}
                      value={wavePct}
                      onChange={(e) => {
                        setIsWavePlaying(false);
                        setIsSimulating(true);
                        setWavePct(parseFloat(e.target.value));
                      }}
                      aria-label="New Year Wave Simulator"
                      className="wave-slider"
                    />
                    <span className="shrink-0 font-mono text-[9px] text-slate-400 sm:text-[10px]">
                      -8
                    </span>
                  </div>
                  <div className="hidden items-center justify-between px-8 text-[9px] font-medium text-slate-400 sm:flex">
                    {WAVE_MILESTONES.map((m) => (
                      <button
                        key={m.label}
                        onClick={() => handleJumpWaveOffset(m.offset)}
                        className="transition hover:text-amber-300"
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="border-t border-white/5 pt-1 text-center text-[9px] text-slate-400 lg:hidden">
                Designed &amp; Developed by{" "}
                <span className="font-semibold text-amber-300">Kavizz</span> •{" "}
                <span className="font-semibold text-slate-200">Vexel IT</span>
              </div>
            </div>
          </footer>

          {/* Subtle Non-Intrusive Bottom-Right Credit Tag (Desktop) */}
          <div className="glass pointer-events-none fixed right-3 bottom-4 z-20 hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] text-slate-300 lg:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            <span>
              Designed &amp; Developed by{" "}
              <strong className="font-display font-semibold text-amber-300">
                Kavizz
              </strong>{" "}
              <span className="text-slate-500">•</span>{" "}
              <strong className="font-display font-semibold text-white">
                Vexel IT
              </strong>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
