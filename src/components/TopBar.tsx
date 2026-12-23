import React, { useState, useEffect } from "react";
import { Sparkles, Battery, Wifi, Settings, ShieldAlert } from "lucide-react";
import { memoryManager } from "../lib/memory";

interface TopBarProps {
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSettings }) => {
  const [userName, setUserName] = useState("Aarav");
  const [timeStr, setTimeStr] = useState("");
  const [greeting, setGreeting] = useState("Good evening");

  useEffect(() => {
    memoryManager.getProfile().then((p) => {
      if (p.name) setUserName(p.name);
    });

    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      const hour = now.getHours();
      if (hour < 12) setGreeting("Good morning");
      else if (hour < 17) setGreeting("Good afternoon");
      else setGreeting("Good evening");
    };

    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full flex items-center justify-between px-4 py-3 bg-slate-950/60 backdrop-blur-md border-b border-purple-500/20 text-white z-20">
      <div className="flex items-center space-x-2">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 shadow-lg shadow-purple-500/30">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wide bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            YASMIN AI
          </h1>
          <p className="text-xs text-slate-300 font-medium">
            {greeting}, {userName} ✨
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3 text-xs text-slate-300">
        <span className="font-mono hidden sm:inline">{timeStr}</span>
        <div className="flex items-center space-x-1.5 px-2 py-1 rounded-full bg-slate-900/80 border border-slate-800">
          <Wifi className="w-3.5 h-3.5 text-cyan-400" />
          <Battery className="w-3.5 h-3.5 text-emerald-400" />
        </div>
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-slate-900/80 border border-purple-500/30 hover:border-purple-500/60 transition active:scale-95"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4 text-purple-300" />
        </button>
      </div>
    </header>
  );
};
