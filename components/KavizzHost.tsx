"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Compass,
  EyeOff,
  Globe2,
  Hand,
  Mail,
  MessageSquare,
  Mic,
  MicOff,
  Play,
  Send,
  Sparkles,
  Timer,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CelebrationLocation } from "@/lib/locations";
import { KAVIZZ_SCRIPTS } from "@/lib/postcardTemplates";
import {
  ChatBubble,
  CompanionAction,
  HostLang,
  QUICK_HELP_QUESTIONS,
  answerCompanionQuestion,
  getFireworksReactions,
  getWelcomeSpeech,
} from "@/lib/companionGuide";
import { voiceAssistant } from "@/lib/voiceAssistant";
import type {
  AvatarMood,
  AvatarSelection,
} from "@/components/Avatar3DCanvas";

const Avatar3DCanvas = dynamic(() => import("@/components/Avatar3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 w-full items-center justify-center rounded-2xl border border-amber-300/30 bg-slate-900/70 text-xs text-amber-200">
      Loading Full-Body 3D AI Avatar...
    </div>
  ),
});

export type HostPhase = "welcome" | "companion" | "deactivated" | "goodbye";

interface KavizzHostProps {
  phase: HostPhase;
  selection: AvatarSelection;
  nowUtcMs: number;
  activeLocation: CelebrationLocation;
  isFireworksCelebrating: boolean;
  onChangeSelection: (sel: AvatarSelection) => void;
  onStartWithAvatar: (sel: AvatarSelection) => void;
  onDeactivateAvatar: () => void;
  onSayGoodbye: () => void;
  onResumeTour: () => void;
  onCompanionAction: (action: CompanionAction) => void;
  onModalOpenChange?: (open: boolean) => void;
}

const CHARACTER_PROFILES: {
  id: AvatarSelection;
  label: string;
  role: string;
  badgeColor: string;
  traits: string;
}[] = [
  {
    id: "kavizz",
    label: "Kavizz",
    role: "Male AI Host",
    badgeColor: "from-sky-400 to-blue-600",
    traits: "World Tour Guide • EN / සිං / த",
  },
  {
    id: "maya",
    label: "Maya",
    role: "Female AI Host",
    badgeColor: "from-rose-400 to-fuchsia-600",
    traits: "Culture & Fireworks • EN / සිං / த",
  },
  {
    id: "both",
    label: "Kavizz & Maya",
    role: "Duo Hosts",
    badgeColor: "from-amber-300 to-rose-400",
    traits: "Full Co-Host Duo Experience",
  },
];

