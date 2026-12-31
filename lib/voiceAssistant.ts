/**
 * Free, Zero-API-Key Multilingual Browser Voice Assistant Engine
 * Supports English, Sinhala (සිංහල), and Tamil (தமிழ்) across ALL OSes & devices.
 * - Matches authentic native OS voices (Microsoft Thilini/Sameera for si-LK,
 *   Pallavi/Valluvar/Kumar/Saranya for ta-IN/ta-LK, Male/Female for English).
 * - Automatically falls back to crystal-clear phonetic speech if an OS lacks a
 *   native Sinhala or Tamil TTS voice pack, ensuring Kavizz & Maya ALWAYS speak aloud!
 */

export type VoiceSpeaker = "Kavizz" | "Maya";
export type VoiceLang = "en" | "si" | "ta";

interface BrowserSpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function stripEmojisForSpeech(text: string): string {
  return text
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();
}

class FreeVoiceAssistant {
  // Starts MUTED by default; agents only speak aloud once the user explicitly unmutes!
  private voiceEnabled = false;
  private recognition: BrowserSpeechRecognition | null = null;
  private listening = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private listenerAttached = false;

  private loadVoices(): SpeechSynthesisVoice[] {
    if (!this.isSpeechOutputSupported()) return [];
    if (!this.listenerAttached) {
      this.listenerAttached = true;
      window.speechSynthesis.addEventListener?.("voiceschanged", () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      });
    }
    const live = window.speechSynthesis.getVoices();
    if (live.length > 0) {
      this.cachedVoices = live;
    }
    return this.cachedVoices;
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public setVoiceEnabled(next: boolean): boolean {
    this.voiceEnabled = next;
    if (!next) {
      this.stopSpeaking();
    }
    return this.voiceEnabled;
  }

