import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getGeminiClient } from './_lib/gemini.js';

const KREA_TERMINAL_FAILURE = new Set(['failed', 'cancelled']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const op = typeof req.query.op === 'string' ? req.query.op : '';
    if (!op) {
      return res.status(400).json({ error: 'Missing op query parameter' });
    }

    const queryProvider = typeof req.query.provider === 'string' ? req.query.provider : '';
    const provider = (queryProvider || process.env.VIDEO_PROVIDER || 'gemini')
      .toLowerCase()
      .trim();

    if (provider === 'krea') {
      const kreaKey = process.env.KREA_API_KEY?.trim() || process.env.VIDEO_API_KEY?.trim();
      if (!kreaKey) {
        return res.status(503).json({ error: 'KREA_API_KEY not configured' });
      }

      const resp = await fetch(`https://api.krea.ai/jobs/${encodeURIComponent(op)}`, {
        headers: {
          Authorization: `Bearer ${kreaKey}`,
        },
      });

      if (!resp.ok) {
        return res.status(200).json({
          done: true,
          mode: 'storyboard-reel',
          reason: `Krea job status check failed (${resp.status}); falling back to Storyboard Reel.`,
        });
      }

      const json = (await resp.json()) as {
        status?: string;
        result?: { urls?: string[] };
        error?: { message?: string } | string;
      };

      const status = (json.status || '').toLowerCase();

      if (status === 'completed') {
        const videoUrl = json.result?.urls?.[0];
        if (!videoUrl) {
          return res.status(200).json({
            done: true,
            mode: 'storyboard-reel',
            reason: 'Krea job completed without a video URL; falling back to Storyboard Reel.',
          });
        }
        return res.status(200).json({
          done: true,
          mode: 'live',
          videoUrl,
        });
      }

      if (KREA_TERMINAL_FAILURE.has(status)) {
        const errText =
          typeof json.error === 'string' ? json.error : json.error?.message || status;
        return res.status(200).json({
          done: true,
          mode: 'storyboard-reel',
          reason: `Krea video generation ${errText}; falling back to Storyboard Reel.`,
        });
      }

      return res.status(200).json({ done: false, status });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const operation = await ai.operations.getVideosOperation({ operation: { name: op } as any });

    if (!operation.done) {
      return res.status(200).json({ done: false });
    }

    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return res.status(200).json({
        done: true,
        mode: 'storyboard-reel',
        reason: 'Video operation completed without a downloadable URI; falling back to Storyboard Reel.',
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim() || '';
    const separator = uri.includes('?') ? '&' : '?';
    const videoResp = await fetch(`${uri}${separator}key=${encodeURIComponent(apiKey)}`);
    if (!videoResp.ok) {
      return res.status(200).json({
        done: true,
        mode: 'storyboard-reel',
        reason: `Could not fetch generated video (${videoResp.status}); falling back to Storyboard Reel.`,
      });
    }

    const arrayBuffer = await videoResp.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');

    return res.status(200).json({
      done: true,
      mode: 'live',
      videoUrl: `data:video/mp4;base64,${base64}`,
    });
  } catch (err) {
    console.error('[/api/video-status] error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to poll video status',
    });
  }
}
