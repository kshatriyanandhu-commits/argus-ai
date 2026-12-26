"use client";

import React from "react";

export type ArgusState = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING";

interface ArgusAvatarProps {
  state: ArgusState;
  imageUrl?: string;
}

const stateStyles: Record<
  ArgusState,
  { ring: string; glow: string; label: string; badge: string }
> = {
  IDLE: {
    ring: "border-cyan-500/50",
    glow: "shadow-[0_0_20px_rgba(6,182,212,0.25)]",
    label: "STANDBY",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
  },
  LISTENING: {
    ring: "border-emerald-400 animate-pulse",
    glow: "shadow-[0_0_30px_rgba(52,211,153,0.55)]",
    label: "LISTENING",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-400/60",
  },
  THINKING: {
    ring: "border-amber-400 animate-pulse",
    glow: "shadow-[0_0_30px_rgba(251,191,36,0.5)]",
    label: "PROCESSING",
    badge: "bg-amber-500/20 text-amber-300 border-amber-400/60",
  },
  SPEAKING: {
    ring: "border-cyan-300",
    glow: "shadow-[0_0_35px_rgba(34,211,238,0.65)]",
    label: "TRANSMITTING",
    badge: "bg-cyan-400/25 text-cyan-100 border-cyan-300/70",
  },
};

export default function ArgusAvatar({
  state,
  imageUrl = "/argus.png",
}: ArgusAvatarProps) {
  const style = stateStyles[state];

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-500/20 bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="flex w-full items-center justify-between font-mono text-[10px] tracking-widest text-cyan-400/80">
        <span>ARGUS // AVATAR</span>
        <span className={`rounded border px-2 py-0.5 ${style.badge}`}>
          {style.label}
        </span>
      </div>

      <div
        className={`relative h-44 w-44 overflow-hidden rounded-full border-2 transition-all duration-300 ${style.ring} ${style.glow}`}
      >
        <img
          src={imageUrl}
          alt="ARGUS Avatar"
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        {state === "SPEAKING" && (
          <div className="absolute inset-x-0 bottom-0 flex h-8 items-end justify-center gap-1 bg-gradient-to-t from-slate-950/90 to-transparent pb-2">
            <span className="h-3 w-1 animate-bounce rounded-full bg-cyan-300 [animation-delay:0ms]" />
            <span className="h-5 w-1 animate-bounce rounded-full bg-cyan-200 [animation-delay:120ms]" />
            <span className="h-4 w-1 animate-bounce rounded-full bg-cyan-300 [animation-delay:240ms]" />
            <span className="h-6 w-1 animate-bounce rounded-full bg-cyan-100 [animation-delay:80ms]" />
            <span className="h-3 w-1 animate-bounce rounded-full bg-cyan-300 [animation-delay:180ms]" />
          </div>
        )}
      </div>

      <div className="w-full rounded-lg border border-cyan-500/15 bg-black/40 px-3 py-1.5 font-mono text-[10px] text-cyan-300/80">
        CORE:{" "}
        {state === "IDLE"
          ? "Nominal"
          : state === "THINKING"
          ? "Running inference..."
          : state === "LISTENING"
          ? "Audio stream open"
          : "Voice output active"}
      </div>
    </div>
  );
}
