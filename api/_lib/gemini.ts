import {
  GoogleGenAI,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from '@google/genai';

export const DEFAULT_TEXT_MODELS = [
  'gemini-4-neon',
  'gemini-4-hydrogen',
  'gemini-3.6-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3-flash-live',
] as const;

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

function parseModelList(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Returns the ordered list of Gemini models to try for image analysis and story generation.
 * Supports comma-separated GEMINI_TEXT_MODELS or GEMINI_TEXT_MODEL, and prepends a valid preferredModel if provided.
 */
export function getTextModels(preferredModel?: string): string[] {
  const envModels = parseModelList(process.env.GEMINI_TEXT_MODELS);
  const legacyModels = parseModelList(process.env.GEMINI_TEXT_MODEL);

  const baseModels =
    envModels.length > 0
      ? envModels
      : legacyModels.length > 0
        ? [...legacyModels, ...DEFAULT_TEXT_MODELS]
        : [...DEFAULT_TEXT_MODELS];

  const trimmedPreferred = preferredModel?.trim();
  const validPreferred =
    trimmedPreferred &&
    trimmedPreferred !== 'auto' &&
    /^gemini-[a-zA-Z0-9._-]+$/.test(trimmedPreferred)
      ? trimmedPreferred
      : undefined;

  return Array.from(
    new Set([...(validPreferred ? [validPreferred] : []), ...baseModels])
  );
}

export function getTextModel(): string {
  return getTextModels()[0];
}

export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.toLowerCase().includes('quota')
  );
}

function isInvalidApiKeyError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API key not valid') ||
    msg.includes('API key expired')
  );
}

/**
 * Calls Gemini generateContent and automatically switches to the next available model
 * when the current model is unavailable, unsupported, or hits quota/transient errors.
 */
export async function generateContentWithModelFallback(
  ai: GoogleGenAI,
  params: Omit<GenerateContentParameters, 'model'>,
  options?: { preferredModel?: string; models?: string[] }
): Promise<{ response: GenerateContentResponse; model: string }> {
  const models = options?.models ?? getTextModels(options?.preferredModel);
  let lastError: unknown;
  let sawQuotaError = false;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        ...params,
        model,
      });
      if (!response.text?.trim()) {
        throw new Error(`Model ${model} returned an empty response`);
      }
      return { response, model };
    } catch (err) {
      if (isInvalidApiKeyError(err)) {
        throw err;
      }
      if (isQuotaError(err)) {
        sawQuotaError = true;
      }
      lastError = err;
      console.warn(`[gemini] Model "${model}" failed or unavailable, trying next model:`, err);
    }
  }

  if (lastError instanceof Error) {
    if (sawQuotaError && !isQuotaError(lastError)) {
      throw new Error(`429 RESOURCE_EXHAUSTED: ${lastError.message}`);
    }
    throw lastError;
  }
  throw new Error('All configured Gemini models failed');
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
