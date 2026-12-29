import LZString from 'lz-string';
import type { PlaygroundFile, PlaygroundMode } from '../types/playground';
import { isValidFileArray } from './storage';

const HASH_PREFIX = '#code=';

export interface SharedWorkspace {
  mode: PlaygroundMode;
  files: PlaygroundFile[];
  activeFileId: string;
}

export function encodeWorkspaceToHash(workspace: SharedWorkspace): string {
  const json = JSON.stringify(workspace);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `${HASH_PREFIX}${compressed}`;
}

export function decodeWorkspaceFromHash(hash: string): SharedWorkspace | null {
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  const encoded = hash.slice(HASH_PREFIX.length);
  if (!encoded) return null;

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as Partial<SharedWorkspace>;
    if (
      !parsed ||
      (parsed.mode !== 'javascript' &&
        parsed.mode !== 'python' &&
        parsed.mode !== 'web') ||
      !isValidFileArray(parsed.files) ||
      typeof parsed.activeFileId !== 'string'
    ) {
      return null;
    }

    return {
      mode: parsed.mode,
      files: parsed.files,
      activeFileId: parsed.activeFileId,
    };
  } catch {
    return null;
  }
}

export function buildShareUrl(workspace: SharedWorkspace, baseHref: string): string {
  const url = new URL(baseHref);
  url.hash = encodeWorkspaceToHash(workspace);
  return url.toString();
}
