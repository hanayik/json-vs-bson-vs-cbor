import { writeFileSync, statSync } from 'fs';
import { gzipSync } from 'zlib';
import type { BenchmarkResult, FidelityResult, NVDocumentBase64 } from './types.ts';
import { deepEqual } from './utils.ts';

export function benchmarkJSON(doc: NVDocumentBase64, iterations: number): BenchmarkResult {
  // Warmup
  JSON.parse(JSON.stringify(doc));

  // Serialize timing
  let serializeTotal = 0;
  let jsonString = '';
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    jsonString = JSON.stringify(doc);
    serializeTotal += performance.now() - start;
  }

  // Deserialize timing
  let deserializeTotal = 0;
  let decoded: unknown;
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    decoded = JSON.parse(jsonString);
    deserializeTotal += performance.now() - start;
  }

  // File sizes
  writeFileSync('output.json', jsonString);
  const rawSize = statSync('output.json').size;

  const gzipped = gzipSync(jsonString);
  writeFileSync('output.json.gz', gzipped);
  const gzippedSize = statSync('output.json.gz').size;

  // Verify roundtrip (JSON loses NaN, Infinity, Date)
  const d = decoded as NVDocumentBase64;
  const roundtripValid =
    d.title === doc.title &&
    Array.isArray(d.encodedImageBlobs) &&
    d.encodedImageBlobs.length === doc.encodedImageBlobs.length &&
    d.encodedImageBlobs[0] === doc.encodedImageBlobs[0];

  return {
    format: 'JSON',
    serializeTimeMs: serializeTotal / iterations,
    deserializeTimeMs: deserializeTotal / iterations,
    rawSizeBytes: rawSize,
    gzippedSizeBytes: gzippedSize,
    roundtripValid,
  };
}

export function testJSONFidelity(doc: NVDocumentBase64): FidelityResult {
  const json = JSON.stringify(doc);
  const decoded = JSON.parse(json) as NVDocumentBase64;

  return {
    nanPreserved: Number.isNaN(decoded.opts.limitFrames4D), // JSON: null
    infinityPreserved: decoded.opts.meshThicknessOn2D === Infinity, // JSON: null
    negInfinityPreserved: false, // Not tested
    datePreserved: decoded.createdAt instanceof Date, // JSON: string
    vec3ArraysPreserved: deepEqual(decoded.scene.crosshairPos, doc.scene.crosshairPos),
    nestedObjectsPreserved: decoded.scene.gamma === doc.scene.gamma,
    binaryDataRoundtrip: false, // N/A for base64 doc
    base64DataRoundtrip: decoded.encodedImageBlobs[0] === doc.encodedImageBlobs[0],
  };
}
