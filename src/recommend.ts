
import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type Book = { title: string; authors?: string[]; description?: string; averageRating?: number; infoLink?: string; thumbnail?: string };

export async function recommendBooks(preferences: string, books: Book[]) {
  const sys = "You are a helpful reading recommender. Rank books 1..N with brief reasons. Be concise.";
  const list = books.map((b, i) =>
    `${i + 1}. ${b.title} by ${(b.authors || []).join(", ") || "Unknown"} — rating:${b.averageRating ?? "NA"}`
  ).join("\n");

  const prompt = `${sys}\nUser preferences: ${preferences}\nBooks:\n${list}`;

  const completion = await client.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [{ role: "user", content: prompt }]
  });

  // Return the assistant's reply
  return completion.choices[0]?.message?.content || "";
}