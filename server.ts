import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Serve simple API check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Server-side Gemini API Insights
  app.post("/api/ai/insights", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(200).json({
          mocked: true,
          summary: "AI Insights are in Demo Mode. To unlock real-time intelligence tailored to your metrics, configure a valid GEMINI_API_KEY in the Secrets panel in the AI Studio UI.",
          positiveHighlights: [
            "Demo Mode: Your tracked water intake is building functional stamina.",
            "Demo Mode: Exercising regularly reduces inflammation.",
            "Demo Mode: Consistent steps build a resilient cardiovascular foundation."
          ],
          criticalAlerts: [
            "Demo Mode Alert: Keep hydrated and ensure you are meeting daily macro-nutrition levels."
          ],
          actionablePlan: [
            "Config your API Key for live clinical feedback.",
            "Aim to complete 8,000 steps to maintain baseline active metabolic burn.",
            "Ensure a consistent wind-down routine 1 hour before sleep (dim lights, no screens)."
          ],
          ecoScoreAdvice: "To maximize human biological battery levels (low battery depletion rate), balance light daily active cardio with highly regulated hydration cycles."
        });
      }

      const { nutrition, water, medication, steps, sleep, exercises } = req.body;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `You are an expert digital health consultant and biofeedback advisor. Analyze the following daily user health metrics and produce structured personalized advice.
Metrics:
- Nutrition Log: ${JSON.stringify(nutrition || [])}
- Water Track: ${water?.current ?? 0}ml out of ${water?.target ?? 2000}ml target
- Medication Checklist: ${JSON.stringify(medication || [])}
- Physical Steps Count: ${steps?.current ?? 0} paces today (Target: ${steps?.target ?? 8000})
- Sleep Record: ${sleep?.hours ?? 0} hours, sleep quality rating: ${sleep?.quality ?? 5}/10
- Workout & Exercise Log: ${JSON.stringify(exercises || [])}

Ensure the feedback aligns with balanced bio-hacking/wellness principles and provides clear alerts if values are inadequate (like dehydrated, sleep deprived, or neglected medication). Send real constructive ideas.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a professional, helpful, objective medical and performance coach. Always speak in a constructive, encouraging, and clear tone. Adhere strictly to the requested JSON layout.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: "A high-level encouraging summary of today's health metrics." },
              positiveHighlights: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "List of achievements based on the current tracking metrics."
              },
              criticalAlerts: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Any urgent points of concern (e.g. low water, skipped medication, high sedentary time)."
              },
              actionablePlan: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "A strict step-by-step custom actionable adjustment list for the next 24-48 hours."
              },
              ecoScoreAdvice: { type: Type.STRING, description: "Advice on sustaining the user's high energy levels with lower physiological resource depletion." }
            },
            required: ["summary", "positiveHighlights", "criticalAlerts", "actionablePlan", "ecoScoreAdvice"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No response string received from Gemini API");
      }

      res.setHeader("Content-Type", "application/json");
      res.send(text);
    } catch (err: any) {
      console.error("AI Insights Error:", err);
      // Fallback response with details of the error so they can debug
      res.status(200).json({
        mocked: true,
        summary: `AI Insights was temporarily unable to compile: ${err?.message || "Internal server error"}. This may be due to missing server configurations or network restrictions. Here are standard wellness recommendations:`,
        positiveHighlights: [
          "Maintain daily step goal and active minutes to avoid insulin spikes.",
          "Keep consistent medication timings."
        ],
        criticalAlerts: [
          "Error detail: " + (err?.message || "Unable to reach Gemini endpoint.")
        ],
        actionablePlan: [
          "Check local secrets and internet configurations.",
          "Set water tracking reminders to drink 250ml every two hours."
        ],
        ecoScoreAdvice: "Optimize cell oxygenation: practice deep box breathing (4s inhale, 4s hold, 4s exhale, 4s hold) for 5 minutes during moments of stress."
      });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
