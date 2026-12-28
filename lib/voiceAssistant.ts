/**
 * Free, Zero-API-Key Browser Voice Assistant Engine
 * Uses native Web Speech API (speechSynthesis + SpeechRecognition)
 * with distinct Male (Kavizz) and Female (Maya) voice matching and safe fallbacks.
 */

export type VoiceSpeaker = "Kavizz" | "Maya";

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
  private voiceEnabled = true;
  private recognition: BrowserSpeechRecognition | null = null;
  private listening = false;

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

  private pickVoice(
    speaker: VoiceSpeaker,
    langCode: "en" | "si" | "ta"
  ): SpeechSynthesisVoice | null {
    if (!this.isSpeechOutputSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const targetPrefix =
      langCode === "si" ? "si" : langCode === "ta" ? "ta" : "en";
    const langVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(targetPrefix)
    );
    const pool = langVoices.length > 0 ? langVoices : voices;

    const maleHints = [
      "male",
      "david",
      "mark",
      "guy",
      "daniel",
      "alex",
      "ryan",
      "andrew",
      "george",
    ];
    const femaleHints = [
      "female",
      "zira",
      "aria",
      "jenny",
      "samantha",
      "victoria",
      "hazel",
      "susan",
      "natasha",
    ];
    const hints = speaker === "Kavizz" ? maleHints : femaleHints;

    const matched = pool.find((v) =>
      hints.some((h) => v.name.toLowerCase().includes(h))
    );
    return matched || pool[0] || null;
  }

  public stopSpeaking(): void {
    if (!this.isSpeechOutputSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  public speak(
    rawText: string,
    speaker: VoiceSpeaker,
    lang: "en" | "si" | "ta" = "en",
    callbacks?: { onStart?: () => void; onEnd?: () => void }
  ): void {
    if (!this.voiceEnabled || !this.isSpeechOutputSupported()) {
      callbacks?.onEnd?.();
      return;
    }

    const clean = stripEmojisForSpeech(rawText);
    if (!clean) {
      callbacks?.onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      const voice = this.pickVoice(speaker, lang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang =
          lang === "si" ? "si-LK" : lang === "ta" ? "ta-IN" : "en-US";
      }

      // Natural distinct pitch & calm warm cadence for Kavizz (Male) vs Maya (Female)
      utter.pitch = speaker === "Kavizz" ? 0.94 : 1.14;
      utter.rate = speaker === "Kavizz" ? 0.98 : 1.02;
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
    lang: "en" | "si" | "ta",
    onTranscript: (text: string) => void,
    onError: (msg: string) => void,
    onEnd: () => void
  ): void {
    if (!this.isMicSupported()) {
      onError("Voice microphone is not supported in this browser—please type your message!");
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
          onError("Microphone permission was blocked. Please allow mic access or type below.");
        } else if (e.error !== "no-speech" && e.error !== "aborted") {
          onError("Couldn't catch that—try tapping the mic again or typing.");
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
