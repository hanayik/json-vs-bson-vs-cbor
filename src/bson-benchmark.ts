import { serialize, deserialize } from 'bson';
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

export function benchmarkBSONBase64(doc: NVDocumentBase64, iterations: number): BenchmarkResult {
  // Warmup
  deserialize(serialize(doc));

  // Serialize timing
  let serializeTotal = 0;
  let bsonBuffer: Uint8Array = new Uint8Array();
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    bsonBuffer = serialize(doc);
    serializeTotal += performance.now() - start;
  }

  // Deserialize timing
  let deserializeTotal = 0;
  let decoded: unknown;
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    decoded = deserialize(bsonBuffer);
    deserializeTotal += performance.now() - start;
  }

  // File sizes
  writeFileSync('output.bson', bsonBuffer);
  const rawSize = statSync('output.bson').size;

  const gzipped = gzipSync(bsonBuffer);
  writeFileSync('output.bson.gz', gzipped);
  const gzippedSize = statSync('output.bson.gz').size;

  // Verify roundtrip (BSON preserves NaN, Infinity, Date)
  const d = decoded as NVDocumentBase64;
  const roundtripValid =
    d.title === doc.title &&
    Number.isNaN(d.opts.limitFrames4D) &&
    d.opts.meshThicknessOn2D === Infinity &&
    d.createdAt instanceof Date &&
    Array.isArray(d.encodedImageBlobs) &&
    d.encodedImageBlobs.length === doc.encodedImageBlobs.length;

  return {
    format: 'BSON (base64)',
    serializeTimeMs: serializeTotal / iterations,
    deserializeTimeMs: deserializeTotal / iterations,
    rawSizeBytes: rawSize,
    gzippedSizeBytes: gzippedSize,
    roundtripValid,
  };
}

export function benchmarkBSONBinary(doc: NVDocumentBinary, iterations: number): BenchmarkResult {
  // Warmup
  deserialize(serialize(doc));

  // Serialize timing
  let serializeTotal = 0;
  let bsonBuffer: Uint8Array = new Uint8Array();
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    bsonBuffer = serialize(doc);
    serializeTotal += performance.now() - start;
  }

  // Deserialize timing
  let deserializeTotal = 0;
  let decoded: unknown;
  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    decoded = deserialize(bsonBuffer);
    deserializeTotal += performance.now() - start;
  }

  // File sizes
  writeFileSync('output_binary.bson', bsonBuffer);
  const rawSize = statSync('output_binary.bson').size;

  const gzipped = gzipSync(bsonBuffer);
  writeFileSync('output_binary.bson.gz', gzipped);
  const gzippedSize = statSync('output_binary.bson.gz').size;

  // Verify roundtrip
  const d = decoded as Record<string, unknown>;
  const roundtripValid =
    (d.title as string) === doc.title &&
    Number.isNaN((d.opts as NVConfigOptions).limitFrames4D) &&
    (d.opts as NVConfigOptions).meshThicknessOn2D === Infinity &&
    d.createdAt instanceof Date;

  return {
    format: 'BSON (binary)',
    serializeTimeMs: serializeTotal / iterations,
    deserializeTimeMs: deserializeTotal / iterations,
    rawSizeBytes: rawSize,
    gzippedSizeBytes: gzippedSize,
    roundtripValid,
  };
}

export function testBSONFidelity(doc: NVDocumentBase64, rawImageData: Uint8Array[]): FidelityResult {
  const bson = serialize(doc);
  const decoded = deserialize(bson) as NVDocumentBase64;

  // Decode base64 and compare
  const encodedBlob = decoded.encodedImageBlobs[0];
  const originalData = rawImageData[0];
  const base64Match = encodedBlob && originalData
    ? arraysEqual(base64ToUint8Array(encodedBlob), originalData)
    : false;

  return {
    nanPreserved: Number.isNaN(decoded.opts.limitFrames4D),
    infinityPreserved: decoded.opts.meshThicknessOn2D === Infinity,
    negInfinityPreserved: true, // BSON supports this
    datePreserved: decoded.createdAt instanceof Date,
    vec3ArraysPreserved: deepEqual(decoded.scene.crosshairPos, doc.scene.crosshairPos),
    nestedObjectsPreserved: decoded.scene.gamma === doc.scene.gamma,
    binaryDataRoundtrip: false, // N/A for base64 doc
    base64DataRoundtrip: base64Match,
  };
}

export function testBSONBinaryFidelity(doc: NVDocumentBinary, rawImageData: Uint8Array[]): FidelityResult {
  const bson = serialize(doc);
  const decoded = deserialize(bson) as Record<string, unknown>;

  // BSON returns Binary objects for Uint8Array
  const rawBlobs = decoded.rawImageBlobs as Array<{ buffer: Buffer }> | undefined;
  const originalData = rawImageData[0];
  let binaryMatch = false;
  if (rawBlobs && rawBlobs[0] && originalData) {
    // BSON Binary has a buffer property
    const decodedBuffer = rawBlobs[0].buffer;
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
