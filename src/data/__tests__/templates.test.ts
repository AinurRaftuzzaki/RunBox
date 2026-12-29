import { describe, expect, it } from 'vitest';
import { PLAYGROUND_TEMPLATES } from '../templates';

describe('PLAYGROUND_TEMPLATES', () => {
  it('includes all required portfolio templates with valid structure', () => {
    const ids = PLAYGROUND_TEMPLATES.map((t) => t.id);
    expect(ids).toContain('halo-dunia-js');
    expect(ids).toContain('fetch-api-js');
    expect(ids).toContain('halo-dunia-py');
    expect(ids).toContain('kalkulator-py');
    expect(ids).toContain('kalkulator-web');
    expect(ids).toContain('animasi-canvas-web');

    for (const tpl of PLAYGROUND_TEMPLATES) {
      expect(tpl.files.length).toBeGreaterThan(0);
      expect(tpl.files.some((f) => f.id === tpl.activeFileId)).toBe(true);
      for (const file of tpl.files) {
        expect(file.mode).toBe(tpl.mode);
        expect(file.content.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
