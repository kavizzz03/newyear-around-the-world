"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { CelebrationLocation } from "@/lib/locations";
import {
  CaptionCategory,
  HEADLINES_BY_LANG,
  POSTCARD_THEMES,
  PostcardLang,
  PostcardTheme,
  generateNewYearCaption,
} from "@/lib/postcardTemplates";

interface PostcardStudioModalProps {
  open: boolean;
  location: CelebrationLocation;
  onClose: () => void;
}

/** Word-wrap helper supporting English, Sinhala, Tamil & explicit newlines */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 9
): number {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    if (!words[0]) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  const trimmed = lines.slice(0, maxLines);
  let y = startY;
  for (const line of trimmed) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }
  return y;
}

/** Draw subtle artistic architectural motif onto the HD Postcard canvas */
function drawPostcardMotif(
  ctx: CanvasRenderingContext2D,
  theme: PostcardTheme,
  w: number,
  h: number
) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = theme.accent;
  ctx.fillStyle = theme.accent;
  ctx.lineWidth = 2.5;

  const cx = w / 2;
  const baseY = h * 0.43;

  if (theme.motif === "lotus") {
    // Stylized Colombo Lotus Tower & blooming petals
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 210);
    ctx.lineTo(cx, baseY - 120);
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(
        cx + i * 24,
        baseY - 78 + Math.abs(i) * 10,
        24,
        52,
        i * 0.26,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY - 26);
    ctx.lineTo(cx - 34, baseY + 110);
    ctx.moveTo(cx + 18, baseY - 26);
    ctx.lineTo(cx + 34, baseY + 110);
    ctx.stroke();
  } else if (theme.motif === "burj") {
    // Stepped Burj Khalifa spire silhouette
    const widths = [12, 28, 48, 72, 102, 138];
    widths.forEach((bw, idx) => {
      ctx.strokeRect(cx - bw / 2, baseY - 190 + idx * 46, bw, 46);
    });
  } else if (theme.motif === "globe") {
    // Luminous horizon Earth arc + latitude rings
    ctx.beginPath();
    ctx.arc(cx, baseY + 340, 420, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, baseY + 360, 380, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (theme.motif === "arch") {
    // Monumental triumphal arch (India Gate / Arc de Triomphe)
    ctx.strokeRect(cx - 110, baseY - 110, 220, 210);
    ctx.beginPath();
    ctx.arc(cx, baseY + 100, 58, Math.PI, 0);
    ctx.stroke();
  } else {
    // Delicate celestial firework starbursts
    for (let b = 0; b < 3; b++) {
      const bx = cx + (b - 1) * 260;
      const by = baseY - 90 + (b === 1 ? -40 : 20);
      for (let r = 0; r < 16; r++) {
        const a = (r / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(bx + Math.cos(a) * 16, by + Math.sin(a) * 16);
        ctx.lineTo(bx + Math.cos(a) * 68, by + Math.sin(a) * 68);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export default function PostcardStudioModal({
  open,
  location,
  onClose,
}: PostcardStudioModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [lang, setLang] = useState<PostcardLang>("en");
  const [category, setCategory] = useState<CaptionCategory>("family");
  const [themeId, setThemeId] = useState<string>(POSTCARD_THEMES[0].id);
  const [recipient, setRecipient] = useState<string>("Dear Friend & Family");
  const [sender, setSender] = useState<string>("Kavizz");
  const [genIndex, setGenIndex] = useState<number>(0);
  const [message, setMessage] = useState<string>(() =>
    generateNewYearCaption("en", "family", location.city, 0)
  );
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const activeTheme =
    POSTCARD_THEMES.find((t) => t.id === themeId) || POSTCARD_THEMES[0];

  // Regenerate suggested caption cleanly when user clicks Generate or switches language/tone
  const applyGeneratedCaption = useCallback(
    (nextLang: PostcardLang, nextCat: CaptionCategory, nextIdx: number) => {
      setMessage(generateNewYearCaption(nextLang, nextCat, location.city, nextIdx));
    },
    [location.city]
  );

  // Render High-Resolution 1200x1500 Postcard onto Canvas whenever inputs change
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1200;
    const H = 1500;
    canvas.width = W;
    canvas.height = H;

    // 1. Luxury Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bgGrad.addColorStop(0, activeTheme.bgTop);
    bgGrad.addColorStop(0.5, activeTheme.bgMid);
    bgGrad.addColorStop(1, activeTheme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft Ambient Radial Aura
    const aura = ctx.createRadialGradient(W / 2, H * 0.34, 40, W / 2, H * 0.34, 540);
    aura.addColorStop(0, `${activeTheme.accentSoft}24`);
    aura.addColorStop(0.55, `${activeTheme.accent}12`);
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // 3. Delicate Starlight Speckles
    ctx.fillStyle = activeTheme.accent;
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197) % (W - 120)) + 60;
      const sy = ((i * 313) % (H * 0.55)) + 60;
      const sr = (i % 3) * 1.1 + 1.0;
      ctx.globalAlpha = 0.25 + (i % 4) * 0.14;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Ornamental Double Gold Frame + Corner Filigree
    ctx.strokeStyle = activeTheme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, 66, W - 132, H - 132);
    ctx.globalAlpha = 1;

    // Corner diamonds
    const corners = [
      [48, 48],
      [W - 48, 48],
      [48, H - 48],
      [W - 48, H - 48],
    ];
    ctx.fillStyle = activeTheme.accent;
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx, cy + 12);
      ctx.lineTo(cx - 12, cy);
      ctx.closePath();
      ctx.fill();
    });

    // 5. Architectural Landmark / Celestial Motif
    drawPostcardMotif(ctx, activeTheme, W, H);

    // 6. Top Location Edition Pill
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = activeTheme.accent;
    ctx.font = '600 26px "Space Grotesk", "Inter", sans-serif';
    ctx.fillText(
      `✦  ${location.city.toUpperCase()}  •  ${location.country.toUpperCase()}  ✦`,
      W / 2,
      148
    );

    ctx.fillStyle = activeTheme.textSecondary;
    ctx.font = '400 22px "Inter", sans-serif';
    ctx.fillText(location.landmark, W / 2, 190);

    // 7. Giant Elegant 2027 Emblem
    ctx.fillStyle = activeTheme.accent;
    ctx.font = '700 186px "Space Grotesk", "Inter", sans-serif';
    ctx.fillText("2027", W / 2, 375);

    // Subtle divider line
    ctx.strokeStyle = activeTheme.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 220, 470);
    ctx.lineTo(W / 2 + 220, 470);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 8. Multilingual Greeting Headline
    const headline = HEADLINES_BY_LANG[lang];
    ctx.fillStyle = activeTheme.textPrimary;
    const titleSize = lang === "ta" ? 42 : lang === "si" ? 48 : 54;
    ctx.font = `700 ${titleSize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Space Grotesk", sans-serif`;
    ctx.fillText(headline.title, W / 2, 548);

    ctx.fillStyle = activeTheme.accent;
    const subSize = lang === "all" ? 26 : 28;
    ctx.font = `500 ${subSize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif`;
    ctx.fillText(headline.subtitle, W / 2, 608);

    // 9. Recipient Salutation
    if (recipient.trim()) {
      ctx.fillStyle = activeTheme.textSecondary;
      ctx.font =
        '600 30px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif';
      ctx.fillText(`To: ${recipient.trim()}`, W / 2, 708);
    }

    // 10. Custom Written / Generated Message Body (Sinhala / Tamil / English Unicode)
    ctx.fillStyle = activeTheme.textPrimary;
    const bodySize = lang === "all" ? 30 : 34;
    ctx.font = `400 ${bodySize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif`;
    drawWrappedText(
      ctx,
      message,
      W / 2,
      795,
      W - 220,
      lang === "all" ? 54 : 58,
      8
    );

    // 11. Warm Signature Footer
    ctx.strokeStyle = activeTheme.accent;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 180, 1250);
    ctx.lineTo(W / 2 + 180, 1250);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = activeTheme.accent;
    ctx.font =
      '600 34px "Noto Sans Sinhala", "Noto Sans Tamil", "Space Grotesk", sans-serif';
    ctx.fillText(
      sender.trim() ? `Warm Wishes, ${sender.trim()}` : "Warm New Year Wishes",
      W / 2,
      1312
    );

    ctx.fillStyle = activeTheme.textSecondary;
    ctx.globalAlpha = 0.78;
    ctx.font = '500 20px "JetBrains Mono", "Inter", monospace';
    ctx.fillText(
      "WORLD NEW YEAR 2027 3D CELEBRATION  •  HOSTED BY KAVIZZ",
      W / 2,
      1395
    );
    ctx.globalAlpha = 1;
  }, [open, activeTheme, lang, recipient, sender, message, location]);

  if (!open) return null;

  const buildWhatsAppText = () => {
    const headline = HEADLINES_BY_LANG[lang].title;
    const toLine = recipient.trim() ? `To: ${recipient.trim()}\n\n` : "";
    const fromLine = sender.trim() ? `\n\n— ${sender.trim()}` : "";
    const pageUrl =
      typeof window !== "undefined" ? window.location.href : "";
    return `✨ *${headline}* ✨\n🌍 ${location.flag} ${location.city} — ${location.landmark}\n\n${toLine}${message}${fromLine}\n\nExplore 3D World New Year 2027: ${pageUrl}`;
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `New-Year-2027-Postcard-${location.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setShareFeedback("HD Postcard PNG downloaded! Ready to attach in WhatsApp.");
    window.setTimeout(() => setShareFeedback(null), 3200);
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (blob && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setCopiedImg(true);
        setShareFeedback("Postcard image copied! Paste (Ctrl+V) directly into WhatsApp.");
        window.setTimeout(() => {
          setCopiedImg(false);
          setShareFeedback(null);
        }, 3000);
        return;
      }
    } catch {
      // fallback to download
    }
    handleDownloadPng();
  };

  const handleShareWhatsApp = async () => {
    const text = buildWhatsAppText();
    const canvas = canvasRef.current;

    // 1. Try native Web Share with HD Postcard PNG file (works great on Mobile WhatsApp & modern browsers)
    if (canvas && typeof navigator !== "undefined" && "share" in navigator) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png")
        );
        if (blob) {
          const file = new File(
            [blob],
            `New-Year-2027-${location.id}.png`,
            { type: "image/png" }
          );
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `Happy New Year 2027 — ${location.city}`,
              text,
              files: [file],
            });
            return;
          }
        }
      } catch {
        // User cancelled or file share unsupported — fall through to WhatsApp link
      }
    }

    // 2. Universal WhatsApp Share Link (opens WhatsApp App / WhatsApp Web with formatted trilingual greeting!)
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    setShareFeedback(
      "Opened WhatsApp with your message! Tip: Click 'Download PNG' or 'Copy Image' to also attach the postcard."
    );
    window.setTimeout(() => setShareFeedback(null), 4500);
  };

  const handleCopyCaption = () => {
    navigator.clipboard?.writeText(buildWhatsAppText()).catch(() => {});
    setCopiedText(true);
    window.setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6">
      <div className="glass-gold flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-300/15 text-amber-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white sm:text-base">
                2027 New Year Postcard Studio &amp; WhatsApp Creator
              </h2>
              <p className="text-[11px] text-slate-300">
                Supports English • සිංහල (Sinhala) • தமிழ் (Tamil) • HD WhatsApp Export
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-slate-200 transition hover:bg-white/20"
            title="Close Studio"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two-Column Studio Workspace */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-4 sm:p-5 lg:grid-cols-12">
          {/* Left: Live High-Res Postcard Canvas Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 p-4 lg:col-span-5">
            <canvas
              ref={canvasRef}
              className="max-h-[460px] w-auto max-w-full rounded-2xl border border-white/15 shadow-2xl"
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={handleDownloadPng}
                className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
              >
                <Download className="h-3.5 w-3.5 text-amber-300" />
                <span>Download HD PNG</span>
              </button>
              <button
                onClick={handleCopyImage}
                className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/20"
              >
                {copiedImg ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <ImageIcon className="h-3.5 w-3.5 text-sky-300" />
                )}
                <span>{copiedImg ? "Copied Image!" : "Copy Image"}</span>
              </button>
            </div>
          </div>

          {/* Right: Language, Theme, Smart Caption Generator & Custom Writer */}
          <div className="flex flex-col space-y-4 lg:col-span-7">
            {/* 1. Language Tabs */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                1. Choose Language (English / Sinhala / Tamil)
              </label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {(
                  [
                    { id: "en", label: "English" },
                    { id: "si", label: "සිංහල" },
                    { id: "ta", label: "தமிழ்" },
                    { id: "all", label: "All 3 Languages" },
                  ] as { id: PostcardLang; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLang(item.id);
                      applyGeneratedCaption(item.id, category, genIndex);
                    }}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      lang === item.id
                        ? "bg-amber-300 text-slate-950 shadow"
                        : "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/12"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Smart New Year Caption Generator */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                  2. Smart 2027 Caption &amp; Wish Generator
                </span>
                <button
                  onClick={() => {
                    const nextIdx = genIndex + 1;
                    setGenIndex(nextIdx);
                    applyGeneratedCaption(lang, category, nextIdx);
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-sky-400/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-400/30"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Generate New Caption</span>
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "family", label: "Family & Friends" },
                    { id: "professional", label: "Professional" },
                    { id: "inspirational", label: "Inspirational" },
                    { id: "status", label: "WhatsApp Status" },
                  ] as { id: CaptionCategory; label: string }[]
                ).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setCategory(cat.id);
                      applyGeneratedCaption(lang, cat.id, genIndex);
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                      category === cat.id
                        ? "bg-sky-400 text-slate-950"
                        : "bg-white/8 text-slate-300 hover:bg-white/15"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Custom Message & Names (Full Sinhala / Tamil / English Typing) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  To (Recipient Name)
                </label>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Dear Friend / ආදරණීය..."
                  className="w-full rounded-xl border border-white/12 bg-slate-950/65 px-3 py-2 text-xs text-white outline-none focus:border-amber-300/60"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-300">
                  From (Your Name)
                </label>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="Your name (e.g. Kavizz)"
                  className="w-full rounded-xl border border-white/12 bg-slate-950/65 px-3 py-2 text-xs text-white outline-none focus:border-amber-300/60"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-300">
                  Write or Edit Your Wish (English, සිංහල, or தமிழ்)
                </label>
                <button
                  onClick={handleCopyCaption}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-amber-200"
                >
                  {copiedText ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedText ? "Caption Copied!" : "Copy Text"}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your custom New Year 2027 wish in English, සිංහල, or தமிழ்..."
                className="w-full resize-none rounded-2xl border border-white/12 bg-slate-950/65 p-3 text-xs leading-relaxed text-white outline-none focus:border-amber-300/60"
              />
            </div>

            {/* 4. Designer Postcard Themes */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                3. Postcard Design Style
              </label>
              <div className="flex flex-wrap gap-1.5">
                {POSTCARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition ${
                      themeId === t.id
                        ? "border-amber-300 bg-amber-300/18 text-amber-200"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/12"
                    }`}
                  >
                    <span
                      style={{ background: t.bgMid, borderColor: t.accent }}
                      className="h-3.5 w-3.5 rounded-full border-2"
                    />
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {shareFeedback && (
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-[11px] font-medium text-emerald-200">
                {shareFeedback}
              </div>
            )}

            {/* 5. WhatsApp Send & Share Primary CTA */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={handleShareWhatsApp}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-3 font-display text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Postcard via WhatsApp</span>
              </button>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildWhatsAppText())}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-semibold text-white transition hover:border-emerald-400/50 hover:bg-white/15"
              >
                <Send className="h-3.5 w-3.5 text-emerald-400" />
                <span>WhatsApp Web</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
