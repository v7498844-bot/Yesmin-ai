import React, { useState } from "react";
import { Youtube, Globe, MessageCircle, Instagram, MapPin, Music, PlaySquare, Camera, Settings, ExternalLink, Search } from "lucide-react";

interface AppsGridProps {
  onLaunchApp: (appName: string, url: string) => void;
}

export const AppsGrid: React.FC<AppsGridProps> = ({ onLaunchApp }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  const apps = [
    { name: "YouTube", icon: Youtube, color: "from-red-600 to-rose-600", url: "https://www.youtube.com", desc: "Watch videos & songs" },
    { name: "Chrome", icon: Globe, color: "from-blue-600 to-cyan-600", url: "https://www.google.com", desc: "Browse web" },
    { name: "WhatsApp", icon: MessageCircle, color: "from-emerald-600 to-teal-600", url: "https://web.whatsapp.com", desc: "Chat with friends" },
    { name: "Instagram", icon: Instagram, color: "from-pink-600 to-purple-600", url: "https://www.instagram.com", desc: "Photos & reels" },
    { name: "Maps", icon: MapPin, color: "from-orange-600 to-amber-600", url: "https://maps.google.com", desc: "Navigation & places" },
    { name: "Spotify", icon: Music, color: "from-green-600 to-emerald-600", url: "https://open.spotify.com", desc: "Music streaming" },
    { name: "Play Store", icon: PlaySquare, color: "from-blue-500 to-indigo-600", url: "https://play.google.com", desc: "Apps & games" },
    { name: "Camera", icon: Camera, color: "from-violet-600 to-purple-600", url: "https://images.google.com", desc: "Take photos" },
    { name: "Settings", icon: Settings, color: "from-slate-700 to-slate-800", url: "about:blank", desc: "System settings" },
  ];

  const filteredApps = apps.filter((a) => a.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleOpen = (name: string, url: string) => {
    onLaunchApp(name, url);
    window.open(url, "_blank");
  };

  const handleCustomLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl) return;
    let target = customUrl;
    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = "https://" + target;
    }
    onLaunchApp("Custom Web", target);
    window.open(target, "_blank");
    setCustomUrl("");
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 text-white">
      <div className="mb-4">
        <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          App Launcher
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Quick launch apps & web shortcuts</p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search apps..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Custom URL Launcher */}
      <form onSubmit={handleCustomLaunch} className="mb-6 flex space-x-2">
        <input
          type="text"
          value={customUrl}
          onChange={(e) => setCustomUrl(e.target.value)}
          placeholder="Enter website URL (e.g. github.com)..."
          className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-900/80 border border-purple-500/30 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium text-sm hover:opacity-90 transition active:scale-95 flex items-center space-x-1"
        >
          <span>Open</span>
          <ExternalLink className="w-4 h-4" />
        </button>
      </form>

      {/* Apps Grid */}
      <div className="grid grid-cols-3 gap-4">
        {filteredApps.map((app) => {
          const Icon = app.icon;
          return (
            <button
              key={app.name}
              onClick={() => handleOpen(app.name, app.url)}
              className="flex flex-col items-center p-4 rounded-3xl bg-slate-900/60 border border-purple-500/20 hover:border-cyan-400/50 hover:bg-slate-900/90 transition-all duration-300 group active:scale-95 shadow-lg shadow-black/40"
            >
              <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${app.color} flex items-center justify-center shadow-md shadow-purple-500/20 group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-semibold mt-2 text-slate-200">{app.name}</span>
              <span className="text-[10px] text-slate-400 text-center truncate w-full mt-0.5">{app.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
