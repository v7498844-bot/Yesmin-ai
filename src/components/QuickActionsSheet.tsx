import React from "react";
import { X, Youtube, Music, FileText, Code, RefreshCw } from "lucide-react";

interface QuickActionsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: string) => void;
}

export const QuickActionsSheet: React.FC<QuickActionsSheetProps> = ({ isOpen, onClose, onSelectAction }) => {
  if (!isOpen) return null;

  const actions = [
    { id: "youtube", label: "Open YouTube", icon: Youtube, color: "text-red-400" },
    { id: "song", label: "Play Favorite Song", icon: Music, color: "text-pink-400" },
    { id: "note", label: "Take Quick Note", icon: FileText, color: "text-cyan-400" },
    { id: "code", label: "Code with Me", icon: Code, color: "text-purple-400" },
    { id: "clear", label: "Restart Session", icon: RefreshCw, color: "text-amber-400" },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border-t border-purple-500/30 rounded-t-3xl p-5 shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white tracking-wide">Quick Actions with Yasmin ✨</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 mb-3">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                onClick={() => {
                  onSelectAction(act.id);
                  onClose();
                }}
                className="w-full flex items-center space-x-3 p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-purple-500/20 transition active:scale-95 text-left"
              >
                <div className={`w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center ${act.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">{act.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
