import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Type } from '@google/genai';
import {
  generateContentWithModelFallback,
  getGeminiClient,
  TRUST_AND_SAFETY_SYSTEM_PROMPT,
} from './_lib/gemini.js';

const STORY_SCHEMA = {
  type: Type.OBJECT,
  required: ['storyHeadline', 'storyNarrative', 'socialImpactMessage', 'imagePrompt'],
  properties: {
    storyHeadline: { type: Type.STRING },
    storyNarrative: { type: Type.STRING },
    socialImpactMessage: { type: Type.STRING },
    imagePrompt: { type: Type.STRING },
  },
};

interface StoryPayload {
  storyHeadline: string;
  storyNarrative: string;
  socialImpactMessage: string;
  imagePrompt: string;
}

async function generateStoryWithGemini(params: {
  identifiedMaterial: string;
  visibleCharacteristics: string[];
  reuseTitle: string;
  proposedProduct: string;
  targetBeneficiaryHint: string;
  location?: string;
}): Promise<StoryPayload | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const prompt = `Create an uplifting, realistic "Second-Life Story" for Reborn AI.
Material: ${params.identifiedMaterial}
Visible traits: ${params.visibleCharacteristics.join(', ')}
Selected reuse idea: ${params.reuseTitle} — ${params.proposedProduct}
Potential beneficiary context: ${params.targetBeneficiaryHint}
${params.location ? `Location context: ${params.location}` : ''}

Return JSON with:
- storyHeadline: Short warm headline (max 9 words)
- storyNarrative: 2-3 hopeful, grounded sentences explaining how the material could be prepared, inspected, and transformed into something meaningful. Clearly frame it as a possibility ("could become"), never as a verified real donation.
- socialImpactMessage: A concise shareable 1-sentence message inspired by "Your waste could be someone else's treasure."
- imagePrompt: A clean, photorealistic editorial product/lifestyle prompt depicting the finished upcycled item in natural daylight.`;

  const { response } = await generateContentWithModelFallback(ai, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      systemInstruction: TRUST_AND_SAFETY_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: STORY_SCHEMA,
      temperature: 0.6,
    },
  });

  const text = response.text?.trim();
  if (!text) return null;
  return JSON.parse(text) as StoryPayload;
}