export default function KavizzHost({
  phase,
  selection,
  nowUtcMs,
  activeLocation,
  isFireworksCelebrating,
  onChangeSelection,
  onStartWithAvatar,
  onDeactivateAvatar,
  onSayGoodbye,
  onResumeTour,
  onCompanionAction,
  onModalOpenChange,
}: KavizzHostProps) {
  const [hostLang, setHostLang] = useState<HostLang>("en");
  const [panelOpen, setPanelOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [avatarMood, setAvatarMood] = useState<AvatarMood>("happy");
  // Agents ALWAYS start MUTED on launch; they only talk aloud once user clicks Unmute!
  const [voiceOutputOn, setVoiceOutputOn] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [liveReaction, setLiveReaction] = useState<{
    speaker: "Kavizz" | "Maya";
    text: string;
  } | null>(null);
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      id: "intro-1",
      speaker: "Kavizz",
      text: "Welcome to the 2027 World Tour! I'm Kavizz and this is Maya. Ask us anything in English, සිංහල, or தமிழ்—try 'How are you?', 'Fly to Dubai', 'Colombo countdown', or 'Make a postcard'!",
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onModalOpenChange?.(panelOpen);
  }, [panelOpen, onModalOpenChange]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, panelOpen]);

  // Stop speech/mic cleanly on unmount or when deactivated
  useEffect(() => {
    if (phase === "deactivated") {
      voiceAssistant.stopSpeaking();
      voiceAssistant.stopListening();
    }
    return () => {
      voiceAssistant.stopSpeaking();
      voiceAssistant.stopListening();
    };
  }, [phase]);

  // Trigger live natural human reactions when fireworks erupt
  useEffect(() => {
    if (phase !== "companion" || !isFireworksCelebrating) return;
    const lines = getFireworksReactions(hostLang, activeLocation, selection);
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        setAvatarMood("excited");
        setLiveReaction(lines[0]);
        if (voiceOutputOn) {
          voiceAssistant.speak(
            lines[0].text,
            lines[0].speaker,
            hostLang,
            undefined,
            lines[0].phonetic
          );
        }
      }, 650)
    );
    timers.push(
      window.setTimeout(() => {
        setLiveReaction(lines[1]);
        if (voiceOutputOn) {
          voiceAssistant.speak(
            lines[1].text,
            lines[1].speaker,
            hostLang,
            undefined,
            lines[1].phonetic
          );
        }
      }, 4800)
    );
    timers.push(
      window.setTimeout(() => {
        setLiveReaction(lines[2]);
      }, 8800)
    );
    timers.push(
      window.setTimeout(() => {
        setLiveReaction(null);
        setAvatarMood("happy");
      }, 13000)
    );

    return () => {
      timers.forEach((tid) => clearTimeout(tid));
    };
  }, [
    phase,
    isFireworksCelebrating,
    hostLang,
    activeLocation,
    selection,
    voiceOutputOn,
  ]);

  const handleAskQuestion = (questionText: string, fromVoice = false) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const reply = answerCompanionQuestion(
      trimmed,
      hostLang,
      activeLocation,
      selection,
      nowUtcMs
    );

    setMessages((prev) => [
      ...prev.slice(-14),
      { id: `u-${Date.now()}`, speaker: "You", text: trimmed },
      { id: `a-${Date.now() + 1}`, ...reply },
    ]);
    setInputText("");
    setMicNote(null);

    if (voiceOutputOn) {
      voiceAssistant.speak(
        reply.text,
        reply.speaker,
        reply.lang,
        {
          onStart: () => setAvatarMood("talking"),
          onEnd: () => setAvatarMood("happy"),
        },
        reply.phonetic
      );
    } else {
      setAvatarMood("talking");
      window.setTimeout(() => setAvatarMood("happy"), 2200);
    }

    if (fromVoice && reply.action && reply.action.type === "fly_city") {
      onCompanionAction(reply.action);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      voiceAssistant.stopListening();
      setIsListening(false);
      return;
    }
    setMicNote(null);
    setIsListening(true);
    voiceAssistant.startListening(
      hostLang,
      (transcript) => {
        handleAskQuestion(transcript, true);
      },
      (errMsg) => {
        setMicNote(errMsg);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const handleToggleVoiceOutput = () => {
    const next = voiceAssistant.setVoiceEnabled(!voiceOutputOn);
    setVoiceOutputOn(next);
  };

  const handleWelcomeLaunch = () => {
    const speaker = selection === "maya" ? "Maya" : "Kavizz";
    const welcome = getWelcomeSpeech(hostLang, selection);
    if (voiceOutputOn) {
      voiceAssistant.speak(
        welcome.text,
        speaker,
        hostLang,
        undefined,
        welcome.phonetic
      );
    }
    onStartWithAvatar(selection);
  };

  const script = KAVIZZ_SCRIPTS[hostLang];
  const labelForSelection =
    selection === "both"
      ? "Kavizz & Maya"
      : selection === "maya"
      ? "Maya"
      : "Kavizz";

  // =========================================================================
  // 1. CINEMATIC MAIN OPEN SCREEN (2-Column Studio Showcase on Desktop)
  // =========================================================================
  if (phase === "welcome") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_50%_18%,rgba(244,114,182,0.18),rgba(4,8,20,0.92)_64%)] p-3 backdrop-blur-md sm:p-5">
        <div className="glass-studio animate-modal-in relative max-h-[95dvh] w-full max-w-4xl overflow-hidden rounded-3xl">
          {/* Luminous Top Accent Line */}
          <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400" />

          <div className="max-h-[calc(95dvh-4px)] overflow-y-auto p-4 sm:p-7">
            {/* Top Utility Bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-300/12 px-3 py-1 text-[10px] font-bold tracking-widest text-amber-200 uppercase">
                  <Sparkles className="h-3 w-3" />
                  <span>2027 World Tour</span>
                </div>

                <button
                  onClick={handleToggleVoiceOutput}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                    voiceOutputOn
                      ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
                      : "border-white/15 bg-white/8 text-slate-300 hover:border-amber-300/50 hover:text-amber-200"
                  }`}
                  title={
                    voiceOutputOn
                      ? "Agents voice is active (tap to mute)"
                      : "Agents start muted (tap to unmute voice)"
                  }
                >
                  {voiceOutputOn ? (
                    <Volume2 className="h-3 w-3" />
                  ) : (
                    <VolumeX className="h-3 w-3" />
                  )}
                  <span>{voiceOutputOn ? "Voice On" : "Muted • Unmute"}</span>
                </button>
              </div>

              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/60 p-0.5">
                {(
                  [
                    { id: "en", label: "English" },
                    { id: "si", label: "සිංහල" },
                    { id: "ta", label: "தமிழ்" },
                  ] as { id: HostLang; label: string }[]
                ).map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setHostLang(l.id)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                      hostLang === l.id
                        ? "bg-amber-300 text-slate-950 shadow"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2-Column Studio Grid */}
            <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-7">
              {/* Left: Full-Body 3D Interactive Avatar Studio */}
              <div className="flex flex-col items-center md:col-span-5">
                <Avatar3DCanvas
                  selection={selection}
                  mood="wave"
                  framing="full"
                  showStageHud
                  className="h-56 w-full max-w-[360px] sm:h-72 md:h-80"
                />
                <p className="mt-2 text-center text-[11px] text-slate-400">
                  Interactive Full-Body 3D AI Hosts • Drag 360°
                </p>
              </div>

              {/* Right: Welcome Headline, Character Cards & Actions */}
              <div className="flex flex-col text-center md:col-span-7 md:text-left">
                <h1 className="bg-gradient-to-r from-amber-100 via-amber-300 to-rose-200 bg-clip-text font-display text-2xl leading-tight font-bold tracking-tight text-transparent sm:text-3xl lg:text-[34px]">
                  Welcome to World Trip New Year Celebration 2027
                </h1>
                <p className="mt-1.5 font-display text-sm font-semibold text-sky-300 sm:text-base">
                  with Kavizz &amp; Maya — Live 3D Globe, Landmarks &amp; Voice AI
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Explore 44 global cities, realistic 3D architectural stages,
                  regional soundtracks, 10→1 midnight countdowns &amp; trilingual
                  2027 WhatsApp postcards.
                </p>

                {/* Styled Character Selector Cards */}
                <div className="mt-4">
                  <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    Select Your AI Travel Companion
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {CHARACTER_PROFILES.map((opt) => {
                      const active = selection === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => onChangeSelection(opt.id)}
                          className={`group relative overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                            active
                              ? "border-amber-300 bg-amber-300/15 shadow-[0_0_22px_rgba(245,196,81,0.18)]"
                              : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
                          }`}
                        >
                          <div
                            className={`mb-1.5 h-1.5 w-8 rounded-full bg-gradient-to-r ${opt.badgeColor}`}
                          />
                          <div className="font-display text-xs font-bold text-white sm:text-sm">
                            {opt.label}
                          </div>
                          <div className="text-[10px] font-medium text-amber-200/90">
                            {opt.role}
                          </div>
                          <div className="mt-1 hidden text-[9px] text-slate-400 sm:block">
                            {opt.traits}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Launch Buttons */}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={handleWelcomeLaunch}
                    className="animate-pulse-gold flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-4 py-3 font-display text-xs font-bold text-slate-950 shadow-lg transition hover:brightness-110 sm:text-sm"
                  >
                    {selection === "both" ? (
                      <Users className="h-4 w-4 shrink-0" />
                    ) : (
                      <UserCheck className="h-4 w-4 shrink-0" />
                    )}
                    <span>Start World Trip with {labelForSelection}</span>
                  </button>
                  <button
                    onClick={onDeactivateAvatar}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/15"
                  >
                    <Compass className="h-4 w-4" />
                    <span>Travel Alone</span>
                  </button>
                </div>

                {/* Professional Open Screen Attribution Footer */}
                <div className="mt-4 border-t border-white/10 pt-3 text-center md:text-left">
                  <p className="text-[11px] font-medium tracking-wide text-slate-400">
                    Designed &amp; Developed by{" "}
                    <span className="font-display font-bold text-amber-300">
                      Vexel IT
                    </span>{" "}
                    by{" "}
                    <span className="font-display font-bold text-white">
                      Kavizz
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. GOODBYE MODAL: Full-Body 3D Host Waving Goodbye
  // =========================================================================
  if (phase === "goodbye") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-4">
        <div className="glass-studio animate-modal-in relative max-h-[92dvh] w-full max-w-md overflow-hidden rounded-3xl">
          <div className="h-1 w-full bg-gradient-to-r from-amber-300 via-rose-400 to-sky-400" />
          <div className="max-h-[calc(92dvh-4px)] overflow-y-auto p-5 text-center sm:p-6">
            <div className="flex justify-center">
              <Avatar3DCanvas
                selection={selection}
                mood="bye"
                framing="full"
                showStageHud
                className="h-52 w-full max-w-[300px]"
              />
            </div>

            <h2 className="mt-3 font-display text-xl font-bold text-amber-200 sm:text-2xl">
              Bye for now! — {labelForSelection} 👋
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
              {script.byeMessage}
            </p>

            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() =>
                  onCompanionAction({
                    type: "open_postcard",
                    label: "Make Postcard",
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-400 px-4 py-2.5 font-display text-sm font-bold text-slate-950 transition hover:brightness-110"
              >
                <Mail className="h-4 w-4" />
                <span>{script.postcardBtn}</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onResumeTour}
                  className="rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
                >
                  {script.resumeBtn}
                </button>
                <button
                  onClick={onDeactivateAvatar}
                  className="rounded-2xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/12"
                >
                  Hide Avatars
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. DEACTIVATED / TRAVEL ALONE MODE
  // =========================================================================
  if (phase === "deactivated") {
    return null;
  }

  // =========================================================================
  // 4. ACTIVE COMPANION MODE:
  //    - Full Luxury Creative Ask-Questions AI Studio Modal (when opened)
  //    - Live Fireworks Banter Bubble + Sleek Bottom-Left Floating Dock
  // =========================================================================
  const quickTourButtons: {
    label: string;
    icon: React.ReactNode;
    accent: string;
    action: CompanionAction;
  }[] = [
    {
      label: "10→1 Countdown",
      icon: <Timer className="h-3.5 w-3.5" />,
      accent: "border-amber-300/35 bg-amber-300/12 text-amber-200 hover:bg-amber-300/22",
      action: { type: "start_countdown", label: "Countdown" },
    },
    {
      label: "3D Stage",
      icon: <Compass className="h-3.5 w-3.5" />,
      accent: "border-sky-400/35 bg-sky-400/12 text-sky-200 hover:bg-sky-400/22",
      action: { type: "enter_3d", label: "3D Stage" },
    },
    {
      label: "2027 Postcard",
      icon: <Mail className="h-3.5 w-3.5" />,
      accent: "border-emerald-400/35 bg-emerald-400/12 text-emerald-200 hover:bg-emerald-400/22",
      action: { type: "open_postcard", label: "Postcard" },
    },
    {
      label: "Play Wave",
      icon: <Play className="h-3.5 w-3.5" />,
      accent: "border-fuchsia-400/35 bg-fuchsia-400/12 text-fuchsia-200 hover:bg-fuchsia-400/22",
      action: { type: "play_wave", label: "Play Wave" },
    },
  ];

  return (
    <>
      {/* FULL CREATIVE STUDIO AI ASK-QUESTIONS MODAL */}
      {panelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-2.5 backdrop-blur-md sm:items-center sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPanelOpen(false);
          }}
        >
          <div className="glass-studio animate-modal-in flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
            {/* Luminous Gradient Studio Top Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-amber-300 to-rose-400" />

            {/* Studio Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/40 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-rose-400 to-sky-400 p-[1.5px]">
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-950 text-amber-300">
                    <Sparkles className="h-4 w-4" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-bold text-white sm:text-base">
                      {labelForSelection} • AI Tour Concierge
                    </h2>
                    <span className="hidden rounded-full border border-sky-400/35 bg-sky-400/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-sky-300 uppercase sm:inline">
                      Free Voice AI
                    </span>
                  </div>
                  <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <Globe2 className="h-3 w-3 text-amber-300" />
                    <span>
                      Live at {activeLocation.flag} {activeLocation.city} •{" "}
                      {isListening
                        ? "Listening to your voice..."
                        : voiceOutputOn
                        ? "Voice Unmuted"
                        : "Voice Muted (tap Unmute to hear replies)"}
                    </span>
                  </p>
                </div>
              </div>

              {/* Right Controls: Character Switcher, Voice Mute/Unmute, Hide & Close */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex rounded-xl border border-white/10 bg-slate-950/60 p-0.5">
                  {(["kavizz", "maya", "both"] as AvatarSelection[]).map(
                    (s) => (
                      <button
                        key={s}
                        onClick={() => onChangeSelection(s)}
                        className={`rounded-lg px-2 py-1 text-[10px] font-bold capitalize transition ${
                          selection === s
                            ? "bg-amber-300 text-slate-950 shadow"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {s}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={handleToggleVoiceOutput}
                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    voiceOutputOn
                      ? "border-emerald-400/50 bg-emerald-400/18 text-emerald-200"
                      : "border-white/15 bg-white/8 text-slate-200 hover:border-amber-300/60 hover:text-amber-200"
                  }`}
                  title={
                    voiceOutputOn
                      ? "Mute AI Agent Voices"
                      : "Unmute AI Agent Voices"
                  }
                >
                  {voiceOutputOn ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <span>{voiceOutputOn ? "Voice On" : "Unmute"}</span>
                </button>

                <button
                  onClick={() => {
                    setPanelOpen(false);
                    onDeactivateAvatar();
                  }}
                  className="rounded-xl border border-white/10 bg-white/8 p-1.5 text-slate-300 transition hover:border-rose-400/40 hover:text-rose-300"
                  title="Hide 3D Avatars"
                >
                  <EyeOff className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setPanelOpen(false)}
                  className="rounded-xl border border-white/10 bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                  title="Close Concierge"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 2-Column Studio Body */}
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
              {/* LEFT PANE: Full-Body 3D AI Avatar Stage + Voice Equalizer + 1-Tap Actions */}
              <div className="flex flex-col justify-between gap-3 border-b border-white/10 bg-slate-950/35 p-3.5 md:col-span-5 md:border-r md:border-b-0 md:p-4">
                <div className="flex flex-col items-center">
                  <Avatar3DCanvas
                    selection={selection}
                    mood={isFireworksCelebrating ? "excited" : avatarMood}
                    framing="full"
                    showStageHud
                    className="h-40 w-full sm:h-48 md:h-64"
                  />

                  {/* Live Animated Voice / AI Equalizer Strip */}
                  <div className="mt-2.5 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-4 items-center gap-0.5">
                        {[0, 1, 2, 3, 4].map((bar) => (
                          <span
                            key={bar}
                            style={{
                              animationDelay: `${bar * 120}ms`,
                              height:
                                avatarMood === "talking" || isListening
                                  ? `${10 + (bar % 3) * 4}px`
                                  : "4px",
                            }}
                            className={`w-1 rounded-full transition-all ${
                              isListening
                                ? "animate-voice-bar bg-rose-400"
                                : avatarMood === "talking" && voiceOutputOn
                                ? "animate-voice-bar bg-emerald-400"
                                : voiceOutputOn
                                ? "bg-sky-400/70"
                                : "bg-slate-600"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-semibold text-slate-300">
                        {isListening
                          ? "Listening..."
                          : avatarMood === "talking" && voiceOutputOn
                          ? "Speaking Live"
                          : voiceOutputOn
                          ? "Voice Ready"
                          : "Muted Mode"}
                      </span>
                    </div>

                    {/* Language Switcher */}
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { id: "en", label: "EN" },
                          { id: "si", label: "සිංහල" },
                          { id: "ta", label: "தமிழ்" },
                        ] as { id: HostLang; label: string }[]
                      ).map((l) => (
                        <button
                          key={l.id}
                          onClick={() => setHostLang(l.id)}
                          className={`rounded-lg px-2 py-0.5 text-[10px] font-semibold transition ${
                            hostLang === l.id
                              ? "bg-sky-400 text-slate-950"
                              : "bg-white/8 text-slate-300 hover:bg-white/15"
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 1-Tap Instant Tour Shortcuts */}
                <div className="hidden md:block">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Instant Tour Shortcuts
                    </span>
                    <button
                      onClick={() => {
                        setPanelOpen(false);
                        onSayGoodbye();
                      }}
                      className="flex items-center gap-1 text-[10px] font-semibold text-amber-300 hover:text-amber-200"
                    >
                      <Hand className="h-3 w-3" />
                      <span>Wave Bye</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {quickTourButtons.map((btn) => (
                      <button
                        key={btn.label}
                        onClick={() => {
                          setPanelOpen(false);
                          onCompanionAction(btn.action);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition ${btn.accent}`}
                      >
                        {btn.icon}
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT PANE: Rich Conversational AI Q&A Feed + Creative Prompt Chips + Command Bar */}
              <div className="flex min-h-0 flex-1 flex-col md:col-span-7">
                {/* Chat History */}
                <div className="flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-4">
                  {messages.map((m) => {
                    const isUser = m.speaker === "You";
                    const isMaya = m.speaker === "Maya";
                    return (
                      <div
                        key={m.id}
                        className={`flex items-start gap-2.5 ${
                          isUser ? "flex-row-reverse" : "flex-row"
                        }`}
                      >
                        {/* Stylish Miniature Speaker Avatar Badge */}
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-display text-[11px] font-bold shadow ${
                            isUser
                              ? "bg-sky-400/25 text-sky-200 ring-1 ring-sky-400/40"
                              : isMaya
                              ? "bg-gradient-to-br from-rose-400 to-fuchsia-600 text-white"
                              : "bg-gradient-to-br from-amber-300 to-sky-500 text-slate-950"
                          }`}
                        >
                          {isUser ? "U" : isMaya ? "M" : "K"}
                        </div>

                        <div
                          className={`flex max-w-[84%] flex-col ${
                            isUser ? "items-end" : "items-start"
                          }`}
                        >
                          <span className="mb-1 text-[10px] font-semibold text-slate-400">
                            {isUser
                              ? "You"
                              : isMaya
                              ? "Maya • Co-Host"
                              : "Kavizz • Tour Guide"}
                          </span>
                          <div
                            className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-md ${
                              isUser
                                ? "rounded-tr-sm border border-sky-400/30 bg-sky-400/18 text-sky-50"
                                : isMaya
                                ? "rounded-tl-sm border border-rose-400/25 bg-gradient-to-br from-rose-500/12 to-amber-400/8 text-slate-100"
                                : "rounded-tl-sm border border-amber-300/25 bg-gradient-to-br from-white/[0.08] to-sky-500/[0.06] text-slate-100"
                            }`}
                          >
                            <p>{m.text}</p>
                            {m.action && (
                              <button
                                onClick={() => {
                                  setPanelOpen(false);
                                  onCompanionAction(m.action!);
                                }}
                                className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-200 px-3 py-1.5 font-display text-[11px] font-bold text-slate-950 shadow transition hover:brightness-110"
                              >
                                <Sparkles className="h-3 w-3" />
                                <span>{m.action.label}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {micNote && (
                  <div className="border-t border-white/10 bg-amber-400/12 px-4 py-1.5 text-[11px] text-amber-200">
                    {micNote}
                  </div>
                )}

                {/* Creative Categorized Suggested Questions */}
                <div className="border-t border-white/10 bg-slate-950/35 px-3.5 py-2.5 sm:px-4">
                  <div className="mb-1.5 text-[10px] font-bold tracking-wider text-sky-300/90 uppercase">
                    Suggested Questions — Tap to Ask
                  </div>
                  <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible">
                    {QUICK_HELP_QUESTIONS[hostLang].map((q) => (
                      <button
                        key={q}
                        onClick={() => handleAskQuestion(q)}
                        className="shrink-0 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-slate-200 transition hover:border-amber-300/55 hover:bg-amber-300/14 hover:text-amber-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Mic + Sleek Command Prompt Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskQuestion(inputText);
                  }}
                  className="flex items-center gap-2 border-t border-white/10 bg-slate-950/60 p-3 sm:px-4"
                >
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition ${
                      isListening
                        ? "animate-pulse border-rose-400 bg-rose-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.65)]"
                        : "border-sky-400/35 bg-sky-400/15 text-sky-300 hover:bg-sky-400/28"
                    }`}
                    title={
                      isListening ? "Stop Listening" : "Ask with Your Voice"
                    }
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      hostLang === "si"
                        ? "සිංහලෙන් හෝ English වලින් අහන්න (උදා: 'Dubai යමු', 'කොහොමද?')..."
                        : hostLang === "ta"
                        ? "தமிழ் அல்லது English-இல் கேளுங்கள் (எ.கா: 'Dubai செல்வோம்')..."
                        : "Ask Kavizz & Maya anything ('Fly to Dubai', 'How are you?', 'Postcard')..."
                    }
                    className="min-w-0 flex-1 rounded-2xl border border-white/12 bg-slate-900/80 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 outline-none transition focus:border-amber-300/60"
                  />

                  <button
                    type="submit"
                    className="flex h-10 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-200 px-3.5 font-display text-xs font-bold text-slate-950 shadow transition hover:brightness-110"
                    title="Send Question"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Ask</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPanelOpen(false);
                      onSayGoodbye();
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/8 text-amber-200 transition hover:bg-white/18 md:hidden"
                    title="Wave Goodbye"
                  >
                    <Hand className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ALWAYS-ACCESSIBLE BOTTOM-LEFT FLOATING AI DOCK */}
      <div className="pointer-events-auto fixed bottom-[108px] left-2.5 z-30 sm:bottom-4 sm:left-3">
        {/* Live Excited Fireworks Speech Bubble */}
        {liveReaction && !panelOpen && (
          <div className="glass-gold animate-countdown-pop mb-2 max-w-[265px] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs shadow-2xl sm:max-w-[310px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-bold text-amber-300">
                {liveReaction.speaker === "Maya" ? "✨ Maya" : "🌍 Kavizz"}
              </span>
              <button
                onClick={() => setLiveReaction(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <p className="mt-1 leading-relaxed text-white">
              {liveReaction.text}
            </p>
          </div>
        )}

        {/* Compact Luxury Ask-AI Pill + 1-Tap Unmute/Mute Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPanelOpen(true)}
            className="glass-gold group flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-white shadow-lg transition hover:scale-[1.02] hover:border-amber-300"
            title="Open AI Tour Concierge & Ask Kavizz & Maya"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-rose-400 text-slate-950 shadow">
              {isListening ? (
                <Mic className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <MessageSquare className="h-3.5 w-3.5" />
              )}
            </span>
            <span className="font-display text-xs font-bold">
              Ask {labelForSelection}
            </span>
            <span className="hidden rounded-full bg-sky-400/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300 sm:inline">
              AI Studio
            </span>
          </button>

          <button
            onClick={handleToggleVoiceOutput}
            className={`glass flex items-center gap-1 rounded-full px-2.5 py-2 text-[11px] font-semibold shadow-lg transition ${
              voiceOutputOn
                ? "border-emerald-400/50 text-emerald-200 hover:border-emerald-300"
                : "border-white/15 text-slate-300 hover:border-amber-300/60 hover:text-amber-200"
            }`}
            title={
              voiceOutputOn
                ? "Agents voice is unmuted (tap to mute)"
                : "Agents are muted (tap to unmute voice)"
            }
          >
            {voiceOutputOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {voiceOutputOn ? "Unmuted" : "Muted"}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
