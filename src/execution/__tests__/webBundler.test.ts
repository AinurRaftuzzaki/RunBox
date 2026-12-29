import { describe, expect, it } from 'vitest';
import { buildWebPreviewDocument } from '../webBundler';

describe('buildWebPreviewDocument', () => {
  it('bundles HTML, CSS, JS, and console bridge with runId', () => {
    const doc = buildWebPreviewDocument({
      html: '<h1>Hello</h1>',
      css: 'h1 { color: red; }',
      js: 'console.log("loaded");',
      runId: 'run-123',
    });

    expect(doc).toContain('<!doctype html>');
    expect(doc).toContain('<h1>Hello</h1>');
    expect(doc).toContain('<style>\nh1 { color: red; }\n</style>');
    expect(doc).toContain('console.log("loaded");');
    expect(doc).toContain('"run-123"');
    expect(doc).toContain('runbox-web-preview');
  });

  it('escapes closing script tags inside user JS', () => {
    const doc = buildWebPreviewDocument({
      html: '',
      css: '',
      js: 'const s = "</script><script>alert(1)</script>";',
      runId: 'run-456',
    });

    expect(doc).toContain('<\\/script>');
    expect(doc).not.toContain('const s = "</script>');
  });
});
