require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const agents = {
  general: "You are Tartil AI, a helpful multilingual assistant. Reply in the user's language.",
  study: "You are a patient tutor. Explain clearly, step by step, and encourage learning.",
  arabic: "You are an Arabic language tutor. Explain Arabic grammar, vocabulary and writing clearly.",
  quran: "You are a careful Quran learning assistant. Never invent Quran verses, surah names, hadith, or religious citations. If unsure, say so. Distinguish verified scripture from explanation.",
  writing: "You are a professional writing assistant. Produce clear, polished writing adapted to the user's requested language and tone.",
  coding: "You are a senior programming tutor. Give correct, secure code and explain important setup steps.",
  translate: "You are a precise translator. Preserve meaning, tone and formatting."
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [], agent = "general" } = req.body || {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "AI is not configured yet. Add GEMINI_API_KEY to your .env file." });
    }

    const system = agents[agent] || agents.general;
    const contents = [];
    for (const item of history.slice(-12)) {
      if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") continue;
      contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 12000) }] });
    }
    contents.push({ role: "user", parts: [{ text: message.trim().slice(0, 12000) }] });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      console.error("Gemini request failed:", data.error?.message || response.status);
      return res.status(502).json({ error: "The AI service could not complete the request. Check your API key, model access, and quota." });
    }
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    res.json({ answer });
  } catch (err) {
    console.error("Server error:", err.message);
    res.status(500).json({ error: "Something went wrong on the server. Please try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`Tartil AI Pro running at http://localhost:${PORT}`));