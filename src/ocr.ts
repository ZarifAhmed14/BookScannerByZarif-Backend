import Tesseract from "tesseract.js";

const TITLE_RX = /^[A-Z][A-Za-z0-9 ':\-&,]{2,60}$/;

export async function ocrAndFindTitles(buf: Buffer): Promise<string[]> {
  const { data } = await Tesseract.recognize(buf, "eng");
  const raw = data.text || "";
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const candidates = new Set<string>();
  for (const line of lines) {
    const clean = line.replace(/[^\w ':\-&,]/g, " ").replace(/\s{2,}/g, " ").trim();
    if (TITLE_RX.test(clean)) candidates.add(clean);
  }
  return Array.from(candidates).slice(0, 50);
}