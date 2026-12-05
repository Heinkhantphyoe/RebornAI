import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Type } from '@google/genai';
import {
  extractBase64Payload,
  getGeminiClient,
  getTextModel,
  TRUST_AND_SAFETY_SYSTEM_PROMPT,
} from './_lib/gemini.js';

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: ['analysis', 'reuseIdeas', 'opportunities'],
  properties: {
    analysis: {
      type: Type.OBJECT,
      required: [
        'identifiedMaterial',
        'category',
        'confidenceLevel',
        'uncertaintyNote',
        'visibleCharacteristics',
        'conditionSummary',
        'inspectionRequiredNotice',
      ],
      properties: {
        identifiedMaterial: { type: Type.STRING },
        category: {
          type: Type.STRING,
          enum: [
            'fabric_textile',
            'wood_offcuts',
            'plastic_materials',
            'metal_offcuts',
            'agricultural_byproducts',
            'other_mixed',
          ],
        },
        confidenceLevel: {
          type: Type.STRING,
          enum: ['high', 'moderate', 'low'],
        },
        uncertaintyNote: { type: Type.STRING },
        visibleCharacteristics: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        conditionSummary: { type: Type.STRING },
        inspectionRequiredNotice: { type: Type.STRING },
      },
    },
    reuseIdeas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          'id',
          'title',
          'proposedProduct',
          'suitabilityReason',
          'preparationSteps',
          'toolsOrSkills',
          'safetyConsiderations',
          'practicalNextStep',
          'targetBeneficiaryHint',
          'storySeed',
        ],
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          proposedProduct: { type: Type.STRING },
          suitabilityReason: { type: Type.STRING },
          preparationSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          toolsOrSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          safetyConsiderations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          practicalNextStep: { type: Type.STRING },
          targetBeneficiaryHint: { type: Type.STRING },
          storySeed: { type: Type.STRING },
        },
      },
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['groupType', 'examples', 'potentialRole', 'disclaimer'],
        properties: {
          groupType: { type: Type.STRING },
          examples: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          potentialRole: { type: Type.STRING },
          disclaimer: { type: Type.STRING },
        },
      },
    },
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = (req.body || {}) as {
      imageDataUrl?: string;
      mimeType?: string;
      quantity?: number;
      unit?: string;
      location?: string;
      notes?: string;
      materialOverride?: string;
      categoryOverride?: string;
    };

    if (!body.imageDataUrl) {
      return res.status(400).json({ error: 'imageDataUrl is required' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          'GEMINI_API_KEY is not configured on the server yet. Add GEMINI_API_KEY to .env.local (or Vercel env vars), or try one of the Instant Demo presets.',
      });
    }

    const { data, mimeType } = extractBase64Payload(body.imageDataUrl, body.mimeType);

    const contextLines = [
      body.quantity ? `Approximate quantity provided by user: ${body.quantity} ${body.unit || 'kg'}.` : '',
      body.location ? `User location context: ${body.location}.` : '',
      body.notes ? `User notes: ${body.notes}.` : '',
      body.materialOverride
        ? `USER CORRECTION: The user corrected the material identification to "${body.materialOverride}"${
            body.categoryOverride ? ` (category: ${body.categoryOverride})` : ''
          }. Prioritize this correction when identifying the material and generating reuse recommendations.`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    const userPrompt = `Analyze this uploaded photograph of leftover or discarded material.
${contextLines}

Return a JSON object following the schema:
1. "analysis": Identify the likely material and category, set confidenceLevel ('high', 'moderate', or 'low'), explain visual uncertainty clearly in uncertaintyNote, list 3-5 visibleCharacteristics, summarize visible condition, and give an inspectionRequiredNotice.
2. "reuseIdeas": Provide 3 to 4 realistic, practical, socially useful reuse possibilities tailored to this material (prioritize everyday usefulness, community benefit, or small-business craft over generic trinkets). Include concrete preparationSteps, toolsOrSkills, safetyConsiderations, a practicalNextStep, targetBeneficiaryHint, and a 1-sentence hopeful storySeed.
3. "opportunities": Provide 2 to 3 suggested industry, workshop, or community organization profiles that could potentially use or benefit from this material. Every opportunity disclaimer must state that it is a suggested opportunity only and not a confirmed buyer, recipient, or partnership.`;

    const response = await ai.models.generateContent({
      model: getTextModel(),
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data, mimeType } },
            { text: userPrompt },
          ],
        },
      ],
      config: {
        systemInstruction: TRUST_AND_SAFETY_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        temperature: 0.4,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error('Gemini returned an empty response');
    }

    const parsed = JSON.parse(rawText);

    return res.status(200).json({
      ...parsed,
      generatedAt: new Date().toISOString(),
      isDemoFallback: false,
      sourceLabel: `Gemini (${getTextModel()})`,
    });
  } catch (err) {
    console.error('[/api/analyze] error:', err);
    const rawMsg = err instanceof Error ? err.message : '';
    const isQuotaError =
      rawMsg.includes('429') ||
      rawMsg.includes('RESOURCE_EXHAUSTED') ||
      rawMsg.toLowerCase().includes('quota');

    if (isQuotaError) {
      return res.status(429).json({
        code: 'QUOTA_EXCEEDED',
        error: 'Cannot analyze right now — please see the demo instead.',
      });
    }

    return res.status(500).json({
      code: 'ANALYSIS_FAILED',
      error: 'Cannot analyze right now — please see the demo instead.',
    });
  }
}
