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
  Shuffle,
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

const WISH_CATEGORIES: { id: CaptionCategory; label: string }[] = [
  { id: "family", label: "Family & Friends" },
  { id: "romantic", label: "Romantic" },
  { id: "festive", label: "Festive Party" },
  { id: "inspirational", label: "Inspirational" },
  { id: "professional", label: "Professional" },
  { id: "status", label: "WhatsApp Status" },
];

/** Rounded rectangle path helper compatible with all browsers */
function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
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

/** Subtle celebratory firework starburst for upper corners */
function drawFireworkBurst(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  radius: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2;

  const rays = 18;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const inner = radius * 0.22;
    const outer = i % 2 === 0 ? radius : radius * 0.68;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(angle) * inner, by + Math.sin(angle) * inner);
    ctx.lineTo(bx + Math.cos(angle) * outer, by + Math.sin(angle) * outer);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(
      bx + Math.cos(angle) * (outer + 6),
      by + Math.sin(angle) * (outer + 6),
      i % 2 === 0 ? 3.2 : 2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}

/** Draw rich artistic architectural & festive motifs for all 10 postcard themes */
function drawPostcardMotif(
  ctx: CanvasRenderingContext2D,
  theme: PostcardTheme,
  w: number,
  h: number
) {
  ctx.save();
  const cx = w / 2;
  const baseY = h * 0.42;
  const motifAlpha = theme.isLight ? 0.24 : 0.26;
  ctx.globalAlpha = motifAlpha;
  ctx.strokeStyle = theme.accent;
  ctx.fillStyle = theme.accent;
  ctx.lineWidth = 2.6;

  switch (theme.motif) {
    case "lotus": {
      // Colombo Lotus Tower with blooming petal crown & radiant halo
      ctx.beginPath();
      ctx.arc(cx, baseY - 82, 128, 0, Math.PI * 2);
      ctx.globalAlpha = motifAlpha * 0.45;
      ctx.stroke();
      ctx.globalAlpha = motifAlpha;

      ctx.beginPath();
      ctx.moveTo(cx, baseY - 235);
      ctx.lineTo(cx, baseY - 126);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(
          cx + i * 22,
          baseY - 76 + Math.abs(i) * 11,
          22,
          56,
          i * 0.22,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 18, baseY - 24);
      ctx.lineTo(cx - 38, baseY + 125);
      ctx.moveTo(cx + 18, baseY - 24);
      ctx.lineTo(cx + 38, baseY + 125);
      ctx.stroke();
      break;
    }

    case "burj": {
      // Stepped Burj Khalifa spire + diagonal gala spotlights
      ctx.save();
      ctx.globalAlpha = motifAlpha * 0.55;
      ctx.strokeStyle = theme.accentSoft;
      for (let s = -2; s <= 2; s++) {
        if (s === 0) continue;
        ctx.beginPath();
        ctx.moveTo(cx + s * 22, baseY + 120);
        ctx.lineTo(cx + s * 210, baseY - 240);
        ctx.stroke();
      }
      ctx.restore();

      const widths = [10, 24, 42, 66, 94, 128, 166];
      widths.forEach((bw, idx) => {
        ctx.strokeRect(cx - bw / 2, baseY - 210 + idx * 44, bw, 44);
      });
      break;
    }

    case "globe": {
      // Luminous curved Earth horizon + meridian arcs + city light nodes
      ctx.beginPath();
      ctx.arc(cx, baseY + 360, 445, Math.PI * 1.13, Math.PI * 1.87);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, baseY + 380, 405, Math.PI * 1.16, Math.PI * 1.84);
      ctx.stroke();

      for (let m = -2; m <= 2; m++) {
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 360, 140 + Math.abs(m) * 90, 445, 0, Math.PI * 1.24, Math.PI * 1.76);
        ctx.globalAlpha = motifAlpha * 0.5;
        ctx.stroke();
      }
      ctx.globalAlpha = motifAlpha * 1.3;
      const nodes = [
        [cx - 210, baseY - 30],
        [cx - 95, baseY - 72],
        [cx + 15, baseY - 82],
        [cx + 135, baseY - 62],
        [cx + 225, baseY - 22],
      ];
      nodes.forEach(([nx, ny]) => {
        ctx.beginPath();
        ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case "arch": {
      // Monumental triumphal arch + ceremonial stepped crown + warm flame
      ctx.strokeRect(cx - 128, baseY - 124, 256, 22);
      ctx.strokeRect(cx - 112, baseY - 102, 224, 212);
      ctx.beginPath();
      ctx.arc(cx, baseY + 110, 62, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, baseY + 25);
      ctx.quadraticCurveTo(cx + 18, baseY + 55, cx, baseY + 84);
      ctx.quadraticCurveTo(cx - 18, baseY + 55, cx, baseY + 25);
      ctx.fill();
      break;
    }

    case "pagoda": {
      // Graceful multi-tiered Japanese pagoda + floating sakura petals
      const tiers = [
        { y: baseY - 165, w: 96 },
        { y: baseY - 112, w: 146 },
        { y: baseY - 56, w: 196 },
        { y: baseY + 4, w: 248 },
      ];
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 220);
      ctx.lineTo(cx, baseY - 165);
      ctx.stroke();
      tiers.forEach((t) => {
        ctx.beginPath();
        ctx.moveTo(cx - t.w / 2 - 20, t.y + 16);
        ctx.quadraticCurveTo(cx - t.w / 3, t.y + 4, cx, t.y - 12);
        ctx.quadraticCurveTo(cx + t.w / 3, t.y + 4, cx + t.w / 2 + 20, t.y + 16);
        ctx.stroke();
        ctx.strokeRect(cx - t.w * 0.34, t.y + 16, t.w * 0.68, 38);
      });
      // Drifting sakura petals
      ctx.fillStyle = theme.accent;
      for (let p = 0; p < 16; p++) {
        const px = 140 + ((p * 173) % (w - 280));
        const py = 180 + ((p * 139) % 420);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((p * 0.7) % Math.PI);
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "eiffel": {
      // Iconic Paris Eiffel Tower silhouette + sweeping golden beacon
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 225);
      ctx.quadraticCurveTo(cx - 24, baseY - 20, cx - 122, baseY + 125);
      ctx.moveTo(cx, baseY - 225);
      ctx.quadraticCurveTo(cx + 24, baseY - 20, cx + 122, baseY + 125);
      ctx.stroke();
      // Observation decks
      ctx.strokeRect(cx - 56, baseY - 45, 112, 14);
      ctx.strokeRect(cx - 88, baseY + 30, 176, 16);
      // Base arch
      ctx.beginPath();
      ctx.arc(cx, baseY + 125, 62, Math.PI, 0);
      ctx.stroke();
      // Sweeping spotlight beams from spire top
      ctx.globalAlpha = motifAlpha * 0.55;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 215);
      ctx.lineTo(cx - 380, baseY - 120);
      ctx.moveTo(cx, baseY - 215);
      ctx.lineTo(cx + 380, baseY - 120);
      ctx.stroke();
      break;
    }

    case "aurora": {
      // Sweeping Northern Lights aurora ribbons + snow-capped mountain silhouette
      ctx.save();
      ctx.lineWidth = 4;
      for (let r = 0; r < 4; r++) {
        ctx.strokeStyle = r % 2 === 0 ? theme.accent : theme.accentSoft;
        ctx.globalAlpha = motifAlpha * (0.95 - r * 0.16);
        ctx.beginPath();
        const yOff = baseY - 175 + r * 32;
        ctx.moveTo(110, yOff + 40);
        ctx.bezierCurveTo(
          w * 0.32,
          yOff - 80,
          w * 0.68,
          yOff + 90,
          w - 110,
          yOff - 30
        );
        ctx.stroke();
      }
      ctx.restore();
      // Minimalist mountain peaks
      ctx.beginPath();
      ctx.moveTo(140, baseY + 115);
      ctx.lineTo(340, baseY - 10);
      ctx.lineTo(500, baseY + 85);
      ctx.lineTo(670, baseY - 35);
      ctx.lineTo(860, baseY + 75);
      ctx.lineTo(1060, baseY + 115);
      ctx.stroke();
      break;
    }

    case "palms": {
      // Retro tropical sunset disc + curved palm trees
      ctx.save();
      ctx.globalAlpha = motifAlpha * 0.85;
      ctx.beginPath();
      ctx.arc(cx, baseY - 60, 145, Math.PI, 0);
      ctx.stroke();
      for (let sl = 0; sl < 5; sl++) {
        const sy = baseY - 60 - sl * 24;
        const half = Math.sqrt(Math.max(0, 145 * 145 - (sl * 24) * (sl * 24)));
        ctx.beginPath();
        ctx.moveTo(cx - half, sy);
        ctx.lineTo(cx + half, sy);
        ctx.stroke();
      }
      ctx.restore();

      // Left & right palm trunks + fronds
      [-1, 1].forEach((dir) => {
        const px = cx + dir * 270;
        const py = baseY + 120;
        const topX = cx + dir * 215;
        const topY = baseY - 95;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + dir * 18, baseY + 5, topX, topY);
        ctx.stroke();
        for (let f = 0; f < 6; f++) {
          const ang = -Math.PI + (f / 5) * Math.PI * 1.15;
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.quadraticCurveTo(
            topX + Math.cos(ang) * 48,
            topY + Math.sin(ang) * 35 - 12,
            topX + Math.cos(ang) * 86,
            topY + Math.sin(ang) * 58 + 18
          );
          ctx.stroke();
        }
      });
      break;
    }

    case "lanterns": {
      // Floating imperial sky lanterns with soft glow halos & tassels
      const lanterns = [
        { x: cx - 260, y: baseY - 85, s: 1.0 },
        { x: cx + 260, y: baseY - 65, s: 1.0 },
        { x: cx - 140, y: baseY - 170, s: 0.72 },
        { x: cx + 150, y: baseY - 155, s: 0.76 },
        { x: cx, y: baseY - 195, s: 0.85 },
      ];
      lanterns.forEach((l) => {
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(l.s, l.s);
        // Outer glow halo
        ctx.globalAlpha = motifAlpha * 0.55;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = motifAlpha * 1.25;
        drawRoundedRectPath(ctx, -28, -38, 56, 74, 22);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-16, -38);
        ctx.lineTo(16, -38);
        ctx.moveTo(-14, 36);
        ctx.lineTo(14, 36);
        ctx.moveTo(0, 36);
        ctx.lineTo(0, 62);
        ctx.stroke();
        ctx.restore();
      });
      break;
    }

    case "stars":
    default: {
      // Champagne Gala celestial starburst medallions & constellation arcs
      drawFireworkBurst(ctx, cx - 250, baseY - 75, 76, theme.accent, motifAlpha * 1.2);
      drawFireworkBurst(ctx, cx, baseY - 125, 92, theme.accentSoft, motifAlpha * 1.2);
      drawFireworkBurst(ctx, cx + 250, baseY - 75, 76, theme.accent, motifAlpha * 1.2);
      break;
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
  // Sender defaults blank so the postcard never hardcodes a personal name!
  const [sender, setSender] = useState<string>("");
  const [genIndex, setGenIndex] = useState<number>(0);
  const [message, setMessage] = useState<string>(() =>
    generateNewYearCaption("en", "family", location.city, 0)
  );
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const activeTheme =
    POSTCARD_THEMES.find((t) => t.id === themeId) || POSTCARD_THEMES[0];

  const applyGeneratedCaption = useCallback(
    (nextLang: PostcardLang, nextCat: CaptionCategory, nextIdx: number) => {
      setMessage(generateNewYearCaption(nextLang, nextCat, location.city, nextIdx));
    },
    [location.city]
  );

  // One-click "Surprise Me" shuffles theme + wish creatively!
  const handleSurpriseDesign = () => {
    const nextThemeIdx =
      (POSTCARD_THEMES.findIndex((t) => t.id === themeId) + 3) %
      POSTCARD_THEMES.length;
    const nextIdx = genIndex + 1;
    setThemeId(POSTCARD_THEMES[nextThemeIdx].id);
    setGenIndex(nextIdx);
    applyGeneratedCaption(lang, category, nextIdx);
  };

  // Render High-Resolution 1200x1500 Designer Postcard onto Canvas whenever inputs change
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

    // 1. Luxury Multi-Stop Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W * 0.45, H);
    bgGrad.addColorStop(0, activeTheme.bgTop);
    bgGrad.addColorStop(0.5, activeTheme.bgMid);
    bgGrad.addColorStop(1, activeTheme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft Dual Ambient Radial Auras
    const topAura = ctx.createRadialGradient(W / 2, H * 0.3, 40, W / 2, H * 0.3, 560);
    topAura.addColorStop(0, `${activeTheme.accentSoft}2c`);
    topAura.addColorStop(0.5, `${activeTheme.accent}16`);
    topAura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topAura;
    ctx.fillRect(0, 0, W, H);

    const botAura = ctx.createRadialGradient(W / 2, H * 0.85, 20, W / 2, H * 0.85, 480);
    botAura.addColorStop(0, `${activeTheme.accent}18`);
    botAura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = botAura;
    ctx.fillRect(0, 0, W, H);

    // 3. Soft Glowing Bokeh Light Orbs + Starlight Speckles
    const bokehOrbs = [
      [170, 260, 56, 0.09],
      [1020, 220, 72, 0.08],
      [220, 1220, 64, 0.07],
      [990, 1180, 52, 0.08],
      [880, 420, 40, 0.07],
      [310, 470, 44, 0.07],
    ];
    bokehOrbs.forEach(([ox, oy, or, oa], idx) => {
      ctx.save();
      ctx.globalAlpha = activeTheme.isLight ? oa * 1.2 : oa;
      ctx.fillStyle = idx % 2 === 0 ? activeTheme.accent : activeTheme.accentSoft;
      ctx.beginPath();
      ctx.arc(ox, oy, or, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.fillStyle = activeTheme.accent;
    for (let i = 0; i < 72; i++) {
      const sx = ((i * 197) % (W - 140)) + 70;
      const sy = ((i * 313) % (H * 0.52)) + 70;
      const sr = (i % 3) * 1.15 + 1.0;
      ctx.globalAlpha = activeTheme.isLight ? 0.28 : 0.24 + (i % 4) * 0.14;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. Celebratory Corner Firework Starbursts
    drawFireworkBurst(ctx, 185, 225, 68, activeTheme.accent, activeTheme.isLight ? 0.25 : 0.34);
    drawFireworkBurst(ctx, W - 185, 225, 68, activeTheme.accentSoft, activeTheme.isLight ? 0.24 : 0.34);

    // 5. Ornamental Double Gold Frame + Art-Deco Corner Accents
    ctx.strokeStyle = activeTheme.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(46, 46, W - 92, H - 92);
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);
    ctx.globalAlpha = 1;

    const corners: [number, number, number, number][] = [
      [46, 46, 1, 1],
      [W - 46, 46, -1, 1],
      [46, H - 46, 1, -1],
      [W - 46, H - 46, -1, -1],
    ];
    ctx.fillStyle = activeTheme.accent;
    ctx.strokeStyle = activeTheme.accent;
    ctx.lineWidth = 3;
    corners.forEach(([cx, cy, dx, dy]) => {
      // Diamond ornament
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx, cy + 12);
      ctx.lineTo(cx - 12, cy);
      ctx.closePath();
      ctx.fill();
      // Inner Art-Deco L-bracket
      ctx.beginPath();
      ctx.moveTo(cx + dx * 28, cy + dy * 58);
      ctx.lineTo(cx + dx * 28, cy + dy * 28);
      ctx.lineTo(cx + dx * 58, cy + dy * 28);
      ctx.stroke();
    });

    // 6. Architectural Landmark / Festive Motif
    drawPostcardMotif(ctx, activeTheme, W, H);

    // 7. Top Location Edition Pill Badge
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const locLabel = `✦  ${location.city.toUpperCase()}  •  ${location.country.toUpperCase()}  ✦`;
    ctx.font = '700 24px "Space Grotesk", "Inter", sans-serif';
    const badgeW = Math.min(W - 220, Math.max(420, ctx.measureText(locLabel).width + 72));
    ctx.save();
    drawRoundedRectPath(ctx, W / 2 - badgeW / 2, 114, badgeW, 54, 27);
    ctx.fillStyle = activeTheme.cardPanelBg;
    ctx.fill();
    ctx.strokeStyle = activeTheme.border;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = activeTheme.accent;
    ctx.fillText(locLabel, W / 2, 141);

    ctx.fillStyle = activeTheme.textSecondary;
    ctx.font = '500 22px "Inter", sans-serif';
    ctx.fillText(location.landmark, W / 2, 196);

    // 8. Giant Metallic-Gradient 2027 Display Emblem with Soft Glow
    ctx.save();
    const yearGrad = ctx.createLinearGradient(W / 2 - 240, 270, W / 2 + 240, 440);
    if (activeTheme.isLight) {
      yearGrad.addColorStop(0, "#92400e");
      yearGrad.addColorStop(0.5, "#d97706");
      yearGrad.addColorStop(1, "#78350f");
    } else {
      yearGrad.addColorStop(0, "#ffffff");
      yearGrad.addColorStop(0.35, activeTheme.accent);
      yearGrad.addColorStop(0.75, activeTheme.accentSoft);
      yearGrad.addColorStop(1, activeTheme.accent);
    }
    ctx.shadowColor = activeTheme.isLight
      ? "rgba(180, 83, 9, 0.2)"
      : `${activeTheme.accent}66`;
    ctx.shadowBlur = 28;
    ctx.fillStyle = yearGrad;
    ctx.font = '700 192px "Space Grotesk", "Inter", sans-serif';
    ctx.fillText("2027", W / 2, 362);
    ctx.restore();

    // Ornamental divider with center diamond
    ctx.strokeStyle = activeTheme.accent;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 240, 462);
    ctx.lineTo(W / 2 - 22, 462);
    ctx.moveTo(W / 2 + 22, 462);
    ctx.lineTo(W / 2 + 240, 462);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = activeTheme.accent;
    ctx.beginPath();
    ctx.moveTo(W / 2, 452);
    ctx.lineTo(W / 2 + 10, 462);
    ctx.lineTo(W / 2, 472);
    ctx.lineTo(W / 2 - 10, 462);
    ctx.closePath();
    ctx.fill();

    // 9. Multilingual Greeting Headline & Subtitle
    const headline = HEADLINES_BY_LANG[lang];
    ctx.fillStyle = activeTheme.textPrimary;
    const titleSize = lang === "ta" ? 40 : lang === "si" ? 46 : 52;
    ctx.font = `700 ${titleSize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Space Grotesk", sans-serif`;
    ctx.fillText(headline.title, W / 2, 534);

    ctx.fillStyle = activeTheme.accent;
    const subSize = lang === "all" ? 25 : 27;
    ctx.font = `500 ${subSize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif`;
    ctx.fillText(headline.subtitle, W / 2, 594);

    // 10. Frosted Luxury Message Panel for Crisp Full-Wish Legibility
    ctx.save();
    drawRoundedRectPath(ctx, 108, 650, W - 216, 560, 32);
    ctx.fillStyle = activeTheme.cardPanelBg;
    ctx.fill();
    ctx.strokeStyle = activeTheme.border;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Recipient Salutation inside Message Panel
    let bodyStartY = 740;
    if (recipient.trim()) {
      ctx.fillStyle = activeTheme.accent;
      ctx.font =
        '600 30px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif';
      ctx.fillText(`To: ${recipient.trim()}`, W / 2, 712);
      bodyStartY = 786;
    }

    // Full Custom / Generated Wish (Sinhala / Tamil / English Unicode)
    ctx.fillStyle = activeTheme.textPrimary;
    const bodySize = lang === "all" ? 29 : 33;
    ctx.font = `400 ${bodySize}px "Noto Sans Sinhala", "Noto Sans Tamil", "Inter", sans-serif`;
    drawWrappedText(
      ctx,
      message,
      W / 2,
      bodyStartY,
      W - 280,
      lang === "all" ? 50 : 56,
      8
    );

    // 11. Warm Signature + System Celebration Tour Footer (NO Personal Name!)
    ctx.fillStyle = activeTheme.accent;
    ctx.font =
      '600 33px "Noto Sans Sinhala", "Noto Sans Tamil", "Space Grotesk", sans-serif';
    ctx.fillText(
      sender.trim()
        ? `Warm Wishes, ${sender.trim()}`
        : "Wishing You Peace, Joy & Prosperity",
      W / 2,
      1286
    );

    // System Tour Stamp Pill at Bottom
    const footerStamp = "✦  WORLD NEW YEAR 2027 CELEBRATION TOUR  ✦";
    ctx.font = '600 20px "JetBrains Mono", "Inter", monospace';
    const stampW = Math.min(W - 200, ctx.measureText(footerStamp).width + 64);
    ctx.save();
    drawRoundedRectPath(ctx, W / 2 - stampW / 2, 1344, stampW, 44, 22);
    ctx.fillStyle = activeTheme.cardPanelBg;
    ctx.fill();
    ctx.strokeStyle = activeTheme.border;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = activeTheme.textSecondary;
    ctx.fillText(footerStamp, W / 2, 1366);
  }, [open, activeTheme, lang, recipient, sender, message, location]);

  if (!open) return null;

  const buildWhatsAppText = () => {
    const headline = HEADLINES_BY_LANG[lang].title;
    const toLine = recipient.trim() ? `To: ${recipient.trim()}\n\n` : "";
    const fromLine = sender.trim() ? `\n\n— ${sender.trim()}` : "";
    const pageUrl =
      typeof window !== "undefined" ? window.location.href : "";
    return `✨ *${headline}* ✨\n🌍 ${location.flag} ${location.city} — ${location.landmark}\n\n${toLine}${message}${fromLine}\n\n🎆 World New Year 2027 Celebration Tour: ${pageUrl}`;
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `New-Year-2027-Postcard-${location.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setShareFeedback("HD Postcard PNG downloaded! Ready to share on WhatsApp.");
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
        // Fall through to WhatsApp link
      }
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    setShareFeedback(
      "Opened WhatsApp with your full wish! Tip: Tap 'Download HD PNG' or 'Copy Image' to attach the postcard."
    );
    window.setTimeout(() => setShareFeedback(null), 4500);
  };

  const handleCopyCaption = () => {
    navigator.clipboard?.writeText(buildWhatsAppText()).catch(() => {});
    setCopiedText(true);
    window.setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-5">
      <div className="glass-gold flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-300/15 text-amber-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-white sm:text-base">
                2027 New Year Postcard Studio &amp; Full Wish Creator
              </h2>
              <p className="text-[11px] text-slate-300">
                10 Luxury Postcard Themes • English, සිංහල &amp; தமிழ் Full Wishes • HD WhatsApp Export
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
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 sm:gap-5 sm:p-5 lg:grid-cols-12">
          {/* Left: Live High-Res Postcard Canvas Preview */}
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 sm:p-4 lg:col-span-5">
            <canvas
              ref={canvasRef}
              className="max-h-[450px] w-auto max-w-full rounded-2xl border border-white/15 shadow-2xl"
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={handleSurpriseDesign}
                className="flex items-center gap-1.5 rounded-xl bg-amber-300/18 px-3 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-300/28"
                title="Try another postcard design & wish"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Surprise Design</span>
              </button>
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

          {/* Right: Language, 6 Wish Categories, 10 Designer Themes & Custom Writer */}
          <div className="flex flex-col space-y-3.5 lg:col-span-7">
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

            {/* 2. Smart Full New Year Wish & Caption Generator (6 Categories) */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                  2. Creative Full Wish Generator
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
                  <span>Generate Next Wish</span>
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {WISH_CATEGORIES.map((cat) => (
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

            {/* 3. Custom Message & Optional Names */}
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
                  From (Your Name — Optional)
                </label>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="Leave blank or type your name"
                  className="w-full rounded-xl border border-white/12 bg-slate-950/65 px-3 py-2 text-xs text-white outline-none focus:border-amber-300/60"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium text-slate-300">
                  Write or Edit Your Full Wish (English, සිංහල, or தமிழ்)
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
                  <span>{copiedText ? "Wish Copied!" : "Copy Text"}</span>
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

            {/* 4. 10 Designer Postcard Styles */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  3. Choose Postcard Design ({POSTCARD_THEMES.length} Luxury Themes)
                </label>
                <span className="text-[10px] text-amber-300/90">
                  {activeTheme.name}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {POSTCARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                      themeId === t.id
                        ? "border-amber-300 bg-amber-300/18 text-amber-200 shadow"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/12"
                    }`}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${t.bgTop}, ${t.bgMid}, ${t.accentSoft})`,
                        borderColor: t.accent,
                      }}
                      className="h-4 w-4 shrink-0 rounded-full border-2"
                    />
                    <span className="truncate">{t.name}</span>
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
