import React, { useState, useEffect } from "react";
import { UserCheck, Sparkles, Send, RefreshCw, Bot, Shield, Check } from "lucide-react";
import { memoryManager, AIMeProfile } from "../lib/memory";
import { generateText } from "../lib/gemini-text";

interface ChatMessage {
  id: string;
  sender: "user" | "aime" | "yasmin";
  text: string;
}

export const AIMePanel: React.FC = () => {
  const [profile, setProfile] = useState<AIMeProfile>({
    name: "Aarav (AI Me)",
    bio: "Developer, innovator & tech enthusiast",
    style: "Witty, confident, and direct",
    customPrompt: "You are Aarav's digital twin (AI Me). You think, speak, and reply just like Aarav with his personality and knowledge."
  });
  const [isSaved, setIsSaved] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "1", sender: "aime", text: "Hey! I'm your AI Me digital twin. Ask me anything or test how I respond!" }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    memoryManager.getAIMe().then(setProfile);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await memoryManager.saveAIMe(profile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isThinking) return;

    const userText = inputMessage.trim();
    setInputMessage("");
    setMessages((prev) => [...prev, { id: Math.random().toString(36), sender: "user", text: userText }]);
    setIsThinking(true);

    try {
      const response = await generateText(
        userText,
        "gemini-3.5-flash-lite",
        `You are ${profile.name}. Bio: ${profile.bio}. Speaking Style & Personality: ${profile.style}. Instructions: ${profile.customPrompt}. Keep replies concise, natural, and in character.`
      );

      setMessages((prev) => [
        ...prev,
        { id: Math.random().toString(36), sender: "aime", text: response || "Hmm, let me think about that." }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { id: Math.random().toString(36), sender: "aime", text: "Error connecting to AI Me engine." }
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 text-white flex flex-col h-[calc(100vh-80px)] overflow-y-auto">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            AI Me Digital Twin
          </h2>
          <p className="text-xs text-slate-400">Your personal AI clone powered by Gemini</p>
        </div>
        {isSaved && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-semibold flex items-center space-x-1">
            <Check className="w-3.5 h-3.5" />
            <span>Saved</span>
          </span>
        )}
      </div>

      {/* Configuration Form */}
      <form onSubmit={handleSave} className="p-4 rounded-2xl bg-slate-900/80 border border-cyan-500/30 space-y-3 mb-4 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
          <UserCheck className="w-4 h-4" />
          <span>Configure Your AI Me Twin</span>
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-slate-300 block mb-1">Twin Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="text-xs text-slate-300 block mb-1">Style & Tone</label>
            <input
              type="text"
              value={profile.style}
              onChange={(e) => setProfile({ ...profile, style: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-300 block mb-1">Bio / Background</label>
          <input
            type="text"
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="text-xs text-slate-300 block mb-1">System Instructions / Persona Prompt</label>
          <textarea
            rows={2}
            value={profile.customPrompt}
            onChange={(e) => setProfile({ ...profile, customPrompt: e.target.value })}
            className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-400 resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white text-xs font-semibold hover:opacity-90 transition active:scale-95 shadow"
        >
          Save AI Me Twin
        </button>
      </form>

      {/* Chat with AI Me */}
      <div className="flex-1 flex flex-col rounded-2xl bg-slate-900/80 border border-purple-500/30 overflow-hidden shadow-2xl">
        <div className="px-3 py-2 bg-slate-950/80 border-b border-purple-500/20 text-xs text-slate-300 flex items-center space-x-2">
          <Bot className="w-4 h-4 text-cyan-400" />
          <span className="font-bold">Test Chat with {profile.name}</span>
        </div>

        <div className="flex-1 p-3 overflow-y-auto space-y-2.5 max-h-48">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
            >
              <span className="text-[10px] text-slate-400 mb-0.5">{m.sender === "user" ? "You" : profile.name}</span>
              <div
                className={`px-3 py-2 rounded-2xl text-xs max-w-[85%] ${
                  m.sender === "user"
                    ? "bg-purple-600 text-white rounded-br-sm"
                    : "bg-slate-800 text-cyan-200 border border-cyan-500/30 rounded-bl-sm"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isThinking && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-400 p-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>AI Me is thinking...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="p-2 bg-slate-950/80 border-t border-purple-500/20 flex space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`Chat with ${profile.name}...`}
            className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-cyan-600 text-white hover:bg-cyan-500 transition active:scale-95 flex items-center justify-center"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
