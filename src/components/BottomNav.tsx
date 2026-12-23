import React from "react";
import { Mic, Grid, Code, Brain, UserCheck, Settings } from "lucide-react";

export type TabType = "home" | "apps" | "studio" | "memory" | "aime" | "settings";

interface BottomNavProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  const tabs = [
    { id: "home", label: "Voice", icon: Mic },
    { id: "apps", label: "Apps", icon: Grid },
    { id: "studio", label: "Studio", icon: Code },
    { id: "memory", label: "Memory", icon: Brain },
    { id: "aime", label: "AI Me", icon: UserCheck },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto px-4 py-2 bg-slate-950/80 backdrop-blur-xl border-t border-purple-500/20 shadow-2xl">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                onSelectTab(tab.id as TabType);
                if ("vibrate" in navigator) navigator.vibrate(25);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-tr from-purple-600/30 to-pink-600/30 border border-purple-500/50 text-cyan-300 shadow-lg shadow-purple-500/20 scale-105"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-cyan-400" : ""}`} />
              <span className="text-[10px] font-semibold mt-1 tracking-wide">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
