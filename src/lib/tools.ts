import { memoryManager } from "./memory";

export interface ToolExecutionResult {
  success: boolean;
  message: string;
  data?: any;
}

export async function executeTool(name: string, args: any): Promise<ToolExecutionResult> {
  console.log("Executing tool:", name, args);
  try {
    switch (name) {
      case "open_app": {
        const app = (args.app || "").toLowerCase();
        let targetUrl = "";
        let scheme = "";

        if (app.includes("youtube")) {
          scheme = "youtube://";
          targetUrl = "https://www.youtube.com";
        } else if (app.includes("chrome") || app.includes("browser")) {
          scheme = "googlechrome://";
          targetUrl = "https://www.google.com";
        } else if (app.includes("whatsapp")) {
          scheme = "whatsapp://send";
          targetUrl = "https://web.whatsapp.com";
        } else if (app.includes("instagram")) {
          scheme = "instagram://app";
          targetUrl = "https://www.instagram.com";
        } else if (app.includes("map") || app.includes("location")) {
          scheme = "geo:0,0";
          targetUrl = "https://maps.google.com";
        } else if (app.includes("spotify") || app.includes("music")) {
          scheme = "spotify://";
          targetUrl = "https://open.spotify.com";
        } else if (app.includes("playstore") || app.includes("store")) {
          scheme = "market://";
          targetUrl = "https://play.google.com";
        } else if (app.includes("camera")) {
          scheme = "intent://#Intent;action=android.media.action.IMAGE_CAPTURE;end;";
          targetUrl = "https://images.google.com";
        } else if (app.includes("settings")) {
          scheme = "intent://#Intent;action=android.settings.SETTINGS;end;";
          targetUrl = "about:blank";
        } else {
          targetUrl = "https://www.google.com";
        }

        // Try scheme first, fallback to web
        let fallbackUsed = false;
        try {
          const iframe = document.createElement("iframe");
          iframe.style.display = "none";
          iframe.src = scheme;
          document.body.appendChild(iframe);
          setTimeout(() => document.body.removeChild(iframe), 1000);
        } catch {
          fallbackUsed = true;
          window.open(targetUrl, "_blank");
        }

        if (fallbackUsed || scheme.includes("intent")) {
          window.open(targetUrl, "_blank");
        }

        return {
          success: true,
          message: `Opened ${app} successfully`,
          data: { launched: true, fallbackUsed, target: targetUrl }
        };
      }

      case "play_youtube": {
        const query = args.query || "";
        const encoded = encodeURIComponent(query);
        const url = `https://www.youtube.com/results?search_query=${encoded}`;
        
        // Try intent scheme
        try {
          const iframe = document.createElement("iframe");
          iframe.style.display = "none";
          iframe.src = `youtube://results?search_query=${encoded}`;
          document.body.appendChild(iframe);
          setTimeout(() => document.body.removeChild(iframe), 1000);
        } catch {}

        window.open(url, "_blank");
        return {
          success: true,
          message: `Queuing up ${query} on YouTube`,
          data: { searchUrl: url }
        };
      }

      case "open_website": {
        let url = args.url || "https://www.google.com";
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
          url = "https://" + url;
        }
        window.open(url, "_blank");
        return {
          success: true,
          message: `Opened website ${url}`,
          data: { opened: true, url }
        };
      }

      case "search_web": {
        const query = args.query || "";
        const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
        window.open(url, "_blank");
        return {
          success: true,
          message: `Searched Google for ${query}`,
          data: { searchUrl: url }
        };
      }

      case "remember": {
        const fact = args.fact || "";
        const category = args.category || "general";
        await memoryManager.addFact(fact, category);
        return {
          success: true,
          message: `Remembered: ${fact}`,
          data: { remembered: true, fact }
        };
      }

      case "recall": {
        const query = (args.query || "").toLowerCase();
        const facts = await memoryManager.getFacts();
        const matches = facts.filter(f => f.fact.toLowerCase().includes(query) || f.category.toLowerCase().includes(query));
        return {
          success: true,
          message: `Found ${matches.length} memories`,
          data: { matches }
        };
      }

      case "take_note": {
        const text = args.text || "";
        const note = await memoryManager.addNote(text);
        return {
          success: true,
          message: "Note saved successfully",
          data: { noteSaved: true, note }
        };
      }

      case "set_reminder": {
        const text = args.text || "";
        const when = args.when || "soon";
        const reminder = await memoryManager.addReminder(text, when);

        // Request browser notification permission if available
        if (typeof window !== "undefined" && "Notification" in window) {
          if (Notification.permission === "default") {
            Notification.requestPermission();
          } else if (Notification.permission === "granted") {
            new Notification("Yasmin Reminder Set", { body: `${text} (${when})` });
          }
        }

        return {
          success: true,
          message: `Reminder set for ${when}`,
          data: { reminderSet: true, reminder }
        };
      }

      case "generate_project": {
        const desc = args.description || "calculator website";
        return {
          success: true,
          message: `Generating project for: ${desc}`,
          data: { projectGenerated: true, description: desc }
        };
      }

      default:
        return { success: false, message: `Unknown tool ${name}` };
    }
  } catch (err: any) {
    console.error("Tool execution error:", err);
    return { success: false, message: err.message || "Tool execution failed" };
  }
}
