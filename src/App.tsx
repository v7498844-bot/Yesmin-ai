import React, { useState } from "react";
import { TopBar } from "./components/TopBar";
import { Avatar } from "./components/Avatar";
import { MicOrb } from "./components/MicOrb";
import { Waveform } from "./components/Waveform";
import { BottomNav, TabType } from "./components/BottomNav";
import { AppsGrid } from "./components/AppsGrid";
import { CodingStudio } from "./components/CodingStudio";
import { MemoryPanel } from "./components/MemoryPanel";
import { AIMePanel } from "./components/AIMePanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { QuickActionsSheet } from "./components/QuickActionsSheet";
import { useYasmin } from "./hooks/useYasmin";
import { AlertCircle, MessageSquare, Send } from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabType>("home");
  const [studioPrompt, setStudioPrompt] = useState<string>("");
  const [showQuickActions, setShowQuickActions] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>("");

  const {
    state,
    isMuted,
    errorMessage,
    transcripts,
    activeTool,
    startSession,
    stopSession,
    toggleMute,
    sendTextMessage
  } = useYasmin((projectDesc) => {
    setStudioPrompt(projectDesc);
    setCurrentTab("studio");
  });

  const handleQuickAction = (actionId: string) => {
    if (actionId === "youtube") {
      window.open("https://www.youtube.com", "_blank");
    } else if (actionId === "song") {
      window.open("https://www.youtube.com/results?search_query=Arijit+Singh+lofi+songs", "_blank");
    } else if (actionId === "note") {
      setCurrentTab("memory");
    } else if (actionId === "code") {
      setCurrentTab("studio");
    } else if (actionId === "clear") {
      stopSession();
      startSession();
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    sendTextMessage(textInput.trim());
    setTextInput("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans select-none overflow-x-hidden">
      {/* Top Bar */}
      <TopBar onOpenSettings={() => setCurrentTab("settings")} />

      {/* Error / Mic Permission Banner */}
      {errorMessage && (
        <div className="w-full max-w-md mx-auto px-4 mt-2">
          <div className="p-3 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center space-x-2 shadow-lg">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Main Content Areas based on Tab */}
      <main className="flex-1 flex flex-col">
        {currentTab === "home" && (
          <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 flex flex-col items-center justify-between flex-1">
            <div className="w-full flex flex-col items-center">
              {/* Avatar with tap listener */}
              <Avatar
                state={state}
                activeTool={activeTool}
                onTap={() => setShowQuickActions(true)}
              />

              {/* Waveform Visualizer */}
              <Waveform state={state} />
            </div>

            {/* Mic / Power Orb */}
            <MicOrb
              state={state}
              isMuted={isMuted}
              onToggleSession={() => {
                if (state === "disconnected" || state === "error") {
                  startSession();
                } else {
                  stopSession();
                }
              }}
              onToggleMute={toggleMute}
            />

            {/* Live Transcripts Scroll / Quick Input */}
            <div className="w-full mt-2 space-y-2">
              <div className="max-h-32 overflow-y-auto space-y-1.5 px-2">
                {transcripts.slice(-4).map((t) => (
                  <div
                    key={t.id}
                    className={`flex items-start space-x-2 text-xs ${
                      t.speaker === "yasmin" ? "text-purple-300" : "text-cyan-300 justify-end"
                    }`}
                  >
                    <span className="font-semibold">{t.speaker === "yasmin" ? "Yasmin:" : "You:"}</span>
                    <span className="bg-slate-900/80 px-2.5 py-1 rounded-xl border border-purple-500/20">
                      {t.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Text Fallback Input */}
              {state !== "disconnected" && (
                <form onSubmit={handleSendText} className="flex space-x-2 mt-2">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type a message to Yasmin..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900/95 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-medium hover:opacity-90 transition active:scale-95 flex items-center justify-center"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {currentTab === "apps" && <AppsGrid onLaunchApp={() => {}} />}
        {currentTab === "studio" && <CodingStudio initialPrompt={studioPrompt} />}
        {currentTab === "memory" && <MemoryPanel />}
        {currentTab === "aime" && <AIMePanel />}
        {currentTab === "settings" && <SettingsPanel />}
      </main>

      {/* Bottom Navigation */}
      <BottomNav currentTab={currentTab} onSelectTab={setCurrentTab} />

      {/* Quick Actions Sheet */}
      <QuickActionsSheet
        isOpen={showQuickActions}
        onClose={() => setShowQuickActions(false)}
        onSelectAction={handleQuickAction}
      />
    </div>
  );
}