  public isSpeechOutputSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof SpeechSynthesisUtterance !== "undefined"
    );
  }

  public isMicSupported(): boolean {
    if (typeof window === "undefined") return false;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  public isListening(): boolean {
    return this.listening;
  }

  /**
   * Finds the best voice for speaker + language, and reports whether
   * a native Sinhala/Tamil voice is genuinely available on this OS.
   */
  private pickVoice(
    speaker: VoiceSpeaker,
    langCode: VoiceLang
  ): { voice: SpeechSynthesisVoice | null; hasNativeLang: boolean } {
    const voices = this.loadVoices();
    if (voices.length === 0) return { voice: null, hasNativeLang: false };

    const maleHints = [
      "male",
      "sameera",
      "valluvar",
      "kumar",
      "david",
      "mark",
      "guy",
      "daniel",
      "alex",
      "ryan",
      "andrew",
      "george",
      "ravi",
    ];
    const femaleHints = [
      "female",
      "thilini",
      "pallavi",
      "saranya",
      "kanimozhi",
      "zira",
      "aria",
      "jenny",
      "samantha",
      "victoria",
      "hazel",
      "susan",
      "heera",
      "neerja",
    ];
    const hints = speaker === "Kavizz" ? maleHints : femaleHints;

    const targetPrefix =
      langCode === "si" ? "si" : langCode === "ta" ? "ta" : "en";

    const nativePool = voices.filter((v) => {
      const l = v.lang.toLowerCase();
      const n = v.name.toLowerCase();
      if (langCode === "si") return l.startsWith("si") || n.includes("sinhala");
      if (langCode === "ta") return l.startsWith("ta") || n.includes("tamil");
      return l.startsWith(targetPrefix);
    });

    if (nativePool.length > 0) {
      const matched = nativePool.find((v) =>
        hints.some((h) => v.name.toLowerCase().includes(h))
      );
      return { voice: matched || nativePool[0], hasNativeLang: true };
    }

    // Fallback to Indian/British/US English voice (reads phonetic Sinhala/Tamil clearly!)
    const enPool = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
    const pool = enPool.length > 0 ? enPool : voices;
    const matched = pool.find((v) =>
      hints.some((h) => v.name.toLowerCase().includes(h))
    );
    return {
      voice: matched || pool[0] || null,
      hasNativeLang: langCode === "en",
    };
  }

  public stopSpeaking(): void {
    if (!this.isSpeechOutputSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  /**
   * Speaks text naturally. For Sinhala/Tamil, uses the native Sinhala/Tamil OS voice if present;
   * otherwise uses `phoneticFallback` (if provided) so every OS speaks clearly without silence!
   */
  public speak(
    rawText: string,
    speaker: VoiceSpeaker,
    lang: VoiceLang = "en",
    callbacks?: { onStart?: () => void; onEnd?: () => void },
    phoneticFallback?: string
  ): void {
    if (!this.voiceEnabled || !this.isSpeechOutputSupported()) {
      callbacks?.onEnd?.();
      return;
    }

    const { voice, hasNativeLang } = this.pickVoice(speaker, lang);
    const chosenText =
      !hasNativeLang && phoneticFallback ? phoneticFallback : rawText;
    const clean = stripEmojisForSpeech(chosenText);
    if (!clean) {
      callbacks?.onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);

      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang =
          lang === "si" ? "si-LK" : lang === "ta" ? "ta-IN" : "en-US";
      }

      // Smooth, natural, polite cadence for Kavizz (Male) & Maya (Female)
      utter.pitch = speaker === "Kavizz" ? 0.94 : 1.13;
      utter.rate = lang === "en" ? (speaker === "Kavizz" ? 0.97 : 1.0) : 0.93;
      utter.volume = 0.95;

      utter.onstart = () => callbacks?.onStart?.();
      utter.onend = () => callbacks?.onEnd?.();
      utter.onerror = () => callbacks?.onEnd?.();

      window.speechSynthesis.speak(utter);
    } catch {
      callbacks?.onEnd?.();
    }
  }

  public startListening(
    lang: VoiceLang,
    onTranscript: (text: string) => void,
    onError: (msg: string) => void,
    onEnd: () => void
  ): void {
    if (!this.isMicSupported()) {
      onError(
        lang === "si"
          ? "මෙම browser එකේ microphone සහාය නැත — කරුණාකර පහතින් type කරන්න!"
          : lang === "ta"
          ? "இந்த உலாவியில் மைக்ரோஃபோன் ஆதரவு இல்லை — கீழே தட்டச்சு செய்யுங்கள்!"
          : "Voice microphone is not supported in this browser—please type your message!"
      );
      onEnd();
      return;
    }

    this.stopListening();
    this.stopSpeaking();

    try {
      const win = window as unknown as {
        SpeechRecognition?: SpeechRecognitionCtor;
        webkitSpeechRecognition?: SpeechRecognitionCtor;
      };
      const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!Ctor) {
        onEnd();
        return;
      }

      const rec = new Ctor();
      rec.lang = lang === "si" ? "si-LK" : lang === "ta" ? "ta-IN" : "en-US";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          onTranscript(transcript);
        }
      };

      rec.onerror = (e) => {
        if (e.error === "not-allowed") {
          onError(
            lang === "si"
              ? "Microphone අවසරය අවහිර වී ඇත. කරුණාකර අවසර දෙන්න හෝ type කරන්න."
              : lang === "ta"
              ? "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அனுமதி அளிக்கவும் அல்லது தட்டச்சு செய்யவும்."
              : "Microphone permission was blocked. Please allow mic access or type below."
          );
        } else if (e.error !== "no-speech" && e.error !== "aborted") {
          onError(
            lang === "si"
              ? "හඬ හඳුනාගැනීමට නොහැකි විය — නැවත උත්සාහ කරන්න හෝ type කරන්න."
              : lang === "ta"
              ? "குரல் தெளிவாகக் கேட்கவில்லை — மீண்டும் முயற்சிக்கவும்."
              : "Couldn't catch that—try tapping the mic again or typing."
          );
        }
      };

      rec.onend = () => {
        this.listening = false;
        this.recognition = null;
        onEnd();
      };

      this.recognition = rec;
      this.listening = true;
      rec.start();
    } catch {
      this.listening = false;
      onError("Unable to start microphone right now—please type your question.");
      onEnd();
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.listening = false;
  }
}

export const voiceAssistant = new FreeVoiceAssistant();
