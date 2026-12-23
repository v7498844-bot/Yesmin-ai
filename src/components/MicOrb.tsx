import React, { useRef } from "react";
import { Mic, MicOff, Power, Radio } from "lucide-react";
import { YasminState } from "../hooks/useYasmin";

interface MicOrbProps {
  state: YasminState;
  isMuted: boolean;
  onToggleSession: () => void;
  onToggleMute: () => void;
}

export const MicOrb: React.FC<MicOrbProps> = ({ state, isMuted, onToggleSession, onToggleMute }) => {
  const longPressTimer = useRef<any>(null);
  const isConnected = state !== "disconnected" && state !== "error";

  const handleTouchStart = () => {
    if (!isConnected) return;
    longPressTimer.current = setTimeout(() => {
      onToggleMute();
      if ("vibrate" in navigator) navigator.vibrate(50);
    }, 600); // long press 600ms to mute
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center my-6">
      <div className="relative flex items-center justify-center">
        {/* Outer Pulsing Waves */}
        {isConnected && (
          <>
            <div className="absolute -inset-6 rounded-full bg-purple-500/20 animate-ping" style={{ animationDuration: "3s" }} />
            <div className="absolute -inset-12 rounded-full bg-pink-500/10 animate-pulse" style={{ animationDuration: "4s" }} />
          </>
        )}

        {/* Main Orb Button */}
        <button
          onClick={() => {
            onToggleSession();
            if ("vibrate" in navigator) navigator.vibrate(30);
          }}
          onMouseDown={handleTouchStart}
          onMouseUp={handleTouchEnd}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 transform active:scale-95 ${
            isConnected
              ? isMuted
                ? "bg-gradient-to-tr from-amber-600 to-red-600 shadow-amber-500/50 border-2 border-amber-400"
                : "bg-gradient-to-tr from-cyan-600 via-purple-600 to-pink-600 shadow-purple-500/60 border-2 border-cyan-400 animate-pulse"
              : "bg-gradient-to-tr from-slate-800 to-slate-900 border-2 border-purple-500/30 hover:border-purple-500/60 shadow-slate-900/80"
          }`}
          aria-label={isConnected ? "End or Mute Session" : "Start Live Session"}
        >
          {isConnected ? (
            isMuted ? (
              <MicOff className="w-10 h-10 text-amber-200 animate-bounce" />
            ) : (
              <Radio className="w-10 h-10 text-cyan-200 animate-pulse" />
            )
          ) : (
            <Power className="w-10 h-10 text-purple-300" />
          )}

          <span className="mt-1 text-[10px] font-bold tracking-wider text-white uppercase drop-shadow">
            {isConnected ? (isMuted ? "Muted" : "Live") : "Tap to Talk"}
          </span>
        </button>
      </div>

      {isConnected && (
        <div className="mt-3 flex items-center space-x-4 text-xs text-slate-400">
          <button
            onClick={onToggleMute}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border transition active:scale-95 ${
              isMuted
                ? "bg-amber-950/60 border-amber-500/50 text-amber-300"
                : "bg-slate-900/80 border-slate-700 text-slate-300 hover:border-purple-500/40"
            }`}
          >
            {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isMuted ? "Unmute Mic" : "Mute Mic"}</span>
          </button>
        </div>
      )}
    </div>
  );
};
