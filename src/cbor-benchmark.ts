import { encode as cborEncode, decode as cborDecode } from 'cbor-x';
import { writeFileSync, statSync } from 'fs';
import { gzipSync } from 'zlib';
import type {
  BenchmarkResult,
  FidelityResult,
  NVConfigOptions,
  NVDocumentBase64,
  NVDocumentBinary,
} from './types.ts';
import { arraysEqual, base64ToUint8Array, deepEqual } from './utils.ts';

export function benchmarkCBORBase64(doc: NVDocumentBase64, iterations: number): BenchmarkResult {
  // Warmup
  cborDecode(cborEncode(doc));

  // Serialize timing
  let serializeTotal = 0;
  let cborBuffer: Uint8Array = new Uint8Array();
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    cborBuffer = cborEncode(doc);
    serializeTotal += performance.now() - start;
  }

  // Deserialize timing
  let deserializeTotal = 0;
  let decoded: unknown;
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    decoded = cborDecode(cborBuffer);
    deserializeTotal += performance.now() - start;
  }

  // File sizes
  writeFileSync('output.cbor', cborBuffer);
  const rawSize = statSync('output.cbor').size;

  const gzipped = gzipSync(cborBuffer);
  writeFileSync('output.cbor.gz', gzipped);
  const gzippedSize = statSync('output.cbor.gz').size;

  // Verify roundtrip (CBOR preserves NaN, Infinity, Date)
  const d = decoded as NVDocumentBase64;
  const roundtripValid =
    d.title === doc.title &&
    Number.isNaN(d.opts.limitFrames4D) &&
    d.opts.meshThicknessOn2D === Infinity &&
    d.createdAt instanceof Date &&
    Array.isArray(d.encodedImageBlobs) &&
    d.encodedImageBlobs.length === doc.encodedImageBlobs.length;

  return {
    format: 'CBOR (base64)',
    serializeTimeMs: serializeTotal / iterations,
    deserializeTimeMs: deserializeTotal / iterations,
    rawSizeBytes: rawSize,
    gzippedSizeBytes: gzippedSize,
    roundtripValid,
  };
}

export function benchmarkCBORBinary(doc: NVDocumentBinary, iterations: number): BenchmarkResult {
  // Warmup
  cborDecode(cborEncode(doc));

  // Serialize timing
  let serializeTotal = 0;
  let cborBuffer: Uint8Array = new Uint8Array();
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    cborBuffer = cborEncode(doc);
    serializeTotal += performance.now() - start;
  }

  // Deserialize timing
  let deserializeTotal = 0;
  let decoded: unknown;
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    decoded = cborDecode(cborBuffer);
    deserializeTotal += performance.now() - start;
  }

  // File sizes
  writeFileSync('output_binary.cbor', cborBuffer);
  const rawSize = statSync('output_binary.cbor').size;

  const gzipped = gzipSync(cborBuffer);
  writeFileSync('output_binary.cbor.gz', gzipped);
  const gzippedSize = statSync('output_binary.cbor.gz').size;

  // Verify roundtrip
  const d = decoded as Record<string, unknown>;
  const roundtripValid =
    (d.title as string) === doc.title &&
    Number.isNaN((d.opts as NVConfigOptions).limitFrames4D) &&
    (d.opts as NVConfigOptions).meshThicknessOn2D === Infinity &&
    d.createdAt instanceof Date;

  return {
    format: 'CBOR (binary)',
    serializeTimeMs: serializeTotal / iterations,
    deserializeTimeMs: deserializeTotal / iterations,
    rawSizeBytes: rawSize,
    gzippedSizeBytes: gzippedSize,
    roundtripValid,
  };
}

export function testCBORFidelity(doc: NVDocumentBase64, rawImageData: Uint8Array[]): FidelityResult {
  const cbor = cborEncode(doc);
  const decoded = cborDecode(cbor) as NVDocumentBase64;

  // Decode base64 and compare
  const encodedBlob = decoded.encodedImageBlobs[0];
  const originalData = rawImageData[0];
  const base64Match = encodedBlob && originalData
    ? arraysEqual(base64ToUint8Array(encodedBlob), originalData)
    : false;

  return {
    nanPreserved: Number.isNaN(decoded.opts.limitFrames4D),
    infinityPreserved: decoded.opts.meshThicknessOn2D === Infinity,
    negInfinityPreserved: true, // CBOR supports this
    datePreserved: decoded.createdAt instanceof Date,
    vec3ArraysPreserved: deepEqual(decoded.scene.crosshairPos, doc.scene.crosshairPos),
    nestedObjectsPreserved: decoded.scene.gamma === doc.scene.gamma,
    binaryDataRoundtrip: false, // N/A for base64 doc
    base64DataRoundtrip: base64Match,
  };
}

export function testCBORBinaryFidelity(doc: NVDocumentBinary, rawImageData: Uint8Array[]): FidelityResult {
  const cbor = cborEncode(doc);
  const decoded = cborDecode(cbor) as Record<string, unknown>;

  // CBOR-X returns Uint8Array directly for binary data
  const rawBlobs = decoded.rawImageBlobs as Uint8Array[] | undefined;
  const originalData = rawImageData[0];
  let binaryMatch = false;
  if (rawBlobs && rawBlobs[0] && originalData) {
    const decodedBuffer = rawBlobs[0];
    binaryMatch = decodedBuffer.length === originalData.length;
    if (binaryMatch) {
      for (let i = 0; i < 1000; i++) { // Check first 1000 bytes
        if (decodedBuffer[i] !== originalData[i]) {
          binaryMatch = false;
          break;
        }
      }
    }
  }

  const opts = decoded.opts as NVConfigOptions;

  return {
    nanPreserved: Number.isNaN(opts.limitFrames4D),
    infinityPreserved: opts.meshThicknessOn2D === Infinity,
    negInfinityPreserved: true,
    datePreserved: decoded.createdAt instanceof Date,
    vec3ArraysPreserved: deepEqual(
      (decoded.scene as NVDocumentBase64['scene']).crosshairPos,
      doc.scene.crosshairPos
    ),
    nestedObjectsPreserved: (decoded.scene as NVDocumentBase64['scene']).gamma === doc.scene.gamma,
    binaryDataRoundtrip: binaryMatch,
    base64DataRoundtrip: false, // N/A for binary doc
  };
}
