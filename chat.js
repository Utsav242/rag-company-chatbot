import Groq from "groq-sdk";
import { getVectorStore } from "./prepare.js";

let groq = null;
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

export async function answerQuestion(question) {
  if (!question || typeof question !== "string") {
    throw new Error("question must be a non-empty string");
  }

  // retrieval
  const vectorStore = await getVectorStore();
  const relevantChunks = await vectorStore.similaritySearch(question, 3);
  const context = relevantChunks.map((chunk) => chunk.pageContent).join("\n\n");
  
  // Extract sources for the frontend
  const sources = relevantChunks.map((chunk, idx) => {
    const metadata = chunk.metadata || {};
    return metadata.source || `Document Chunk ${idx + 1}`;
  });
  
  const SYSTEM_PROMPT = `You are a helpful assistant. Use the following context to answer the user's question: ${context}. If you don't know the answer, say "I don't know."`;

  const userQuery = `Question: ${question}\nRelevant context: ${context}\nAnswer:`;
  
  if (!groq) {
    return {
      answer: "LLM not configured on the server (missing GROQ_API_KEY).",
      sources: []
    };
  }

  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: userQuery,
      },
    ],
    model: "openai/gpt-oss-20b",
  });

  const answer = completion?.choices?.[0]?.message?.content ?? "";
  return {
    answer,
    sources: sources.length > 0 ? sources : ["Company Guidelines"]
  };
}

// Note: this file exports `answerQuestion` for server usage.
