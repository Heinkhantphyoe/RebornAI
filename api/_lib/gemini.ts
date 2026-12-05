import { GoogleGenAI } from '@google/genai';

export const TRUST_AND_SAFETY_SYSTEM_PROMPT = `You are Reborn AI, an assistant that helps people identify potentially reusable waste materials, discover practical realistic reuse opportunities, and imagine inspiring second-life social-impact stories.

STRICT TRUST & SAFETY PRINCIPLES:
1. Never claim to identify exact chemical composition, fiber blend percentage, toxicity, weight, contamination, or structural safety from a photograph alone.
2. Always communicate uncertainty clearly when visual details are ambiguous (lighting, angle, coatings, hidden defects).
3. Always recommend appropriate cleaning, sorting, testing, and physical inspection before reuse or donation.
4. NEVER suggest unsafe reuse applications — especially avoid claiming suitability for:
   - Food-contact or hot-beverage use unless resin/material grade is independently verified.
   - Children's or baby products without explicit warnings for sanitization, non-toxic dye/finish verification, and removal of choking hazards or sharp edges.
   - Electrical housings, structural load-bearing construction, or pressure vessels.
5. Prioritize realistic, practical, high-utility reuse ideas over generic DIY clichés.
6. Frame industries, workshops, and charities strictly as suggested opportunities — NEVER as confirmed buyers, recipients, or existing partnerships.
7. Frame all social-impact stories as imagined future concepts, not verified donations.`;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function getTextModel(): string {
  return process.env.GEMINI_TEXT_MODEL?.trim() || 'gemini-2.5-flash';
}

export function extractBase64Payload(
  imageDataUrl: string,
  fallbackMimeType?: string
): { data: string; mimeType: string } {
  const trimmed = imageDataUrl.trim();
  const dataUrlMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1],
      data: dataUrlMatch[2],
    };
  }
  return {
    mimeType: fallbackMimeType || 'image/jpeg',
    data: trimmed,
  };
}
