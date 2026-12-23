// Client helper for text model calls via server API endpoint

export async function generateText(prompt: string, model = "gemini-3.5-flash-lite", systemInstruction?: string, responseSchema?: any): Promise<string> {
  try {
    const res = await fetch("/api/gemini/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model, systemInstruction, responseSchema }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Server error ${res.status}`);
    }

    const data = await res.json();
    return data.output || "";
  } catch (err: any) {
    console.error("Text generation failed:", err);
    throw err;
  }
}
