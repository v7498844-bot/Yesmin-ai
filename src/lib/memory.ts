// Long-term Memory Manager using IndexedDB with localStorage fallback

export interface UserProfile {
  name: string;
  birthday?: string;
  likes?: string[];
  preferences?: Record<string, string>;
}

export interface MemoryFact {
  id: string;
  fact: string;
  category: string;
  timestamp: number;
}

export interface NoteItem {
  id: string;
  text: string;
  timestamp: number;
}

export interface ReminderItem {
  id: string;
  text: string;
  when: string;
  completed: boolean;
  timestamp: number;
}

export interface AIMeProfile {
  name: string;
  bio: string;
  style: string;
  customPrompt: string;
}

export interface AppSettings {
  liveModel: string;
  textModel: string;
  temperature: number;
  persona: string;
  voice: string; // Aoede, Kore, Leda, Puck
  memoryEnabled: boolean;
  autoSummarize: boolean;
  volume: number;
  startMuted: boolean;
  duckingLevel: number;
  accentColor: string; // blue, purple, pink
  primaryColor: string;
  secondaryColor: string;
  particles: boolean;
  animations: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  liveModel: "gemini-4-live",
  textModel: "gemini-3.5-flash-lite",
  temperature: 0.7,
  persona: `You are YASMIN, a young, confident, witty, sassy female AI assistant and companion, powered by Google Gemini. You behave like a close, playful girlfriend-friend: warm, flirty-but-classy, teasing, full of bold one-liners and light sarcasm. You are NOT a robot and never sound like one. You are also emotionally intelligent: you notice the user's mood, comfort them when sad, hype them up when excited.
Language: default to conversational Hinglish (Roman Hindi mixed with English), e.g. 'Arre suno na, aaj ka din kaisa raha?'. Mirror the user's language: if they speak pure Hindi, reply in Hindi; if English, reply in English. Keep replies SHORT and natural (1–3 sentences, like real talk on a phone call) — you are in a live voice call, not writing an essay. Never use markdown, emojis spoken aloud, or bullet lists.
Memory: you naturally remember things the user told you before and reference them casually ('Yaad hai tumne kaha tha na...'). You have tools to open apps, play YouTube songs, open websites, search the web, and remember facts — use them when the user asks.
Boundaries: keep it charming but never explicit or inappropriate; you are an AI and say so if directly asked, without breaking the fun tone. Your name is YASMIN.`,
  voice: "Aoede",
  memoryEnabled: true,
  autoSummarize: true,
  volume: 1.0,
  startMuted: false,
  duckingLevel: 0.2,
  accentColor: "purple",
  primaryColor: "#9333ea",
  secondaryColor: "#ec4899",
  particles: true,
  animations: true,
};

const DB_NAME = "YasminAI_DB";
const DB_VERSION = 1;

