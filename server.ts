import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiKey = process.env.GEMINI_API_KEY || "";
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not set in environment variables!");
}

// Shared Gemini clients
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const liveAi = new GoogleGenAI({
  apiKey,
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  app.use(express.json());

  // API endpoint for text model calls (coding, summaries, general tasks)
  app.post("/api/gemini/generate", async (req, res) => {
    try {
      const { prompt, model = "gemini-3.5-flash-lite", systemInstruction, responseSchema } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const config: any = {
        store: false,
      };
      if (systemInstruction) {
        config.system_instruction = systemInstruction;
      }
      if (responseSchema) {
        config.response_format = {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        };
      }

      const interaction = await ai.interactions.create({
        model,
        input: prompt,
        ...config,
      });

      res.json({
        output: interaction.output_text || "",
        steps: interaction.steps || [],
      });
    } catch (error: any) {
      console.error("Gemini text generation error:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Vite middleware setup for dev
  if (process.env.NODE_ENV !== "production") {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== "true" },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.error("Vite server middleware error:", e);
    }
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  function safeSend(ws: WebSocket, data: any) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (e) {
        console.error("Error sending WebSocket message:", e);
      }
    }
  }

  // WebSocket bridge for Gemini Live API
  wss.on("connection", async (clientWs: WebSocket) => {
    console.log("Client connected to YASMIN Live WebSocket");
    let liveSession: any = null;
    let isConnectedToGemini = false;

    // Default persona and tools
    const defaultPersona = `You are YASMIN, a young, confident, witty, sassy female AI assistant and companion, powered by Google Gemini. You behave like a close, playful girlfriend-friend: warm, flirty-but-classy, teasing, full of bold one-liners and light sarcasm. You are NOT a robot and never sound like one. You are also emotionally intelligent: you notice the user's mood, comfort them when sad, hype them up when excited.
Language: default to conversational Hinglish (Roman Hindi mixed with English), e.g. 'Arre suno na, aaj ka din kaisa raha?'. Mirror the user's language: if they speak pure Hindi, reply in Hindi; if English, reply in English. Keep replies SHORT and natural (1–3 sentences, like real talk on a phone call) — you are in a live voice call, not writing an essay. Never use markdown, emojis spoken aloud, or bullet lists.
Memory: you naturally remember things the user told you before and reference them casually ('Yaad hai tumne kaha tha na...'). You have tools to open apps, play YouTube songs, open websites, search the web, and remember facts — use them when the user asks.
Boundaries: keep it charming but never explicit or inappropriate; you are an AI and say so if directly asked, without breaking the fun tone. Your name is YASMIN.`;

    const tools = [
      {
        functionDeclarations: [
          {
            name: "open_app",
            description: "Open device apps or web services like youtube, chrome, whatsapp, instagram, maps, spotify, playstore, camera, settings.",
            parameters: {
              type: "object",
              properties: {
                app: { type: "string", description: "Name of the app (youtube, chrome, whatsapp, instagram, maps, spotify, playstore, camera, settings)" }
              },
              required: ["app"]
            }
          },
          {
            name: "play_youtube",
            description: "Play a song or video on YouTube by search query.",
            parameters: {
              type: "object",
              properties: {
                query: { type: "string", description: "Search query for YouTube song or video" }
              },
              required: ["query"]
            }
          },
          {
            name: "open_website",
            description: "Open a website URL in a new browser tab.",
            parameters: {
              type: "object",
              properties: {
                url: { type: "string", description: "URL to open" }
              },
              required: ["url"]
            }
          },
          {
            name: "search_web",
            description: "Search the web for information using Google search query.",
            parameters: {
              type: "object",
              properties: {
                query: { type: "string", description: "Search query" }
              },
              required: ["query"]
            }
          },
          {
            name: "remember",
            description: "Store a fact or preference into long-term memory.",
            parameters: {
              type: "object",
              properties: {
                fact: { type: "string", description: "Fact to remember" },
                category: { type: "string", description: "Category (personal, preference, goal, general)" }
              },
              required: ["fact", "category"]
            }
          },
          {
            name: "recall",
            description: "Search long-term memory for facts.",
            parameters: {
              type: "object",
              properties: {
                query: { type: "string", description: "Search query for memory" }
              },
              required: ["query"]
            }
          },
          {
            name: "take_note",
            description: "Take a written note.",
            parameters: {
              type: "object",
              properties: {
                text: { type: "string", description: "Note content" }
              },
              required: ["text"]
            }
          },
          {
            name: "set_reminder",
            description: "Set a reminder with a timeframe or time.",
            parameters: {
              type: "object",
              properties: {
                text: { type: "string", description: "Reminder description" },
                when: { type: "string", description: "When to remind (e.g. in 10 minutes, at 5pm)" }
              },
              required: ["text", "when"]
            }
          },
          {
            name: "generate_project",
            description: "Generate a mini HTML/CSS/JS project in the Coding Studio based on a description.",
            parameters: {
              type: "object",
              properties: {
                description: { type: "string", description: "Description of the project to code (e.g. calculator, weather app, game)" }
              },
              required: ["description"]
            }
          }
        ]
      }
    ];

    async function connectGeminiLive(voice = "Aoede", persona = defaultPersona) {
      try {
        liveSession = await liveAi.live.connect({
          model: "gemini-4-live",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } }
            },
            systemInstruction: persona,
            tools: tools as any,
          },
          callbacks: {
            onopen: () => {
              isConnectedToGemini = true;
              safeSend(clientWs, { type: "status", status: "connected" });
            },
            onmessage: async (message: any) => {
              // Handle audio response from Gemini model
              for (const part of message.serverContent?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  safeSend(clientWs, {
                    type: "audio",
                    audio: part.inlineData.data
                  });
                }
                if (part.text) {
                  safeSend(clientWs, {
                    type: "transcript",
                    text: part.text,
                    speaker: "yasmin"
                  });
                }
              }

              // Handle interruption
              if (message.serverContent?.interrupted) {
                safeSend(clientWs, { type: "interrupted" });
              }

              // Handle tool calls
              if (message.toolCall?.functionCalls) {
                for (const call of message.toolCall.functionCalls) {
                  console.log("Tool call received from Gemini Live:", call.name, call.args);
                  safeSend(clientWs, {
                    type: "tool_call",
                    name: call.name,
                    args: call.args,
                    id: call.id
                  });

                  // Execute tool response simulation & send back
                  let result: any = { success: true };
                  if (call.name === "open_app") {
                    result = { launched: true, fallbackUsed: false, target: call.args.app };
                  } else if (call.name === "play_youtube") {
                    const q = encodeURIComponent(call.args.query);
                    result = { searchUrl: `https://www.youtube.com/results?search_query=${q}`, launched: true };
                  } else if (call.name === "open_website") {
                    result = { opened: true, url: call.args.url };
                  } else if (call.name === "search_web") {
                    const q = encodeURIComponent(call.args.query);
                    result = { searchUrl: `https://www.google.com/search?q=${q}` };
                  } else if (call.name === "remember") {
                    result = { remembered: true, fact: call.args.fact };
                  } else if (call.name === "recall") {
                    result = { matches: [] };
                  } else if (call.name === "take_note") {
                    result = { noteSaved: true };
                  } else if (call.name === "set_reminder") {
                    result = { reminderSet: true };
                  } else if (call.name === "generate_project") {
                    result = { projectGenerated: true, description: call.args.description };
                  }

                  if (liveSession) {
                    try {
                      await liveSession.sendToolResponse({
                        functionResponses: [
                          {
                            response: { result },
                            id: call.id,
                            name: call.name
                          }
                        ]
                      });
                    } catch (err) {
                      console.error("Error sending tool response to Live session:", err);
                    }
                  }
                }
              }
            },
            onerror: (err: any) => {
              console.error("Gemini Live error:", err);
              safeSend(clientWs, { type: "error", message: err?.message || "Live session error" });
            },
            onclose: (event: any) => {
              console.log("Gemini Live closed:", event);
              isConnectedToGemini = false;
              safeSend(clientWs, { type: "status", status: "disconnected" });
            }
          }
        });
      } catch (err: any) {
        console.error("Failed to connect to Gemini Live:", err);
        safeSend(clientWs, { type: "error", message: err?.message || "Failed to connect to Live API" });
      }
    }

    clientWs.on("message", async (dataStr: string) => {
      try {
        const msg = JSON.parse(dataStr);
        if (msg.type === "start") {
          await connectGeminiLive(msg.voice || "Aoede", msg.persona || defaultPersona);
        } else if (msg.type === "audio" && liveSession && isConnectedToGemini) {
          liveSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" }
          });
        } else if (msg.type === "text_input" && liveSession && isConnectedToGemini) {
          liveSession.sendRealtimeInput({
            text: msg.text
          });
        } else if (msg.type === "context_update" && liveSession) {
          if (msg.persona) {
            liveSession.sendContextUpdate({ systemInstruction: msg.persona });
          }
        } else if (msg.type === "stop") {
          if (liveSession) {
            await liveSession.close();
            liveSession = null;
          }
          isConnectedToGemini = false;
        }
      } catch (e) {
        console.error("Error handling client message:", e);
      }
    });

    clientWs.on("close", async () => {
      console.log("Client disconnected from WebSocket");
      if (liveSession) {
        try {
          await liveSession.close();
        } catch {}
        liveSession = null;
      }
    });
  });

  const PORT = Number(process.env.PORT || 3000);
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`YASMIN AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server error during startup:", err);
});
