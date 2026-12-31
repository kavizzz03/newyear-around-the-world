"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Compass,
  EyeOff,
  Hand,
  Mail,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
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
      Loading Full-Body 3D Avatar...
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
}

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
}: KavizzHostProps) {
  const [hostLang, setHostLang] = useState<HostLang>("en");
  const [panelOpen, setPanelOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [avatarMood, setAvatarMood] = useState<AvatarMood>("happy");
  // Agents start MUTED on launch; they only speak aloud after the user clicks Unmute!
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
      text: "Hi! I'm Kavizz and this is Maya. Tap the microphone to talk with your voice or type anything—ask 'How are you?', 'Take me to Dubai', or 'How do I use this website?'",
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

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

  // Trigger live natural human reactions ("Woow!! Look at the sky!") when fireworks erupt!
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
  }, [phase, isFireworksCelebrating, hostLang, activeLocation, selection, voiceOutputOn]);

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
      ...prev.slice(-10),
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
      window.setTimeout(() => setAvatarMood("happy"), 2000);
    }

    // If spoken via voice command for direct navigation ("Take me to Dubai"), execute smoothly!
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

  // 1. MAIN OPEN SCREEN: "Welcome World Trip New Year Celebration 2027 with Kavizz and Maya"
  //    + "Designed and Developed by Vexel IT by Kavizz" + Full-Body 3D Character Chooser!
  if (phase === "welcome") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[radial-gradient(circle_at_50%_20%,rgba(244,114,182,0.16),rgba(4,8,20,0.9)_62%)] p-3 backdrop-blur-md sm:p-5">
        <div className="glass-gold relative max-h-[95dvh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 text-center sm:p-7">
          {/* Top Row: Event Badge + Voice Unmute Toggle + Language Switcher */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-300/12 px-3 py-1 text-[10px] font-bold tracking-widest text-amber-200 uppercase">
                <Sparkles className="h-3 w-3" />
                <span>2027 World Tour</span>
              </div>

              <button
                onClick={handleToggleVoiceOutput}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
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

            <div className="flex items-center gap-1">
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
                      ? "bg-amber-300 text-slate-950"
                      : "bg-white/10 text-slate-300 hover:bg-white/20"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Cinematic Open Screen Headline */}
          <h1 className="bg-gradient-to-r from-amber-100 via-amber-300 to-rose-200 bg-clip-text font-display text-2xl leading-tight font-bold tracking-tight text-transparent sm:text-3xl md:text-4xl">
            Welcome to World Trip New Year Celebration 2027
          </h1>
          <p className="mt-1 font-display text-sm font-semibold text-sky-300 sm:text-base">
            with Kavizz &amp; Maya
          </p>

          {/* FULL-BODY 3D AVATAR STAGE (Head to Toe, Drag to Rotate 360°) */}
          <div className="mt-3.5 flex justify-center">
            <Avatar3DCanvas
              selection={selection}
              mood="wave"
              framing="full"
              className="h-52 w-full max-w-[380px] sm:h-64 sm:max-w-[430px]"
            />
          </div>

          <p className="mt-2 text-[11px] text-slate-400">
            Drag to rotate Kavizz &amp; Maya in 3D • Choose your travel companion below
          </p>

          {/* Character Selector: Kavizz (Male) | Maya (Female) | Both */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                { id: "kavizz", label: "Kavizz", sub: "Male Host" },
                { id: "maya", label: "Maya", sub: "Female Host" },
                { id: "both", label: "Both", sub: "Kavizz & Maya" },
              ] as { id: AvatarSelection; label: string; sub: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => onChangeSelection(opt.id)}
                className={`rounded-2xl border px-2 py-2 text-center transition ${
                  selection === opt.id
                    ? "border-amber-300 bg-amber-300/18 text-amber-200 shadow"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10"
                }`}
              >
                <div className="font-display text-xs font-bold sm:text-sm">
                  {opt.label}
                </div>
                <div className="text-[10px] opacity-80">{opt.sub}</div>
              </button>
            ))}
          </div>

          {/* Join vs Travel Alone */}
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
              className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
            >
              <Compass className="h-4 w-4" />
              <span>Travel Alone</span>
            </button>
          </div>

          {/* Professional Open Screen Attribution Footer */}
          <div className="mt-4 border-t border-white/10 pt-3 text-center">
            <p className="text-[11px] font-medium tracking-wide text-slate-400">
              Designed &amp; Developed by{" "}
              <span className="font-display font-bold text-amber-300">
                Vexel IT
              </span>{" "}
              by{" "}
              <span className="font-display font-bold text-white">Kavizz</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. GOODBYE MODAL: Full-Body 3D Host Waving Goodbye!
  if (phase === "goodbye") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-4">
        <div className="glass-gold relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl p-5 text-center sm:p-6">
          <div className="flex justify-center">
            <Avatar3DCanvas
              selection={selection}
              mood="bye"
              framing="full"
              className="h-48 w-full max-w-[300px]"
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
    );
  }

  // 3. DEACTIVATED / TRAVEL ALONE MODE: Completely hidden avatars (zero clutter, re-activatable from top bar!)
  if (phase === "deactivated") {
    return null;
  }

  // 4. ACTIVE COMPANION MODE: Full-Body 3D Voice Assistant + Live Fireworks Banter + Hide Option
  return (
    <div className="pointer-events-auto fixed bottom-[108px] left-2.5 z-30 sm:bottom-4 sm:left-3">
      {/* Live Excited Fireworks Speech Bubble ("Woow!! Look at the sky!") */}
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
          <p className="mt-1 leading-relaxed text-white">{liveReaction.text}</p>
        </div>
      )}

      {/* Interactive Full-Body 3D Voice & Chat Companion Panel */}
      {panelOpen && (
        <div className="glass-gold mb-2 flex max-h-[74dvh] w-[calc(100vw-20px)] max-w-[360px] flex-col overflow-hidden rounded-3xl shadow-2xl">
          {/* Header + Full-Body 3D Stage */}
          <div className="border-b border-white/10 p-3">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-display text-xs font-bold text-amber-200">
                  {labelForSelection} • Voice AI
                </span>
              </div>

              <div className="flex items-center gap-1">
                {/* Switch Kavizz / Maya / Both */}
                {(["kavizz", "maya", "both"] as AvatarSelection[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => onChangeSelection(s)}
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      selection === s
                        ? "bg-amber-300 text-slate-950"
                        : "bg-white/10 text-slate-300 hover:bg-white/20"
                    }`}
                  >
                    {s}
                  </button>
                ))}
                <button
                  onClick={handleToggleVoiceOutput}
                  className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                    voiceOutputOn
                      ? "bg-emerald-400/20 text-emerald-200"
                      : "bg-white/10 text-slate-300 hover:text-amber-200"
                  }`}
                  title={
                    voiceOutputOn
                      ? "Mute Kavizz & Maya Voice"
                      : "Unmute Kavizz & Maya Voice to Talk"
                  }
                >
                  {voiceOutputOn ? (
                    <Volume2 className="h-3 w-3" />
                  ) : (
                    <VolumeX className="h-3 w-3" />
                  )}
                  <span>{voiceOutputOn ? "On" : "Muted"}</span>
                </button>
                <button
                  onClick={() => {
                    setPanelOpen(false);
                    onDeactivateAvatar();
                  }}
                  className="rounded-lg bg-white/10 p-1 text-slate-300 hover:text-rose-300"
                  title="Deactivate / Hide 3D Avatars"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setPanelOpen(false)}
                  className="rounded-lg bg-white/10 p-1 text-slate-200 hover:bg-white/20"
                  title="Minimize"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* FULL-BODY 3D Character View (Head to Toe with Legs!) */}
            <div className="mt-2 flex justify-center">
              <Avatar3DCanvas
                selection={selection}
                mood={isFireworksCelebrating ? "excited" : avatarMood}
                framing="full"
                className="h-44 w-full"
              />
            </div>

            {/* Language Switcher for Voice & Text */}
            <div className="mt-2 flex items-center justify-between text-[10px]">
              <span className="text-slate-400">
                {isListening
                  ? "🎙️ Listening to your voice..."
                  : voiceOutputOn
                  ? "🔊 Voice Active • Free AI"
                  : "🔇 Muted • Tap 'Muted' above to unmute voice"}
              </span>
              <div className="flex gap-1">
                {(["en", "si", "ta"] as HostLang[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => setHostLang(l)}
                    className={`rounded px-1.5 py-0.5 font-semibold ${
                      hostLang === l
                        ? "bg-sky-400 text-slate-950"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {l === "en" ? "EN" : l === "si" ? "සිං" : "த"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Conversation Log */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.speaker === "You" ? "items-end" : "items-start"
                }`}
              >
                <span className="mb-0.5 text-[10px] font-semibold text-slate-400">
                  {m.speaker}
                </span>
                <div
                  className={`max-w-[90%] rounded-2xl px-3 py-2 leading-relaxed ${
                    m.speaker === "You"
                      ? "bg-sky-400/20 text-sky-100"
                      : m.speaker === "Maya"
                      ? "border border-amber-300/20 bg-amber-300/10 text-slate-100"
                      : "border border-white/10 bg-white/[0.06] text-slate-100"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.action && (
                    <button
                      onClick={() => {
                        setPanelOpen(false);
                        onCompanionAction(m.action!);
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-300 px-2.5 py-1 text-[11px] font-bold text-slate-950 transition hover:brightness-110"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>{m.action.label}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {micNote && (
            <div className="border-t border-white/10 bg-amber-400/10 px-3 py-1.5 text-[10px] text-amber-200">
              {micNote}
            </div>
          )}

          {/* Quick-Ask Chips */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-white/10 px-3 py-2">
            {QUICK_HELP_QUESTIONS[hostLang].map((q) => (
              <button
                key={q}
                onClick={() => handleAskQuestion(q)}
                className="shrink-0 rounded-full border border-white/12 bg-white/8 px-2.5 py-1 text-[10px] font-medium text-slate-200 transition hover:border-amber-300/50 hover:text-amber-200"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Voice Mic + Text Input + Goodbye */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskQuestion(inputText);
            }}
            className="flex items-center gap-1.5 border-t border-white/10 p-2.5"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                isListening
                  ? "animate-pulse bg-rose-500 text-white"
                  : "bg-sky-400/20 text-sky-300 hover:bg-sky-400/30"
              }`}
              title={isListening ? "Stop Listening" : "Talk with Your Voice"}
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
              placeholder="Talk or type ('How are you?', 'Dubai')..."
              className="min-w-0 flex-1 rounded-xl border border-white/12 bg-slate-950/70 px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-300/60"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-300 text-slate-950 transition hover:brightness-110"
              title="Send"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPanelOpen(false);
                onSayGoodbye();
              }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200 transition hover:bg-white/20"
              title="Wave Goodbye (Bye)"
            >
              <Hand className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Compact Always-Accessible Voice Companion Pill + 1-Tap Unmute/Mute Toggle */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setPanelOpen((o) => !o)}
          className="glass flex items-center gap-2 rounded-full border-amber-300/40 px-3 py-2 text-xs font-semibold text-white shadow-lg transition hover:border-amber-300"
          title="Talk to Kavizz & Maya (Voice AI Guide)"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-300/20 text-amber-300">
            {isListening ? (
              <Mic className="h-3.5 w-3.5 animate-pulse text-rose-400" />
            ) : (
              <MessageSquare className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="font-display text-xs font-bold">
            {labelForSelection}
          </span>
          <span className="hidden rounded-full bg-sky-400/20 px-1.5 py-0.5 text-[9px] font-bold text-sky-300 sm:inline">
            Voice AI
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
  );
}
