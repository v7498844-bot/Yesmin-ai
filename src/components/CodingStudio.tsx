import React, { useState, useEffect } from "react";
import { Code, Play, Sparkles, Copy, Download, RefreshCw, Check, AlertCircle, FileCode } from "lucide-react";
import { generateText } from "../lib/gemini-text";

interface CodingStudioProps {
  initialCode?: string;
  initialPrompt?: string;
}

export const CodingStudio: React.FC<CodingStudioProps> = ({ initialCode, initialPrompt }) => {
  const [code, setCode] = useState<string>(
    initialCode || `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Yasmin Mini App</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: height; min-height: 100vh; margin: 0; padding: 20px; }
    .card { background: #1e293b; border: 1px solid #7c3aed44; border-radius: 20px; padding: 24px; max-width: 400px; width: 100%; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
    h1 { background: linear-gradient(to right, #c084fc, #38bdf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    button { background: linear-gradient(to right, #9333ea, #ec4899); color: white; border: none; padding: 10px 20px; border-radius: 12px; font-weight: 600; cursor: pointer; margin-top: 12px; }
    button:hover { opacity: 0.9; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Hello from Yasmin Studio! ✨</h1>
    <p>Ask Yasmin to code anything or edit the code below.</p>
    <button onclick="alert('Yasmin AI rocks!')">Click Me</button>
  </div>
</body>
</html>`
  );
  const [language, setLanguage] = useState<string>("html");
  const [prompt, setPrompt] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"code" | "preview">("preview");
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      handleGenerateWithPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleGenerateWithPrompt = async (customPrompt?: string) => {
    const p = customPrompt || prompt;
    if (!p) return;
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const systemInstruction = "You are an expert full-stack developer. Generate complete, production-ready, beautiful HTML/CSS/JS code in a single self-contained HTML file block based on the user prompt. Do not output markdown wrappers around the code unless necessary, or output clean HTML code.";
      const res = await generateText(`Create a clean, functional mini app for: ${p}`, "gemini-3.5-flash-lite", systemInstruction);
      
      // Extract HTML if wrapped in markdown
      let cleanCode = res;
      if (res.includes("```html")) {
        const parts = res.split("```html");
        if (parts[1]) {
          cleanCode = parts[1].split("```")[0];
        }
      } else if (res.includes("```")) {
        const parts = res.split("```");
        if (parts[1]) {
          cleanCode = parts[1].split("```")[0];
        }
      }

      setCode(cleanCode.trim());
      setActiveTab("preview");
      setPrompt("");
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to generate code");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "yasmin_project.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 pb-24 pt-2 text-white flex flex-col h-[calc(100vh-80px)]">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Coding Studio
          </h2>
          <p className="text-xs text-slate-400">Gemini-powered code generator & editor</p>
        </div>
        <div className="flex items-center space-x-1.5 bg-slate-900/80 p-1 rounded-xl border border-purple-500/30">
          <button
            onClick={() => setActiveTab("preview")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              activeTab === "preview" ? "bg-purple-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Preview
          </button>
          <button
            onClick={() => setActiveTab("code")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              activeTab === "code" ? "bg-purple-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Editor
          </button>
        </div>
      </div>

      {/* AI Prompt Bar */}
      <div className="mb-3 flex space-x-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerateWithPrompt()}
          placeholder="Ask Yasmin to code something (e.g. calculator, game)..."
          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-purple-500/30 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
        />
        <button
          onClick={() => handleGenerateWithPrompt()}
          disabled={isGenerating}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium text-xs hover:opacity-90 transition active:scale-95 flex items-center space-x-1 disabled:opacity-50"
        >
          {isGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>Build</span>
        </button>
      </div>

      {errorMessage && (
        <div className="mb-3 p-2 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Studio View (Code vs Preview) */}
      <div className="flex-1 flex flex-col rounded-2xl bg-slate-900/80 border border-purple-500/20 overflow-hidden shadow-2xl relative">
        <div className="flex items-center justify-between px-3 py-2 bg-slate-950/80 border-b border-purple-500/20 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            <span>yasmin_app.html</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
              title="Copy Code"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
              title="Download File"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {activeTab === "code" ? (
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 w-full bg-slate-950 text-cyan-200 font-mono text-xs p-3 resize-none focus:outline-none"
            spellCheck={false}
          />
        ) : (
          <div className="flex-1 w-full bg-white relative">
            <iframe
              srcDoc={code}
              title="Live Preview"
              sandbox="allow-scripts"
              className="w-full h-full border-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
