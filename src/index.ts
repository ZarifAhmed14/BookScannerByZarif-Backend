import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { ocrAndFindTitles } from "./ocr";
import { enrichBooks } from "./metadata";
import { recommendBooks } from "./recommend";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10mb" }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8_000_000 } });

// OCR endpoint
app.post("/api/ocr", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  try {
    const result = await ocrAndFindTitles(req.file.buffer);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "OCR failed", details: err });
  }
});

// Metadata enrichment endpoint
app.post("/api/enrich", async (req, res) => {
  try {
    const result = await enrichBooks(req.body.books);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Metadata enrichment failed", details: err });
  }
});

// Health check endpoint
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Scan image endpoint
app.post("/api/scan-image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "image required" });
    // Define the expected type for the result
    type OcrTitlesResult = { titles: string[] };
    const titlesResult = await ocrAndFindTitles(req.file.buffer) as OcrTitlesResult | string[];
    // If ocrAndFindTitles returns { titles: [...] }, use titlesResult.titles
    const titles = Array.isArray(titlesResult) ? titlesResult : titlesResult.titles;
    const books = await enrichBooks(titles.slice(0, 15));
    res.json({ titles, books });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "scan failed" });
  }
});

// Recommendations endpoint
app.post("/api/recommend", async (req, res) => {
  try {
    const { preferences, books } = req.body;
    if (!Array.isArray(books)) return res.status(400).json({ error: "books array required" });
    // If recommendBooks expects two arguments, pass both
    const ranked = await recommendBooks(preferences || "", books);
    res.json({ recommendations: ranked });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "recommend failed" });
  }
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`API on http://localhost:${port}`));