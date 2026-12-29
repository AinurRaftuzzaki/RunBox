import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  decodeWorkspaceFromHash,
  encodeWorkspaceToHash,
} from '../shareUrl';

describe('shareUrl', () => {
  it('encodes and decodes a workspace roundtrip', () => {
    const payload = {
      mode: 'javascript' as const,
      activeFileId: 'js-1',
      files: [
        {
          id: 'js-1',
          name: 'main.js',
          language: 'javascript' as const,
          mode: 'javascript' as const,
          content: 'console.log("hello share");',
        },
      ],
    };

    const hash = encodeWorkspaceToHash(payload);
    expect(hash.startsWith('#code=')).toBe(true);

    const decoded = decodeWorkspaceFromHash(hash);
    expect(decoded).toEqual(payload);
  });

  it('returns null for empty or invalid hashes', () => {
    expect(decodeWorkspaceFromHash('')).toBeNull();
    expect(decodeWorkspaceFromHash('#other=123')).toBeNull();
    expect(decodeWorkspaceFromHash('#code=not-valid-lz')).toBeNull();
  });

  it('builds a full share URL preserving origin and path', () => {
    const url = buildShareUrl(
      {
        mode: 'python',
        activeFileId: 'py-1',
        files: [
          {
            id: 'py-1',
            name: 'main.py',
            language: 'python',
            mode: 'python',
            content: 'print(1)',
          },
        ],
      },
      'https://runbox.example.com/playground'
    );

    expect(url.startsWith('https://runbox.example.com/playground#code=')).toBe(
      true
    );
  });
});
