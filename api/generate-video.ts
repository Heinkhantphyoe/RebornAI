import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getGeminiClient } from './_lib/gemini.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = (req.body || {}) as {
      prompt?: string;
      presetFallbackVideoUrl?: string;
    };

    const provider = (process.env.VIDEO_PROVIDER || 'none').toLowerCase().trim();
    const videoKey = process.env.VIDEO_API_KEY?.trim();
    let providerErrorReason: string | undefined;

    if (provider === 'krea') {
      const kreaKey = process.env.KREA_API_KEY?.trim() || videoKey;
      const endpoint =
        process.env.KREA_VIDEO_ENDPOINT?.trim() ||
        'https://api.krea.ai/generate/video/alibaba/wan-3.0';

      if (kreaKey && body.prompt) {
        try {
          const resp = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${kreaKey}`,
            },
            body: JSON.stringify({
              prompt: body.prompt,
            }),
          });
          if (!resp.ok) {
            const detail = typeof resp.text === 'function' ? await resp.text().catch(() => '') : '';
            const suffix = detail ? `: ${detail.slice(0, 200)}` : '';
            throw new Error(`Krea AI video start failed (${resp.status})${suffix}`);
          }
          const json = (await resp.json()) as {
            job_id?: string;
            id?: string;
            result?: { urls?: string[] };
          };
          const jobId = json.job_id || json.id;
          if (jobId) {
            return res.status(200).json({
              mode: 'live',
              provider: 'krea',
              operationName: jobId,
            });
          }
          if (json.result?.urls?.[0]) {
            return res.status(200).json({
              mode: 'prepared-video',
              videoUrl: json.result.urls[0],
              reason: 'Generated live video via Krea AI.',
            });
          }
        } catch (kreaErr) {
          providerErrorReason =
            kreaErr instanceof Error ? kreaErr.message : 'Krea AI video generation failed';
          console.warn('[/api/generate-video] Krea fallback:', kreaErr);
        }
      }
    }

    if (provider === 'gemini') {
      const ai = getGeminiClient();
      if (ai && body.prompt) {
        try {
          const model = process.env.VIDEO_MODEL?.trim() || 'veo-2.0-generate-001';
          const operation = await ai.models.generateVideos({
            model,
            prompt: body.prompt,
            config: {
              aspectRatio: '16:9',
              numberOfVideos: 1,
            },
          });
          if (operation?.name) {
            return res.status(200).json({
              mode: 'live',
              operationName: operation.name,
            });
          }
        } catch (veoErr) {
          providerErrorReason =
            veoErr instanceof Error ? veoErr.message : 'Gemini Veo video generation failed';
          console.warn('[/api/generate-video] Veo fallback:', veoErr);
        }
      }
    }

    if (provider === 'fal' && videoKey && body.prompt) {
      try {
        const model = process.env.VIDEO_MODEL?.trim() || 'fal-ai/minimax/video-01';
        const resp = await fetch(`https://fal.run/${model}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Key ${videoKey}`,
          },
          body: JSON.stringify({ prompt: body.prompt }),
        });
        if (resp.ok) {
          const json = (await resp.json()) as { video?: { url?: string } };
          if (json.video?.url) {
            return res.status(200).json({
              mode: 'prepared-video',
              videoUrl: json.video.url,
              reason: `Generated live video via ${model}.`,
            });
          }
        }
      } catch (falErr) {
        providerErrorReason =
          falErr instanceof Error ? falErr.message : 'fal.ai video generation failed';
        console.warn('[/api/generate-video] fal fallback:', falErr);
      }
    }

    if (body.presetFallbackVideoUrl) {
      return res.status(200).json({
        mode: 'prepared-video',
        videoUrl: body.presetFallbackVideoUrl,
        reason: providerErrorReason || 'Playing prepared demo transformation video.',
      });
    }

    return res.status(200).json({
      mode: 'storyboard-reel',
      reason:
        providerErrorReason ||
        'External AI video key is not configured yet — playing interactive Second-Life Storyboard Motion Reel.',
    });
  } catch (err) {
    console.error('[/api/generate-video] error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to start video generation',
    });
  }
}