async function tryExternalImageProvider(imagePrompt: string): Promise<{
  imageDataUrl: string;
  providerLabel: string;
} | null> {
  const provider = (process.env.IMAGE_PROVIDER || 'none').toLowerCase().trim();
  const apiKey = process.env.IMAGE_API_KEY?.trim();

  if (provider === 'none') return null;

  if (provider === 'cloudflare') {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
    const token = process.env.CLOUDFLARE_API_TOKEN?.trim() || apiKey;
    if (accountId && token) {
      const model = process.env.IMAGE_MODEL?.trim() || '@cf/black-forest-labs/flux-1-schnell';
      const resp = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/${model}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            prompt: imagePrompt,
            steps: 4,
          }),
        }
      );
      if (!resp.ok) {
        throw new Error(`Cloudflare Workers AI image generation failed (${resp.status})`);
      }
      const json = (await resp.json()) as {
        success?: boolean;
        result?: { image?: string };
        errors?: Array<{ message?: string }>;
      };
      if (json.result?.image) {
        return {
          imageDataUrl: `data:image/jpeg;base64,${json.result.image}`,
          providerLabel: `Cloudflare Workers AI (${model})`,
        };
      }
      const errMsg = json.errors?.[0]?.message;
      throw new Error(errMsg || 'Cloudflare Workers AI returned no image payload');
    }
  }

  if (provider === 'openai' && apiKey) {
    const model = process.env.IMAGE_MODEL?.trim() || 'gpt-image-1';
    const resp = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt: imagePrompt,
        size: '1024x1024',
      }),
    });
    if (!resp.ok) {
      throw new Error(`OpenAI image generation failed (${resp.status})`);
    }
    const json = (await resp.json()) as { data?: Array<{ b64_json?: string; url?: string }> };
    const first = json.data?.[0];
    if (first?.b64_json) {
      return {
        imageDataUrl: `data:image/png;base64,${first.b64_json}`,
        providerLabel: `OpenAI (${model})`,
      };
    }
    if (first?.url) {
      return { imageDataUrl: first.url, providerLabel: `OpenAI (${model})` };
    }
  }

  if (provider === 'fal' && apiKey) {
    const model = process.env.IMAGE_MODEL?.trim() || 'fal-ai/flux/schnell';
    const resp = await fetch(`https://fal.run/${model}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Key ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: imagePrompt,
        image_size: 'landscape_4_3',
        num_images: 1,
      }),
    });
    if (!resp.ok) {
      throw new Error(`fal.ai image generation failed (${resp.status})`);
    }
    const json = (await resp.json()) as { images?: Array<{ url?: string }> };
    const url = json.images?.[0]?.url;
    if (url) {
      return { imageDataUrl: url, providerLabel: `fal.ai (${model})` };
    }
  }

  if (provider === 'gemini') {
    const ai = getGeminiClient();
    if (ai) {
      const model = process.env.IMAGE_MODEL?.trim() || 'gemini-2.5-flash-image';
      const imgResp = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: imagePrompt }] }],
        config: { responseModalities: ['IMAGE'] },
      });
      const parts = imgResp.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          return {
            imageDataUrl: `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`,
            providerLabel: `Gemini (${model})`,
          };
        }
      }
    }
  }

  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = (req.body || {}) as {
      identifiedMaterial?: string;
      visibleCharacteristics?: string[];
      reuseTitle?: string;
      proposedProduct?: string;
      targetBeneficiaryHint?: string;
      storySeed?: string;
      location?: string;
      sourceImageUrl?: string;
      presetFallbackImageUrl?: string;
      presetFallbackStory?: {
        storyHeadline: string;
        storyNarrative: string;
        socialImpactMessage: string;
      };
    };

    if (!body.proposedProduct || !body.identifiedMaterial) {
      return res.status(400).json({ error: 'identifiedMaterial and proposedProduct are required' });
    }

    const defaultStory: StoryPayload = {
      storyHeadline:
        body.presetFallbackStory?.storyHeadline ||
        `From ${body.identifiedMaterial.toLowerCase()} to ${body.reuseTitle || 'a second life'}`,
      storyNarrative:
        body.presetFallbackStory?.storyNarrative ||
        `${body.storySeed || ''} With careful sorting, cleaning, and safety inspection, this leftover material could be crafted into ${body.proposedProduct.toLowerCase()} for ${body.targetBeneficiaryHint || 'people in the community'}.`.trim(),
      socialImpactMessage:
        body.presetFallbackStory?.socialImpactMessage ||
        'Your waste could be someone else’s treasure—give materials a second life and help those in need.',
      imagePrompt: `Warm natural-light editorial photograph of ${body.proposedProduct}, carefully handcrafted from upcycled ${body.identifiedMaterial}, clean authentic workshop and home setting, hopeful and dignified social-impact aesthetic.`,
    };

    let story = defaultStory;
    try {
      const geminiStory = await generateStoryWithGemini({
        identifiedMaterial: body.identifiedMaterial,
        visibleCharacteristics: body.visibleCharacteristics || [],
        reuseTitle: body.reuseTitle || body.proposedProduct,
        proposedProduct: body.proposedProduct,
        targetBeneficiaryHint: body.targetBeneficiaryHint || 'community members',
        location: body.location,
      });
      if (geminiStory) {
        story = geminiStory;
      }
    } catch (storyErr) {
      console.warn('[/api/generate-image] Gemini story fallback:', storyErr);
    }

    let generatedImage: { imageDataUrl: string; providerLabel: string } | null = null;
    let providerErrorNote: string | undefined;

    try {
      generatedImage = await tryExternalImageProvider(story.imagePrompt);
    } catch (imgErr) {
      providerErrorNote =
        imgErr instanceof Error ? imgErr.message : 'External image provider unavailable';
      console.warn('[/api/generate-image] external provider fallback:', imgErr);
    }

    if (generatedImage) {
      return res.status(200).json({
        imageDataUrl: generatedImage.imageDataUrl,
        promptUsed: story.imagePrompt,
        storyHeadline: story.storyHeadline,
        storyNarrative: story.storyNarrative,
        socialImpactMessage: story.socialImpactMessage,
        safetyLabel: 'AI-generated concept • Imagined second-life story',
        providerMode: 'live-ai',
        providerNote: `Concept image generated via ${generatedImage.providerLabel}.`,
      });
    }

    if (body.presetFallbackImageUrl) {
      return res.status(200).json({
        imageDataUrl: body.presetFallbackImageUrl,
        promptUsed: story.imagePrompt,
        storyHeadline: story.storyHeadline,
        storyNarrative: story.storyNarrative,
        socialImpactMessage: story.socialImpactMessage,
        safetyLabel: 'AI-generated concept • Imagined second-life story',
        providerMode: 'preset-visual',
        providerNote:
          providerErrorNote ||
          'Showing prepared demo transformation visual. Connect IMAGE_PROVIDER + IMAGE_API_KEY anytime for live custom image generation.',
      });
    }

    return res.status(200).json({
      imageDataUrl: body.sourceImageUrl || '',
      promptUsed: story.imagePrompt,
      storyHeadline: story.storyHeadline,
      storyNarrative: story.storyNarrative,
      socialImpactMessage: story.socialImpactMessage,
      safetyLabel: 'AI-generated concept • Imagined second-life story',
      providerMode: 'storyboard-card',
      providerNote:
        providerErrorNote ||
        'Story crafted by Gemini. Add IMAGE_PROVIDER + IMAGE_API_KEY in .env.local to generate custom product concept images.',
    });
  } catch (err) {
    console.error('[/api/generate-image] error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to build second-life concept',
    });
  }
}
