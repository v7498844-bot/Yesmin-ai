import React, { useState, useEffect } from "react";
import { Settings, Sparkles, Volume2, Brain, Sliders, CheckCircle2, AlertCircle, Palette } from "lucide-react";
import { memoryManager, AppSettings } from "../lib/memory";
import { generateText } from "../lib/gemini-text";

export const SettingsPanel: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState<string>("");
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    memoryManager.getSettings().then((s) => {
      setSettings(s);
      applyTheme(s.primaryColor || "#9333ea", s.secondaryColor || "#ec4899");
    });
  }, []);

  const applyTheme = (primary: string, secondary: string) => {
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--color-primary", primary);
      document.documentElement.style.setProperty("--color-secondary", secondary);
    }
  };

  if (!settings) return null;

  const handleSave = async (updated: AppSettings) => {
    setSettings(updated);
    await memoryManager.saveSettings(updated);
    if (updated.primaryColor && updated.secondaryColor) {
      applyTheme(updated.primaryColor, updated.secondaryColor);
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const testConnection = async () => {
    setTestStatus("testing");
    setTestMessage("");
    try {
      const res = await generateText("Say hello in one short sentence.", settings.textModel);
      if (res) {
        setTestStatus("success");
        setTestMessage("Connection successful! Model replied: " + res.trim());
      } else {
        setTestStatus("error");
        setTestMessage("Empty response received");
      }
    } catch (err: any) {
      setTestStatus("error");
      setTestMessage(err.message || "Connection failed");
    }
  };

  const presets = [
    { name: "Neon Purple", primary: "#9333ea", secondary: "#ec4899" },
    { name: "Cyber Cyan", primary: "#06b6d4", secondary: "#3b82f6" },
    { name: "Sunset Ember", primary: "#f59e0b", secondary: "#ef4444" },
    { name: "Emerald Teal", primary: "#10b981", secondary: "#14b8a6" },
    { name: "Royal Gold", primary: "#eab308", secondary: "#a855f7" },
  ];

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 text-white flex flex-col h-[calc(100vh-80px)] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            Settings & Theme
          </h2>
          <p className="text-xs text-slate-400">Configure Yasmin AI preferences & theme</p>
        </div>
        {savedToast && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-semibold animate-fade-in">
            Saved ✨
          </span>
        )}
      </div>

      <div className="space-y-4">
        {/* Custom Theme Builder */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-1.5">
            <Palette className="w-4 h-4" />
            <span>Custom Theme Builder</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 block mb-1">Primary Accent</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={settings.primaryColor || "#9333ea"}
                  onChange={(e) => handleSave({ ...settings, primaryColor: e.target.value })}
                  className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer p-1"
                />
                <span className="text-xs font-mono text-slate-300">{settings.primaryColor || "#9333ea"}</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-300 block mb-1">Secondary Accent</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={settings.secondaryColor || "#ec4899"}
                  onChange={(e) => handleSave({ ...settings, secondaryColor: e.target.value })}
                  className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer p-1"
                />
                <span className="text-xs font-mono text-slate-300">{settings.secondaryColor || "#ec4899"}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1.5">Preset Themes</label>
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => handleSave({ ...settings, primaryColor: p.primary, secondaryColor: p.secondary })}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-purple-500 text-xs text-slate-200 flex items-center space-x-1.5 transition active:scale-95"
                >
                  <span className="w-3 h-3 rounded-full" style={{ background: p.primary }} />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI Models */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4" />
            <span>AI Models & Engine</span>
          </h3>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Live Voice Model</label>
            <select
              value={settings.liveModel}
              onChange={(e) => handleSave({ ...settings, liveModel: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
            >
              <option value="gemini-4-live">Gemini 4 Live (Native Audio)</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Text & Coding Model</label>
            <select
              value={settings.textModel}
              onChange={(e) => handleSave({ ...settings, textModel: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
            >
              <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash Lite</option>
              <option value="gemini-4-hydrogen">Gemini 4 Hydrogen</option>
              <option value="gemini-4-neon">Gemini 4 Neon</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-300 mb-1">
              <span>Temperature</span>
              <span className="font-mono text-cyan-400">{settings.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.temperature}
              onChange={(e) => handleSave({ ...settings, temperature: parseFloat(e.target.value) })}
              className="w-full accent-purple-500"
            />
          </div>

          <button
            onClick={testConnection}
            disabled={testStatus === "testing"}
            className="w-full py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs hover:bg-slate-700 transition flex items-center justify-center space-x-2"
          >
            {testStatus === "testing" ? (
              <span>Testing connection...</span>
            ) : (
              <span>Test API Connection</span>
            )}
          </button>

          {testStatus === "success" && (
            <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{testMessage}</span>
            </div>
          )}

          {testStatus === "error" && (
            <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{testMessage}</span>
            </div>
          )}
        </div>

        {/* Voice & Persona */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center space-x-1.5">
            <Volume2 className="w-4 h-4" />
            <span>Voice & Persona</span>
          </h3>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Yasmin's Voice</label>
            <select
              value={settings.voice}
              onChange={(e) => handleSave({ ...settings, voice: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
            >
              <option value="Aoede">Aoede (Warm & Confident)</option>
              <option value="Kore">Kore (Soft & Friendly)</option>
              <option value="Leda">Leda (Playful & Sassy)</option>
              <option value="Puck">Puck (Energetic)</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">System Persona & Prompt</label>
            <textarea
              rows={4}
              value={settings.persona}
              onChange={(e) => handleSave({ ...settings, persona: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-400 resize-none"
            />
          </div>
        </div>

        {/* Memory Consent */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-purple-600/30 border border-purple-500/40 flex items-center justify-center">
              <Brain className="w-4 h-4 text-purple-300" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Long-term Memory</h4>
              <p className="text-[10px] text-slate-400">Yasmin remembers personal facts</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.memoryEnabled}
            onChange={(e) => handleSave({ ...settings, memoryEnabled: e.target.checked })}
            className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
