"use client";

import React, { useEffect, useState } from "react";
import { Activity, Cpu, Radio, ShieldCheck, Clock } from "lucide-react";
import type { ArgusState } from "./ArgusAvatar";

interface ArgusHudProps {
  state: ArgusState;
  model: string;
  provider: "ollama" | "gemini";
  configured: boolean | null;
  elapsed: number | null;
  voiceEnabled: boolean;
}

export default function ArgusHud({
  state,
  model,
  provider,
  configured,
  elapsed,
  voiceEnabled,
}: ArgusHudProps) {
  const [istTime, setIstTime] = useState<string>("--:--:-- IST");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const formatted = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setIstTime(`${formatted.toUpperCase()} IST`);
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const stateColor =
    state === "LISTENING"
      ? "text-emerald-300 border-emerald-400/40 bg-emerald-500/10"
      : state === "THINKING"
      ? "text-amber-300 border-amber-400/40 bg-amber-500/10"
      : state === "SPEAKING"
      ? "text-cyan-200 border-cyan-300/50 bg-cyan-400/15"
      : "text-cyan-300/90 border-cyan-500/25 bg-slate-900/50";

  return (
    <div className="mx-auto mb-3 flex w-full max-w-[770px] flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/20 bg-slate-950/60 px-3 py-1.5 font-mono text-[10px] tracking-wider text-slate-300 backdrop-blur-md">
      {/* Left: Core State & Engine */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-semibold ${stateColor}`}>
          <Activity size={11} className={state !== "IDLE" ? "animate-pulse" : ""} />
          {state}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded border border-slate-700/60 bg-slate-900/60 px-2 py-0.5 text-cyan-200/90">
          <Cpu size={11} />
          {provider.toUpperCase()} · {model}
        </span>

        <span className="hidden items-center gap-1.5 rounded border border-slate-700/60 bg-slate-900/60 px-2 py-0.5 sm:inline-flex">
          <Radio size={11} className={voiceEnabled ? "text-emerald-300" : "text-slate-500"} />
          VOICE {voiceEnabled ? "ACTIVE" : "MUTED"}
        </span>
      </div>

      {/* Right: Latency, Status & Live IST Clock */}
      <div className="flex items-center gap-2.5">
        {elapsed !== null && (
          <span className="hidden text-emerald-300/90 md:inline">
            {(elapsed / 1000).toFixed(1)}s LATENCY
          </span>
        )}

        <span className="inline-flex items-center gap-1 text-slate-400">
          <ShieldCheck
            size={11}
            className={configured === false ? "text-amber-400" : "text-emerald-400"}
          />
          {configured === false ? "DEGRADED" : "NOMINAL"}
        </span>

        <span className="inline-flex items-center gap-1 border-l border-slate-700/70 pl-2.5 text-cyan-300">
          <Clock size={11} />
          {istTime}
        </span>
      </div>
    </div>
  );
}