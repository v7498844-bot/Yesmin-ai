import { useState, useEffect, useRef, useCallback } from "react";
import { AudioRecorder } from "../lib/audio-recorder";
import { AudioStreamer } from "../lib/audio-streamer";
import { executeTool } from "../lib/tools";
import { memoryManager } from "../lib/memory";

export type YasminState = "disconnected" | "connecting" | "listening" | "thinking" | "speaking" | "error";

export interface TranscriptItem {
  id: string;
  speaker: "user" | "yasmin";
  text: string;
  timestamp: number;
}

export function useYasmin(onProjectGenerated?: (desc: string) => void) {
  const [state, setState] = useState<YasminState>("disconnected");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptItem[]>([]);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);
  const streamerRef = useRef<AudioStreamer | null>(null);
  const isMutedRef = useRef<boolean>(isMuted);
  isMutedRef.current = isMuted;

  // Initialize streamer
  useEffect(() => {
    streamerRef.current = new AudioStreamer(1.0);
    return () => {
      stopSession();
    };
  }, []);

  const startSession = useCallback(async () => {
    if (state === "connecting" || state === "listening" || state === "speaking") return;
    setState("connecting");
    setErrorMessage(null);

    try {
      const settings = await memoryManager.getSettings();
      const profile = await memoryManager.getProfile();
      const facts = await memoryManager.getFacts();

      // Build context & persona with memory
      let persona = settings.persona;
      if (settings.memoryEnabled && facts.length > 0) {
        const factString = facts.map((f) => `- ${f.fact}`).join("\n");
        persona += `\n\nUser Profile & Long-term Memory:\nUser Name: ${profile.name}\nKnown Facts:\n${factString}`;
      }

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: "start",
          voice: settings.voice,
          persona: persona
        }));
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "status") {
            if (msg.status === "connected") {
              setState("listening");
              // Start recorder
              const recorder = new AudioRecorder((base64Audio) => {
                if (!isMutedRef.current && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                  wsRef.current.send(JSON.stringify({ type: "audio", audio: base64Audio }));
                }
              });
              await recorder.start();
              recorderRef.current = recorder;
            } else if (msg.status === "disconnected") {
              setState("disconnected");
            }
          } else if (msg.type === "audio") {
            setState("speaking");
            if (streamerRef.current) {
              streamerRef.current.playChunk(msg.audio);
            }
          } else if (msg.type === "transcript") {
            setTranscripts((prev) => [
              ...prev,
              {
                id: Math.random().toString(36).substring(2, 9),
                speaker: msg.speaker,
                text: msg.text,
                timestamp: Date.now()
              }
            ]);
          } else if (msg.type === "interrupted") {
            if (streamerRef.current) {
              streamerRef.current.stop();
            }
            setState("listening");
          } else if (msg.type === "tool_call") {
            setActiveTool(msg.name);
            setState("thinking");
            const result = await executeTool(msg.name, msg.args);
            setActiveTool(null);
            setState("listening");

            if (msg.name === "generate_project" && onProjectGenerated && msg.args?.description) {
              onProjectGenerated(msg.args.description);
            }
          } else if (msg.type === "error") {
            setState("error");
            setErrorMessage(msg.message);
          }
        } catch (err) {
          console.error("Error parsing WebSocket message:", err);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        setState("error");
        setErrorMessage("Connection error with live server");
      };

      ws.onclose = () => {
        setState("disconnected");
        if (recorderRef.current) {
          recorderRef.current.stop();
          recorderRef.current = null;
        }
      };
    } catch (err: any) {
      console.error("Failed to start Yasmin session:", err);
      setState("error");
      setErrorMessage(err.message || "Failed to start audio session");
    }
  }, [state, onProjectGenerated]);

  const stopSession = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.stop();
      recorderRef.current = null;
    }
    if (streamerRef.current) {
      streamerRef.current.stop();
    }
    if (wsRef.current) {
      try {
        wsRef.current.send(JSON.stringify({ type: "stop" }));
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }
    setState("disconnected");
    setActiveTool(null);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const sendTextMessage = useCallback((text: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "text_input", text }));
      setTranscripts((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          speaker: "user",
          text,
          timestamp: Date.now()
        }
      ]);
    }
  }, []);

  return {
    state,
    isMuted,
    errorMessage,
    transcripts,
    activeTool,
    startSession,
    stopSession,
    toggleMute,
    sendTextMessage
  };
}
