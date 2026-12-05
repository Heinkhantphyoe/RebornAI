import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { DEMO_PRESETS } from '../demoPresets';

describe('DEMO_PRESETS', () => {
  it('includes 6 curated presets with unique IDs', () => {
    expect(DEMO_PRESETS).toHaveLength(6);
    const ids = new Set(DEMO_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(6);
  });

  it('references existing files on disk for every before image, after image, and demo video', () => {
    const rootDir = path.resolve(__dirname, '../../..');
    for (const preset of DEMO_PRESETS) {
      const beforePath = path.join(rootDir, preset.wasteImageUrl.replace(/^\//, ''));
      const afterPath = path.join(rootDir, preset.fallbackConceptImageUrl.replace(/^\//, ''));
      expect(fs.existsSync(beforePath), `Missing before image: ${beforePath}`).toBe(true);
      expect(fs.existsSync(afterPath), `Missing after image: ${afterPath}`).toBe(true);
      expect(preset.fallbackVideoUrl, `Missing fallbackVideoUrl for preset ${preset.id}`).toBeTruthy();
      const videoPath = path.join(rootDir, preset.fallbackVideoUrl!.replace(/^\//, ''));
      expect(fs.existsSync(videoPath), `Missing demo video: ${videoPath}`).toBe(true);
    }
  });

  it('provides at least 3 reuse ideas with safety considerations and non-confirmed opportunity disclaimers', () => {
    for (const preset of DEMO_PRESETS) {
      const { reuseIdeas, opportunities } = preset.preloadedAnalysis;
      expect(reuseIdeas.length).toBeGreaterThanOrEqual(3);
      for (const idea of reuseIdeas) {
        expect(idea.safetyConsiderations.length).toBeGreaterThan(0);
        expect(idea.preparationSteps.length).toBeGreaterThan(0);
        expect(idea.practicalNextStep.length).toBeGreaterThan(0);
      }
      expect(opportunities.length).toBeGreaterThanOrEqual(1);
      for (const opp of opportunities) {
        expect(opp.disclaimer.toLowerCase()).toContain('not a confirmed');
      }
    }
  });
});
