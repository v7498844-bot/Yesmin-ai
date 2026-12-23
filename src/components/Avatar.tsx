import React from "react";
import { YasminState } from "../hooks/useYasmin";

interface AvatarProps {
  state: YasminState;
  onTap: () => void;
  activeTool?: string | null;
}

export const Avatar: React.FC<AvatarProps> = ({ state, onTap, activeTool }) => {
  const getAuraColor = () => {
    switch (state) {
      case "listening":
        return "from-cyan-500/40 via-blue-500/30 to-purple-500/40 border-cyan-400 shadow-cyan-500/50";
      case "thinking":
        return "from-amber-500/40 via-purple-500/40 to-pink-500/40 border-amber-400 shadow-amber-500/50";
      case "speaking":
        return "from-purple-500/50 via-pink-500/40 to-cyan-500/40 border-pink-400 shadow-pink-500/60";
      case "error":
        return "from-red-500/40 via-rose-500/30 to-red-600/40 border-red-500 shadow-red-500/50";
      default:
        return "from-purple-600/30 via-indigo-600/20 to-pink-600/30 border-purple-500/40 shadow-purple-500/30";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center my-4 cursor-pointer group" onClick={onTap}>
      <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
        {/* Glowing Aura Rings */}
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-tr ${getAuraColor()} blur-xl opacity-70 transition-all duration-700 ${
            state === "speaking" || state === "listening" ? "animate-ping scale-110" : "animate-pulse"
          }`}
        />
        <div
          className={`absolute -inset-2 rounded-full border-2 ${
            state === "listening"
              ? "border-cyan-400 animate-spin"
              : state === "speaking"
              ? "border-pink-400 animate-pulse"
              : state === "thinking"
              ? "border-amber-400 animate-spin"
              : "border-purple-500/40"
          } opacity-75`}
          style={{ animationDuration: state === "listening" ? "8s" : "4s" }}
        />

        {/* Anime Avatar Container (SVG / CSS Artwork) */}
        <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b from-slate-900 to-purple-950 border-2 border-purple-400/50 overflow-hidden shadow-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
          {/* Background Ambient Glow */}
          <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 via-transparent to-pink-500/20" />

          {/* SVG Anime Girl Portrait */}
          <svg viewBox="0 0 200 200" className="w-full h-full object-cover">
            <defs>
              <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="50%" stopColor="#312e81" />
                <stop offset="100%" stopColor="#4c1d95" />
              </linearGradient>
              <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbcfe8" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="topGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>

            {/* Back Hair */}
            <path d="M40 90 Q30 160 80 180 Q100 190 120 180 Q170 160 160 90 Z" fill="url(#hairGrad)" />

            {/* Shoulders / Peach Top */}
            <path d="M50 170 Q100 150 150 170 L170 200 L30 200 Z" fill="url(#topGrad)" />
            <circle cx="100" cy="155" r="8" fill="#fbcfe8" opacity="0.8" />

            {/* Face Base */}
            <ellipse cx="100" cy="100" rx="42" ry="48" fill="#fce7f3" />

            {/* Eyes */}
            {/* Left Eye */}
            <ellipse cx="80" cy="95" rx="8" ry="11" fill="#0f172a" />
            <circle cx="78" cy="92" r="3" fill="#38bdf8" />
            <circle cx="82" cy="98" r="1.5" fill="#ffffff" />
            {/* Right Eye */}
            <ellipse cx="120" cy="95" rx="8" ry="11" fill="#0f172a" />
            <circle cx="118" cy="92" r="3" fill="#38bdf8" />
            <circle cx="122" cy="98" r="1.5" fill="#ffffff" />

            {/* Eyelashes / Eyebrows */}
            <path d="M70 85 Q80 80 90 85" stroke="#1e1b4b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M110 85 Q120 80 130 85" stroke="#1e1b4b" strokeWidth="2.5" fill="none" strokeLinecap="round" />

            {/* Blush */}
            <ellipse cx="72" cy="107" rx="6" ry="3" fill="#f43f5e" opacity="0.4" />
            <ellipse cx="128" cy="107" rx="6" ry="3" fill="#f43f5e" opacity="0.4" />

            {/* Nose & Smile */}
            <circle cx="100" cy="106" r="1.5" fill="#db2777" opacity="0.6" />
            <path
              d={state === "speaking" ? "M90 118 Q100 130 110 118" : "M92 118 Q100 125 108 118"}
              stroke="#be185d"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Bangs / Front Hair */}
            <path d="M55 70 Q80 100 100 75 Q120 100 145 70 Q130 50 100 55 Q70 50 55 70 Z" fill="url(#hairGrad)" />
            <path d="M60 70 Q75 110 90 85" fill="url(#hairGrad)" />
            <path d="M140 70 Q125 110 110 85" fill="url(#hairGrad)" />
          </svg>

          {/* Orbiting particles during thinking */}
          {state === "thinking" && (
            <div className="absolute inset-0 animate-spin" style={{ animationDuration: "3s" }}>
              <div className="absolute top-2 left-1/2 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-lg shadow-amber-400 animate-ping" />
              <div className="absolute bottom-2 left-1/4 w-2 h-2 rounded-full bg-pink-400 shadow-lg shadow-pink-400" />
            </div>
          )}
        </div>
      </div>

      {/* Status & Tool Badge */}
      <div className="mt-3 flex flex-col items-center">
        <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900/90 border border-purple-500/30 shadow-lg">
          <span
            className={`w-2 h-2 rounded-full ${
              state === "listening"
                ? "bg-cyan-400 animate-ping"
                : state === "speaking"
                ? "bg-pink-400 animate-pulse"
                : state === "thinking"
                ? "bg-amber-400 animate-pulse"
                : state === "error"
                ? "bg-red-500"
                : "bg-purple-400"
            }`}
          />
          <span className="text-xs font-semibold tracking-wide text-slate-200 capitalize">
            {state === "disconnected" && "Tap orb to connect"}
            {state === "connecting" && "Connecting to Yasmin..."}
            {state === "listening" && "Listening..."}
            {state === "thinking" && (activeTool ? `Executing ${activeTool}...` : "Thinking...")}
            {state === "speaking" && "Yasmin is speaking..."}
            {state === "error" && "Connection error"}
          </span>
        </div>
      </div>
    </div>
  );
};
