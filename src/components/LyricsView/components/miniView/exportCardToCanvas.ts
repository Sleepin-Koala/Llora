import { convertFileSrc } from "@tauri-apps/api/core";
import type { ShareLyricsCardProps } from "./shareLyricsCard";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export async function exportCardToCanvas({
  track,
  lyrics,
  theme,
  showCover,
  showBrand,
}: ShareLyricsCardProps): Promise<HTMLCanvasElement> {
  const width = 840;
  const pad = 64;
  const contentWidth = width - pad * 2;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.font = '700 42px "Manrope", sans-serif';
  const wrappedLines = wrapCanvasText(ctx, lyrics || " ", contentWidth);
  const lineHeight = 56;
  const headerHeight = 96;
  const quoteTopGap = 48;
  const footerHeight = showBrand ? 96 : 24;
  const height = Math.max(
    520,
    pad + headerHeight + quoteTopGap + wrappedLines.length * lineHeight + footerHeight + pad
  );

  canvas.width = width;
  canvas.height = height;

  const grad = ctx.createLinearGradient(0, 0, width * 0.85, height);
  grad.addColorStop(0, theme.bgFrom);
  grad.addColorStop(1, theme.bgTo);
  roundRectPath(ctx, 0, 0, width, height, 36);
  ctx.fillStyle = grad;
  ctx.fill();

  let textX = pad;
  if (showCover) {
    const coverSize = 92;
    ctx.save();
    roundRectPath(ctx, pad, pad, coverSize, coverSize, 16);
    ctx.clip();
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(pad, pad, coverSize, coverSize);

    if (track?.artwork_path) {
      try {
        const res = await fetch(convertFileSrc(track.artwork_path));
        const blob = await res.blob();
        const bitmap = await createImageBitmap(blob);
        ctx.drawImage(bitmap, pad, pad, coverSize, coverSize);
        bitmap.close();
      } catch {
        // Ignore cover fetch failure; fallback box remains visible
      }
    }
    ctx.restore();
    textX = pad + coverSize + 24;
  }

  ctx.fillStyle = theme.text;
  ctx.font = '600 28px "Manrope", sans-serif';
  ctx.fillText(track?.title ?? "Unknown Track", textX, pad + 38, width - textX - pad);

  ctx.fillStyle = theme.subtext;
  ctx.font = '400 22px "Manrope", sans-serif';
  ctx.fillText(track?.artist ?? "Unknown Artist", textX, pad + 72, width - textX - pad);

  const quoteY = pad + headerHeight + 36;
  ctx.fillStyle = theme.accent;
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText("“", pad, quoteY);

  ctx.fillStyle = theme.text;
  ctx.font = '700 42px "Manrope", sans-serif';
  let y = quoteY + 52;
  for (const line of wrappedLines) {
    ctx.fillText(line, pad, y);
    y += lineHeight;
  }

  if (showBrand) {
    const footerY = height - pad - 12;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, footerY - 38);
    ctx.lineTo(width - pad, footerY - 38);
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(pad + 8, footerY - 7, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.subtext;
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText("LLORA", pad + 28, footerY);

    ctx.fillStyle = theme.accent;
    const tagText = "LYRICS";
    const tagWidth = ctx.measureText(tagText).width;
    ctx.fillText(tagText, width - pad - tagWidth, footerY);
  }

  return canvas;
}
