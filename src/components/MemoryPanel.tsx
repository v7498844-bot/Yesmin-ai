import React, { useState, useEffect } from "react";
import { Brain, Trash2, Search, Plus, Calendar, FileText, User, AlertTriangle } from "lucide-react";
import { memoryManager, MemoryFact, NoteItem, ReminderItem, UserProfile } from "../lib/memory";

export const MemoryPanel: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({ name: "Aarav" });
  const [facts, setFacts] = useState<MemoryFact[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<"facts" | "notes" | "reminders">("facts");
  const [newFactText, setNewFactText] = useState("");
  const [showForgetConfirm, setShowForgetConfirm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const p = await memoryManager.getProfile();
    const f = await memoryManager.getFacts();
    const n = await memoryManager.getNotes();
    const r = await memoryManager.getReminders();
    setProfile(p);
    setFacts(f);
    setNotes(n);
    setReminders(r);
  };

  const handleAddFact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFactText.trim()) return;
    await memoryManager.addFact(newFactText.trim(), "user_added");
    setNewFactText("");
    loadData();
  };

  const handleDeleteFact = async (id: string) => {
    await memoryManager.deleteFact(id);
    loadData();
  };

  const handleDeleteNote = async (id: string) => {
    await memoryManager.deleteNote(id);
    loadData();
  };

  const handleDeleteReminder = async (id: string) => {
    await memoryManager.deleteReminder(id);
    loadData();
  };

  const handleForgetEverything = async () => {
    await memoryManager.clearAll();
    setShowForgetConfirm(false);
    loadData();
  };

  const filteredFacts = facts.filter((f) => f.fact.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 text-white flex flex-col h-[calc(100vh-80px)] overflow-y-auto">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Long-Term Memory
          </h2>
          <p className="text-xs text-slate-400">What Yasmin remembers about you</p>
        </div>
        <button
          onClick={() => setShowForgetConfirm(true)}
          className="px-3 py-1.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 font-semibold text-xs hover:bg-red-900/60 transition active:scale-95 flex items-center space-x-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Forget All</span>
        </button>
      </div>

      {/* User Profile Card */}
      <div className="mb-4 p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30 flex items-center space-x-3 shadow-lg">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow">
          <User className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-100">{profile.name}</h3>
          <p className="text-xs text-slate-400">Memory consent: Enabled ✨</p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex space-x-2 mb-3">
        <button
          onClick={() => setActiveSubTab("facts")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1 ${
            activeSubTab === "facts" ? "bg-purple-600 text-white shadow" : "bg-slate-900/60 text-slate-400 border border-slate-800"
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Facts ({facts.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab("notes")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1 ${
            activeSubTab === "notes" ? "bg-purple-600 text-white shadow" : "bg-slate-900/60 text-slate-400 border border-slate-800"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Notes ({notes.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab("reminders")}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1 ${
            activeSubTab === "reminders" ? "bg-purple-600 text-white shadow" : "bg-slate-900/60 text-slate-400 border border-slate-800"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Reminders ({reminders.length})</span>
        </button>
      </div>

      {/* Search Bar */}
      {activeSubTab === "facts" && (
        <div className="relative mb-3">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900/80 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
          />
        </div>
      )}

      {/* Add Fact Form */}
      {activeSubTab === "facts" && (
        <form onSubmit={handleAddFact} className="mb-4 flex space-x-2">
          <input
            type="text"
            value={newFactText}
            onChange={(e) => setNewFactText(e.target.value)}
            placeholder="Add a fact for Yasmin to remember..."
            className="flex-1 px-3 py-2 rounded-xl bg-slate-900/80 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-purple-600 text-white text-xs font-medium hover:bg-purple-500 transition flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      )}

      {/* Content List */}
      <div className="space-y-2.5 flex-1">
        {activeSubTab === "facts" &&
          filteredFacts.map((f) => (
            <div key={f.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-purple-500/20">
              <div className="pr-2">
                <p className="text-xs text-slate-200">{f.fact}</p>
                <span className="text-[10px] text-purple-400 uppercase tracking-wide">{f.category}</span>
              </div>
              <button
                onClick={() => handleDeleteFact(f.id)}
                className="p-1.5 rounded-lg bg-slate-800 text-red-400 hover:bg-red-950 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

        {activeSubTab === "notes" &&
          notes.map((n) => (
            <div key={n.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-purple-500/20">
              <div className="pr-2">
                <p className="text-xs text-slate-200">{n.text}</p>
                <span className="text-[10px] text-slate-500">{new Date(n.timestamp).toLocaleDateString()}</span>
              </div>
              <button
                onClick={() => handleDeleteNote(n.id)}
                className="p-1.5 rounded-lg bg-slate-800 text-red-400 hover:bg-red-950 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}

        {activeSubTab === "reminders" &&
          reminders.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-purple-500/20">
              <div className="pr-2">
                <p className="text-xs text-slate-200">{r.text}</p>
                <span className="text-[10px] text-cyan-400 font-medium">Due: {r.when}</span>
              </div>
              <button
                onClick={() => handleDeleteReminder(r.id)}
                className="p-1.5 rounded-lg bg-slate-800 text-red-400 hover:bg-red-950 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
      </div>

      {/* Forget All Confirmation Modal */}
      {showForgetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-slate-900 border border-red-500/50 rounded-2xl p-5 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-950/80 border border-red-500/50 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">Forget Everything?</h3>
            <p className="text-xs text-slate-400 mb-5">This will permanently delete all memories, notes, and reminders.</p>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowForgetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleForgetEverything}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-semibold text-xs hover:bg-red-500 transition"
              >
                Yes, Forget All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
