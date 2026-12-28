import { convertFileSrc } from "@tauri-apps/api/core";
import { Music } from "lucide-react";
import { TrackItem } from "../../../../types/Track";
import { CardThemePreset } from "./cardThemes";

export interface ShareLyricsCardProps {
  track: TrackItem | null;
  lyrics: string;
  theme: CardThemePreset;
  showCover: boolean;
  showBrand: boolean;
}

export function ShareLyricsCard({
  track,
  lyrics,
  theme,
  showCover,
  showBrand,
}: ShareLyricsCardProps) {
  return (
    <div
      className="relative w-full max-w-[380px] rounded-2xl p-6 shadow-2xl overflow-hidden select-none transition-all duration-300"
      style={{
        background: `linear-gradient(155deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
        color: theme.text,
        border: `1px solid ${theme.border}`,
      }}
    >
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: theme.accent }}
        aria-hidden="true"
      />

      {/* Track Header */}
      <div className="relative flex items-center gap-3.5 mb-6">
        {showCover && (
          <div
            className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center flex-none shadow-md"
            style={{
              backgroundColor: "rgba(0,0,0,0.22)",
              border: `1px solid ${theme.border}`,
            }}
          >
            {track?.artwork_path ? (
              <img
                src={convertFileSrc(track.artwork_path)}
                alt={track.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Music size={18} style={{ color: theme.accent }} aria-hidden="true" />
            )}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold" style={{ color: theme.text }}>
            {track?.title ?? "Unknown Track"}
          </div>
          <div className="truncate text-xs mt-0.5" style={{ color: theme.subtext }}>
            {track?.artist ?? "Unknown Artist"}
          </div>
        </div>
      </div>

      {/* Lyric Quote */}
      <blockquote
        className="relative text-xl font-bold leading-snug tracking-tight whitespace-pre-line break-words my-2"
        style={{ color: theme.text }}
      >
        <span
          className="block text-2xl leading-none mb-1 opacity-75 font-serif"
          style={{ color: theme.accent }}
          aria-hidden="true"
        >
          “
        </span>
        {lyrics || "Select lyrics to preview your card..."}
      </blockquote>

      {/* Footer Brand */}
      {showBrand && (
        <div
          className="relative mt-6 pt-3 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em]"
          style={{
            borderTop: `1px solid ${theme.border}`,
            color: theme.subtext,
          }}
        >
          <span className="inline-flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: theme.accent }}
              aria-hidden="true"
            />
            Llora
          </span>
          <span style={{ color: theme.accent }}>Lyrics</span>
        </div>
      )}
    </div>
  );
}
