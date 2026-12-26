"use client";

import React from "react";

export type ArgusState = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING";

interface ArgusAvatarProps {
  state: ArgusState;
  imageUrl?: string;
  compact?: boolean;
}

const stateConfig: Record<
  ArgusState,
  { ring: string; glow: string; label: string; color: string }
> = {
  IDLE: {
    ring: "border-cyan-400/40",
    glow: "shadow-[0_0_50px_rgba(34,211,238,0.22)]",
    label: "STANDBY",
    color: "text-cyan-300",
  },
  LISTENING: {
    ring: "border-emerald-400/80",
    glow: "shadow-[0_0_65px_rgba(52,211,153,0.45)]",
    label: "LISTENING",
    color: "text-emerald-300",
  },
  THINKING: {
    ring: "border-amber-400/80",
    glow: "shadow-[0_0_65px_rgba(251,191,36,0.4)]",
    label: "PROCESSING",
    color: "text-amber-300",
  },
  SPEAKING: {
    ring: "border-cyan-300",
    glow: "shadow-[0_0_75px_rgba(34,211,238,0.6)]",
    label: "TRANSMITTING",
    color: "text-cyan-200",
  },
};

export default function ArgusAvatar({
  state,
  imageUrl = "/argus.png",
  compact = false,
}: ArgusAvatarProps) {
  const cfg = stateConfig[state];
  const sizeClass = compact ? "h-24 w-24" : "h-56 w-56 md:h-64 md:w-64";

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Ambient Radial Aura */}
      <div
        className={`animate-argus-pulse pointer-events-none absolute rounded-full blur-3xl transition-colors duration-500 ${
          compact ? "h-28 w-28" : "h-72 w-72"
        } ${
          state === "LISTENING"
            ? "bg-emerald-500/20"
            : state === "THINKING"
            ? "bg-amber-500/20"
            : "bg-cyan-500/20"
        }`}
      />

      {/* Floating Avatar Core */}
      <div className="animate-argus-float relative flex items-center justify-center">
        {/* Rotating Outer Reticle Ring */}
        <div
          className={`pointer-events-none absolute rounded-full border border-dashed border-cyan-400/30 ${
            compact ? "h-28 w-28" : "h-72 w-72"
          } ${state === "THINKING" ? "animate-spin" : "animate-[spin_24s_linear_infinite]"}`}
        />

        {/* Avatar Sphere */}
        <div
          className={`relative overflow-hidden rounded-full border-2 transition-all duration-500 ${sizeClass} ${cfg.ring} ${cfg.glow}`}
        >
          <img
            src={imageUrl}
            alt="ARGUS Avatar"
            className="h-full w-full object-cover"
          />

          {/* Subtle Holographic Scanline */}
          <div className="animate-argus-scan pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-cyan-300/10 to-transparent" />

          {/* Audio Visualizer Overlay */}
          {(state === "SPEAKING" || state === "LISTENING") && (
            <div className="absolute inset-x-0 bottom-0 flex h-12 items-end justify-center gap-1.5 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent pb-3">
              {[0, 120, 240, 80, 180, 60].map((delay, i) => (
                <span
                  key={i}
                  className={`w-1.5 rounded-full animate-bounce ${
                    state === "LISTENING" ? "bg-emerald-300" : "bg-cyan-300"
                  }`}
                  style={{
                    height: `${i % 2 === 0 ? 14 : 24}px`,
                    animationDelay: `${delay}ms`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Minimal Status Pill */}
      {!compact && (
        <div className="mt-5 flex items-center gap-2 rounded-full border border-cyan-500/25 bg-slate-950/60 px-4 py-1 font-mono text-[11px] tracking-[0.2em] backdrop-blur-md">
          <span
            className={`h-2 w-2 rounded-full ${
              state === "LISTENING"
                ? "bg-emerald-400 animate-ping"
                : state === "THINKING"
                ? "bg-amber-400 animate-pulse"
                : state === "SPEAKING"
                ? "bg-cyan-300 animate-pulse"
                : "bg-cyan-400/70"
            }`}
          />
          <span className={cfg.color}>ARGUS // {cfg.label}</span>
        </div>
      )}
    </div>
  );
}