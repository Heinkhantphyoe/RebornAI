import { describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GoogleGenAI } from '@google/genai';
import analyzeHandler from '../analyze';
import generateImageHandler from '../generate-image';
import generateVideoHandler from '../generate-video';
import videoStatusHandler from '../video-status';
import {
  DEFAULT_TEXT_MODELS,
  generateContentWithModelFallback,
  getTextModels,
} from '../_lib/gemini';

function createMockRes() {
  let statusCode = 200;
  let jsonBody: unknown = null;
  const res = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    setHeader() {
      return res;
    },
    json(body: unknown) {
      jsonBody = body;
      return res;
    },
    send(body: unknown) {
      jsonBody = body;
      return res;
    },
  } as unknown as VercelResponse;

  return {
    res,
    getStatus: () => statusCode,
    getBody: () => jsonBody as Record<string, unknown>,
  };
}

describe('Serverless API handlers', () => {
  it('analyze returns 405 for GET and 400 when imageDataUrl is missing', async () => {
    const getMock = createMockRes();
    await analyzeHandler({ method: 'GET' } as VercelRequest, getMock.res);
    expect(getMock.getStatus()).toBe(405);

    const postMock = createMockRes();
    await analyzeHandler({ method: 'POST', body: {} } as VercelRequest, postMock.res);
    expect(postMock.getStatus()).toBe(400);
  });

  it('analyze returns 503 MISSING_API_KEY when GEMINI_API_KEY is absent', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const mock = createMockRes();
      await analyzeHandler(
        {
          method: 'POST',
          body: { imageDataUrl: 'data:image/jpeg;base64,AAAA' },
        } as VercelRequest,
        mock.res
      );
      expect(mock.getStatus()).toBe(503);
      expect(mock.getBody().code).toBe('MISSING_API_KEY');
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('generate-image falls back cleanly to preset-visual or storyboard-card when IMAGE_PROVIDER is none', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    const prevProvider = process.env.IMAGE_PROVIDER;
    delete process.env.GEMINI_API_KEY;
    process.env.IMAGE_PROVIDER = 'none';

    try {
      const presetMock = createMockRes();
      await generateImageHandler(
        {
          method: 'POST',
          body: {
            identifiedMaterial: 'Cotton scraps',
            proposedProduct: 'Baby shirt',
            presetFallbackImageUrl: '/demo/images/baby-shirt.jpg',
          },
        } as VercelRequest,
        presetMock.res
      );
      expect(presetMock.getStatus()).toBe(200);
      expect(presetMock.getBody().providerMode).toBe('preset-visual');
      expect(presetMock.getBody().imageDataUrl).toBe('/demo/images/baby-shirt.jpg');

      const customMock = createMockRes();
      await generateImageHandler(
        {
          method: 'POST',
          body: {
            identifiedMaterial: 'Cotton scraps',
            proposedProduct: 'Patchwork bag',
          },
        } as VercelRequest,
        customMock.res
      );
      expect(customMock.getStatus()).toBe(200);
      expect(customMock.getBody().providerMode).toBe('storyboard-card');
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
      if (prevProvider !== undefined) process.env.IMAGE_PROVIDER = prevProvider;
      else delete process.env.IMAGE_PROVIDER;
    }
  });

  it('generate-image calls Cloudflare Workers AI when IMAGE_PROVIDER=cloudflare', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    const prevProvider = process.env.IMAGE_PROVIDER;
    const prevAcct = process.env.CLOUDFLARE_ACCOUNT_ID;
    const prevToken = process.env.CLOUDFLARE_API_TOKEN;
    const prevFetch = globalThis.fetch;

    delete process.env.GEMINI_API_KEY;
    process.env.IMAGE_PROVIDER = 'cloudflare';
    process.env.CLOUDFLARE_ACCOUNT_ID = 'acct_123';
    process.env.CLOUDFLARE_API_TOKEN = 'cf_tok_456';

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        result: { image: 'ZmFrZWltYWdl' },
      }),
    }) as unknown as typeof fetch;

    try {
      const mock = createMockRes();
      await generateImageHandler(
        {
          method: 'POST',
          body: {
            identifiedMaterial: 'Cotton scraps',
            proposedProduct: 'Baby shirt',
          },
        } as VercelRequest,
        mock.res
      );

      expect(mock.getStatus()).toBe(200);
      expect(mock.getBody().providerMode).toBe('live-ai');
      expect(mock.getBody().imageDataUrl).toBe('data:image/jpeg;base64,ZmFrZWltYWdl');
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/accounts/acct_123/ai/run/@cf/black-forest-labs/flux-1-schnell'),
        expect.objectContaining({ method: 'POST' })
      );
    } finally {
      globalThis.fetch = prevFetch;
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
      if (prevProvider !== undefined) process.env.IMAGE_PROVIDER = prevProvider;
      else delete process.env.IMAGE_PROVIDER;
      if (prevAcct !== undefined) process.env.CLOUDFLARE_ACCOUNT_ID = prevAcct;
      else delete process.env.CLOUDFLARE_ACCOUNT_ID;
      if (prevToken !== undefined) process.env.CLOUDFLARE_API_TOKEN = prevToken;
      else delete process.env.CLOUDFLARE_API_TOKEN;
    }
  });

  it('generate-video falls back cleanly to prepared-video or storyboard-reel', async () => {
    const prevProvider = process.env.VIDEO_PROVIDER;
    process.env.VIDEO_PROVIDER = 'none';
    try {
      const preparedMock = createMockRes();
      await generateVideoHandler(
        {
          method: 'POST',
          body: {
            prompt: 'Test story',
            presetFallbackVideoUrl: '/demo/videos/fabric.mp4',
          },
        } as VercelRequest,
        preparedMock.res
      );
      expect(preparedMock.getStatus()).toBe(200);
      expect(preparedMock.getBody().mode).toBe('prepared-video');

      const reelMock = createMockRes();
      await generateVideoHandler(
        {
          method: 'POST',
          body: { prompt: 'Test story' },
        } as VercelRequest,
        reelMock.res
      );
      expect(reelMock.getStatus()).toBe(200);
      expect(reelMock.getBody().mode).toBe('storyboard-reel');
    } finally {
      if (prevProvider !== undefined) process.env.VIDEO_PROVIDER = prevProvider;
      else delete process.env.VIDEO_PROVIDER;
    }
  });

  it('generate-video and video-status handle Krea AI job start and completion polling', async () => {
    const prevProvider = process.env.VIDEO_PROVIDER;
    const prevKreaKey = process.env.KREA_API_KEY;
    const prevFetch = globalThis.fetch;

    process.env.VIDEO_PROVIDER = 'krea';
    process.env.KREA_API_KEY = 'krea_test_key';

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ job_id: 'job_abc_789' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'processing' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'completed',
          result: { urls: ['https://gen.krea.ai/videos/baby-shirt.mp4'] },
        }),
      }) as unknown as typeof fetch;

    try {
      const startMock = createMockRes();
      await generateVideoHandler(
        {
          method: 'POST',
          body: { prompt: 'Happy baby wearing upcycled cotton shirt' },
        } as VercelRequest,
        startMock.res
      );
      expect(startMock.getStatus()).toBe(200);
      expect(startMock.getBody().mode).toBe('live');
      expect(startMock.getBody().provider).toBe('krea');
      expect(startMock.getBody().operationName).toBe('job_abc_789');

      const pendingMock = createMockRes();
      await videoStatusHandler(
        {
          method: 'GET',
          query: { op: 'job_abc_789', provider: 'krea' },
        } as unknown as VercelRequest,
        pendingMock.res
      );
      expect(pendingMock.getStatus()).toBe(200);
      expect(pendingMock.getBody().done).toBe(false);

      const doneMock = createMockRes();
      await videoStatusHandler(
        {
          method: 'GET',
          query: { op: 'job_abc_789', provider: 'krea' },
        } as unknown as VercelRequest,
        doneMock.res
      );
      expect(doneMock.getStatus()).toBe(200);
      expect(doneMock.getBody().done).toBe(true);
      expect(doneMock.getBody().mode).toBe('live');
      expect(doneMock.getBody().videoUrl).toBe('https://gen.krea.ai/videos/baby-shirt.mp4');
    } finally {
      globalThis.fetch = prevFetch;
      if (prevProvider !== undefined) process.env.VIDEO_PROVIDER = prevProvider;
      else delete process.env.VIDEO_PROVIDER;
      if (prevKreaKey !== undefined) process.env.KREA_API_KEY = prevKreaKey;
      else delete process.env.KREA_API_KEY;
    }
  });

  it('getTextModels orders the configured models and prioritizes preferredModel', () => {
    const prevModels = process.env.GEMINI_TEXT_MODELS;
    const prevModel = process.env.GEMINI_TEXT_MODEL;
    delete process.env.GEMINI_TEXT_MODELS;
    delete process.env.GEMINI_TEXT_MODEL;

    try {
      expect(getTextModels()).toEqual([...DEFAULT_TEXT_MODELS]);
      expect(getTextModels('gemini-3.1-flash-lite')).toEqual([
        'gemini-3.1-flash-lite',
        'gemini-4-neon',
        'gemini-4-hydrogen',
        'gemini-3.6-flash-lite',
        'gemini-3-flash-live',
      ]);

      process.env.GEMINI_TEXT_MODELS = 'gemini-4-neon,gemini-4-hydrogen,gemini-3.1-flash-lite';
      expect(getTextModels('auto')).toEqual([
        'gemini-4-neon',
        'gemini-4-hydrogen',
        'gemini-3.1-flash-lite',
      ]);
    } finally {
      if (prevModels !== undefined) process.env.GEMINI_TEXT_MODELS = prevModels;
      else delete process.env.GEMINI_TEXT_MODELS;
      if (prevModel !== undefined) process.env.GEMINI_TEXT_MODEL = prevModel;
      else delete process.env.GEMINI_TEXT_MODEL;
    }
  });

  it('generateContentWithModelFallback switches models when earlier models are unavailable', async () => {
    const generateContent = vi
      .fn()
      .mockRejectedValueOnce(new Error('404 NOT_FOUND: model not available'))
      .mockRejectedValueOnce(new Error('429 RESOURCE_EXHAUSTED: quota exceeded'))
      .mockResolvedValueOnce({ text: '{"ok":true}' });

    const mockAi = {
      models: { generateContent },
    } as unknown as GoogleGenAI;

    const result = await generateContentWithModelFallback(
      mockAi,
      { contents: [{ role: 'user', parts: [{ text: 'analyze' }] }] },
      {
        models: [
          'gemini-4-neon',
          'gemini-4-hydrogen',
          'gemini-3.6-flash-lite',
          'gemini-3.1-flash-lite',
          'gemini-3-flash-live',
        ],
      }
    );

    expect(result.model).toBe('gemini-3.6-flash-lite');
    expect(result.response.text).toBe('{"ok":true}');
    expect(generateContent).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ model: 'gemini-4-neon' })
    );
    expect(generateContent).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ model: 'gemini-4-hydrogen' })
    );
    expect(generateContent).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({ model: 'gemini-3.6-flash-lite' })
    );
  });
});