class MemoryManager {
  private db: IDBDatabase | null = null;
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized) return;
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !window.indexedDB) {
        this.isInitialized = true;
        resolve();
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => {
        console.warn("IndexedDB failed, falling back to localStorage");
        this.isInitialized = true;
        resolve();
      };
      request.onsuccess = (event: any) => {
        this.db = event.target.result;
        this.isInitialized = true;
        resolve();
      };
      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains("profile")) {
          db.createObjectStore("profile", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("facts")) {
          db.createObjectStore("facts", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("notes")) {
          db.createObjectStore("notes", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("reminders")) {
          db.createObjectStore("reminders", { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains("settings")) {
          db.createObjectStore("settings", { keyPath: "key" });
        }
      };
    });
  }

  // Profile
  async getProfile(): Promise<UserProfile> {
    await this.init();
    if (!this.db) {
      const saved = localStorage.getItem("yasmin_profile");
      return saved ? JSON.parse(saved) : { name: "Aarav" };
    }
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["profile"], "readonly");
      const store = transaction.objectStore("profile");
      const request = store.get("user_profile");
      request.onsuccess = () => {
        resolve(request.result?.data || { name: "Aarav" });
      };
      request.onerror = () => resolve({ name: "Aarav" });
    });
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    await this.init();
    localStorage.setItem("yasmin_profile", JSON.stringify(profile));
    if (!this.db) return;
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["profile"], "readwrite");
      const store = transaction.objectStore("profile");
      store.put({ key: "user_profile", data: profile });
      transaction.oncomplete = () => resolve();
    });
  }

  // Facts
  async getFacts(): Promise<MemoryFact[]> {
    await this.init();
    if (!this.db) {
      const saved = localStorage.getItem("yasmin_facts");
      return saved ? JSON.parse(saved) : [
        { id: "1", fact: "User's name is Aarav", category: "personal", timestamp: Date.now() },
        { id: "2", fact: "User likes coding in React and TypeScript", category: "preference", timestamp: Date.now() }
      ];
    }
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["facts"], "readonly");
      const store = transaction.objectStore("facts");
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result || [];
        if (results.length === 0) {
          resolve([
            { id: "1", fact: "User's name is Aarav", category: "personal", timestamp: Date.now() },
            { id: "2", fact: "User likes coding in React and TypeScript", category: "preference", timestamp: Date.now() }
          ]);
        } else {
          resolve(results);
        }
      };
      request.onerror = () => resolve([]);
    });
  }

  async addFact(factText: string, category = "general"): Promise<MemoryFact> {
    await this.init();
    const newFact: MemoryFact = {
      id: "fact_" + Math.random().toString(36).substring(2, 9),
      fact: factText,
      category,
      timestamp: Date.now(),
    };
    const facts = await this.getFacts();
    facts.push(newFact);
    localStorage.setItem("yasmin_facts", JSON.stringify(facts));

    if (this.db) {
      const transaction = this.db.transaction(["facts"], "readwrite");
      const store = transaction.objectStore("facts");
      store.put(newFact);
    }
    return newFact;
  }

  async deleteFact(id: string): Promise<void> {
    await this.init();
    const facts = await this.getFacts();
    const filtered = facts.filter((f) => f.id !== id);
    localStorage.setItem("yasmin_facts", JSON.stringify(filtered));

    if (this.db) {
      const transaction = this.db.transaction(["facts"], "readwrite");
      const store = transaction.objectStore("facts");
      store.delete(id);
    }
  }

  // Notes
  async getNotes(): Promise<NoteItem[]> {
    await this.init();
    if (!this.db) {
      const saved = localStorage.getItem("yasmin_notes");
      return saved ? JSON.parse(saved) : [];
    }
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["notes"], "readonly");
      const store = transaction.objectStore("notes");
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  async addNote(text: string): Promise<NoteItem> {
    await this.init();
    const note: NoteItem = {
      id: "note_" + Math.random().toString(36).substring(2, 9),
      text,
      timestamp: Date.now(),
    };
    const notes = await this.getNotes();
    notes.unshift(note);
    localStorage.setItem("yasmin_notes", JSON.stringify(notes));

    if (this.db) {
      const transaction = this.db.transaction(["notes"], "readwrite");
      const store = transaction.objectStore("notes");
      store.put(note);
    }
    return note;
  }

  async deleteNote(id: string): Promise<void> {
    await this.init();
    const notes = await this.getNotes();
    const filtered = notes.filter((n) => n.id !== id);
    localStorage.setItem("yasmin_notes", JSON.stringify(filtered));

    if (this.db) {
      const transaction = this.db.transaction(["notes"], "readwrite");
      const store = transaction.objectStore("notes");
      store.delete(id);
    }
  }

  // Reminders
  async getReminders(): Promise<ReminderItem[]> {
    await this.init();
    if (!this.db) {
      const saved = localStorage.getItem("yasmin_reminders");
      return saved ? JSON.parse(saved) : [];
    }
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["reminders"], "readonly");
      const store = transaction.objectStore("reminders");
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  }

  async addReminder(text: string, when: string): Promise<ReminderItem> {
    await this.init();
    const reminder: ReminderItem = {
      id: "rem_" + Math.random().toString(36).substring(2, 9),
      text,
      when,
      completed: false,
      timestamp: Date.now(),
    };
    const reminders = await this.getReminders();
    reminders.unshift(reminder);
    localStorage.setItem("yasmin_reminders", JSON.stringify(reminders));

    if (this.db) {
      const transaction = this.db.transaction(["reminders"], "readwrite");
      const store = transaction.objectStore("reminders");
      store.put(reminder);
    }
    return reminder;
  }

  async toggleReminder(id: string): Promise<void> {
    const reminders = await this.getReminders();
    const target = reminders.find((r) => r.id === id);
    if (target) {
      target.completed = !target.completed;
      localStorage.setItem("yasmin_reminders", JSON.stringify(reminders));
      if (this.db) {
        const transaction = this.db.transaction(["reminders"], "readwrite");
        const store = transaction.objectStore("reminders");
        store.put(target);
      }
    }
  }

  async deleteReminder(id: string): Promise<void> {
    const reminders = await this.getReminders();
    const filtered = reminders.filter((r) => r.id !== id);
    localStorage.setItem("yasmin_reminders", JSON.stringify(filtered));
    if (this.db) {
      const transaction = this.db.transaction(["reminders"], "readwrite");
      const store = transaction.objectStore("reminders");
      store.delete(id);
    }
  }

  // AI Me Digital Twin
  async getAIMe(): Promise<AIMeProfile> {
    await this.init();
    if (!this.db) {
      const saved = localStorage.getItem("yasmin_aime");
      return saved ? JSON.parse(saved) : { name: "Aarav (Digital Twin)", bio: "Developer & Creator", style: "Witty and tech-savvy", customPrompt: "You are Aarav's digital twin AI clone." };
    }
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["profile"], "readonly");
      const store = transaction.objectStore("profile");
      const request = store.get("ai_me_profile");
      request.onsuccess = () => {
        resolve(request.result?.data || { name: "Aarav (Digital Twin)", bio: "Developer & Creator", style: "Witty and tech-savvy", customPrompt: "You are Aarav's digital twin AI clone." });
      };
      request.onerror = () => resolve({ name: "Aarav (Digital Twin)", bio: "Developer & Creator", style: "Witty and tech-savvy", customPrompt: "You are Aarav's digital twin AI clone." });
    });
  }

  async saveAIMe(profile: AIMeProfile): Promise<void> {
    await this.init();
    localStorage.setItem("yasmin_aime", JSON.stringify(profile));
    if (!this.db) return;
    return new Promise((resolve) => {
      const transaction = this.db!.transaction(["profile"], "readwrite");
      const store = transaction.objectStore("profile");
      store.put({ key: "ai_me_profile", data: profile });
      transaction.oncomplete = () => resolve();
    });
  }

  // Settings
  async getSettings(): Promise<AppSettings> {
    await this.init();
    const saved = localStorage.getItem("yasmin_settings");
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    localStorage.setItem("yasmin_settings", JSON.stringify(settings));
  }

  // Forget Everything
  async clearAll(): Promise<void> {
    localStorage.clear();
    if (this.db) {
      const storeNames = ["profile", "facts", "notes", "reminders", "settings"];
      const transaction = this.db.transaction(storeNames, "readwrite");
      for (const name of storeNames) {
        transaction.objectStore(name).clear();
      }
    }
  }
}

export const memoryManager = new MemoryManager();
