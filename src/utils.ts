import { readdirSync, statSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// Cross-runtime compatible way to get __dirname equivalent
function getCurrentDir(): string {
  // Bun uses import.meta.dir
  if (typeof (import.meta as { dir?: string }).dir === 'string') {
    return (import.meta as { dir: string }).dir;
  }
  // Node.js 20.11+ uses import.meta.dirname
  if (typeof (import.meta as { dirname?: string }).dirname === 'string') {
    return (import.meta as { dirname: string }).dirname;
  }
  // Fallback for older Node.js
  return dirname(fileURLToPath(import.meta.url));
}

export function getDirectorySizeKB(dirPath: string): number {
  let totalSize = 0;

  function calculateSize(currentPath: string): void {
    const stats = statSync(currentPath);
    if (stats.isFile()) {
      totalSize += stats.size;
    } else if (stats.isDirectory()) {
      const entries = readdirSync(currentPath);
      for (const entry of entries) {
        calculateSize(join(currentPath, entry));
      }
    }
  }

  calculateSize(dirPath);
  return Math.round(totalSize / 1024);
}

export function getDependencySizeKB(packageName: string): number {
  const nodeModulesPath = join(getCurrentDir(), '..', 'node_modules', packageName);
  return getDirectorySizeKB(nodeModulesPath);
}

export function generateRandomUint8Array(size: number): Uint8Array {
  const arr = new Uint8Array(size);
  for (let i = 0; i < size; i++) {
    arr[i] = Math.floor(Math.random() * 256);
  }
  return arr;
}

export function uint8ArrayToBase64(arr: Uint8Array): string {
  return Buffer.from(arr).toString('base64');
}

export function base64ToUint8Array(base64: string): Uint8Array {
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

export function formatMs(ms: number): string {
  return ms.toFixed(2) + ' ms';
}

export function arraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;
  if (a === null || b === null) return a === b;

  // Handle NaN
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    return a === b;
  }

  // Handle Date
  if (a instanceof Date && b instanceof Date) {
    return a.getTime() === b.getTime();
  }

  // Handle arrays
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  // Handle objects
  if (typeof a === 'object' && typeof b === 'object') {
    const aKeys = Object.keys(a as object);
    const bKeys = Object.keys(b as object);
    if (aKeys.length !== bKeys.length) return false;
    for (const key of aKeys) {
      if (!deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])) {
        return false;
      }
    }
    return true;
  }

  return false;
}
