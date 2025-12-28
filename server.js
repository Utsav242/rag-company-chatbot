import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { answerQuestion } from "./chat.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/hello", (req, res) => {
  res.json({ message: "WELCOME TO CHAT UI" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "question is required" });
    }

    const result = await answerQuestion(question);
    
    // Handle both old string format and new object format
    if (typeof result === 'string') {
      return res.json({ answer: result, sources: [] });
    }
    
    return res.json({ 
      answer: result.answer, 
      sources: result.sources || [] 
    });
  } catch (err) {
    console.error("/api/chat error", err);
    return res.status(500).json({ error: String(err) });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
