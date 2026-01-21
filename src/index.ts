import { createTestData } from './data.ts';
import { formatBytes, formatMs, getDependencySizeKB } from './utils.ts';
import { benchmarkJSON, testJSONFidelity } from './json-benchmark.ts';
import {
  benchmarkBSONBase64,
  benchmarkBSONBinary,
  testBSONFidelity,
  testBSONBinaryFidelity,
} from './bson-benchmark.ts';
import {
  benchmarkCBORBase64,
  benchmarkCBORBinary,
  testCBORFidelity,
  testCBORBinaryFidelity,
} from './cbor-benchmark.ts';
import { generateCharts } from './charts.ts';

// ============================================================================
// Constants
// ============================================================================

const ITERATIONS = 10;
const IMAGE_SIZE_MB = 5;

// ============================================================================
// Main
// ============================================================================

console.log('=== NVDocument Test Data ===');
console.log(`Generating ${IMAGE_SIZE_MB} MB of image data per image (2 images)...`);

const { base64Doc, binaryDoc, rawImageData } = createTestData(IMAGE_SIZE_MB);

const rawTotalSize = rawImageData.reduce((sum, arr) => sum + arr.length, 0);
const base64TotalSize = base64Doc.encodedImageBlobs.reduce((sum, s) => sum + s.length, 0);

console.log(`Raw image data: ${formatBytes(rawTotalSize)}`);
console.log(`Base64 encoded: ${formatBytes(base64TotalSize)} (${((base64TotalSize / rawTotalSize - 1) * 100).toFixed(1)}% overhead)`);
console.log(`Measurements: ${base64Doc.completedMeasurements.length}`);
console.log(`Angles: ${base64Doc.completedAngles.length}`);
console.log(`Labels: ${base64Doc.labels.length}`);
console.log('');

// ============================================================================
// Test 1: Base64 Encoded Data (current NVDocument approach)
// ============================================================================

console.log('=== Test 1: Base64 Encoded Data (current NVDocument approach) ===');
console.log(`Running ${ITERATIONS} iterations...`);
console.log('');

const jsonResult = benchmarkJSON(base64Doc, ITERATIONS);
const bsonBase64Result = benchmarkBSONBase64(base64Doc, ITERATIONS);
const cborBase64Result = benchmarkCBORBase64(base64Doc, ITERATIONS);

console.log('Serialization Timing (avg of ' + ITERATIONS + ' runs):');
console.log('Format          | Serialize    | Deserialize');
console.log('----------------|--------------|-------------');
console.log(`JSON            | ${formatMs(jsonResult.serializeTimeMs).padStart(12)} | ${formatMs(jsonResult.deserializeTimeMs).padStart(11)}`);
console.log(`BSON (base64)   | ${formatMs(bsonBase64Result.serializeTimeMs).padStart(12)} | ${formatMs(bsonBase64Result.deserializeTimeMs).padStart(11)}`);
console.log(`CBOR (base64)   | ${formatMs(cborBase64Result.serializeTimeMs).padStart(12)} | ${formatMs(cborBase64Result.deserializeTimeMs).padStart(11)}`);
console.log('');

console.log('File Sizes:');
console.log('Format          | Raw          | Gzipped      | Gzip Ratio');
console.log('----------------|--------------|--------------|------------');
console.log(`JSON            | ${formatBytes(jsonResult.rawSizeBytes).padStart(12)} | ${formatBytes(jsonResult.gzippedSizeBytes).padStart(12)} | ${((jsonResult.gzippedSizeBytes / jsonResult.rawSizeBytes) * 100).toFixed(1).padStart(9)}%`);
console.log(`BSON (base64)   | ${formatBytes(bsonBase64Result.rawSizeBytes).padStart(12)} | ${formatBytes(bsonBase64Result.gzippedSizeBytes).padStart(12)} | ${((bsonBase64Result.gzippedSizeBytes / bsonBase64Result.rawSizeBytes) * 100).toFixed(1).padStart(9)}%`);
console.log(`CBOR (base64)   | ${formatBytes(cborBase64Result.rawSizeBytes).padStart(12)} | ${formatBytes(cborBase64Result.gzippedSizeBytes).padStart(12)} | ${((cborBase64Result.gzippedSizeBytes / cborBase64Result.rawSizeBytes) * 100).toFixed(1).padStart(9)}%`);
console.log('');

// ============================================================================
// Test 2: Binary Data (native binary support)
// ============================================================================

console.log('=== Test 2: Binary Data (native binary support) ===');
console.log(`Running ${ITERATIONS} iterations...`);
console.log('');

const bsonBinaryResult = benchmarkBSONBinary(binaryDoc, ITERATIONS);
const cborBinaryResult = benchmarkCBORBinary(binaryDoc, ITERATIONS);

console.log('Serialization Timing (avg of ' + ITERATIONS + ' runs):');
console.log('Format          | Serialize    | Deserialize');
console.log('----------------|--------------|-------------');
console.log(`BSON (binary)   | ${formatMs(bsonBinaryResult.serializeTimeMs).padStart(12)} | ${formatMs(bsonBinaryResult.deserializeTimeMs).padStart(11)}`);
console.log(`CBOR (binary)   | ${formatMs(cborBinaryResult.serializeTimeMs).padStart(12)} | ${formatMs(cborBinaryResult.deserializeTimeMs).padStart(11)}`);
console.log('');

console.log('File Sizes:');
console.log('Format          | Raw          | Gzipped      | Gzip Ratio');
console.log('----------------|--------------|--------------|------------');
console.log(`BSON (binary)   | ${formatBytes(bsonBinaryResult.rawSizeBytes).padStart(12)} | ${formatBytes(bsonBinaryResult.gzippedSizeBytes).padStart(12)} | ${((bsonBinaryResult.gzippedSizeBytes / bsonBinaryResult.rawSizeBytes) * 100).toFixed(1).padStart(9)}%`);
console.log(`CBOR (binary)   | ${formatBytes(cborBinaryResult.rawSizeBytes).padStart(12)} | ${formatBytes(cborBinaryResult.gzippedSizeBytes).padStart(12)} | ${((cborBinaryResult.gzippedSizeBytes / cborBinaryResult.rawSizeBytes) * 100).toFixed(1).padStart(9)}%`);
console.log('');

// ============================================================================
// Overall Comparison
// ============================================================================

console.log('=== Overall Comparison ===');
console.log('                      | Raw Size     | Gzipped      | Serialize    | Deserialize');
console.log('----------------------|--------------|--------------|--------------|-------------');
console.log(`JSON (base64)         | ${formatBytes(jsonResult.rawSizeBytes).padStart(12)} | ${formatBytes(jsonResult.gzippedSizeBytes).padStart(12)} | ${formatMs(jsonResult.serializeTimeMs).padStart(12)} | ${formatMs(jsonResult.deserializeTimeMs).padStart(11)}`);
console.log(`BSON (base64)         | ${formatBytes(bsonBase64Result.rawSizeBytes).padStart(12)} | ${formatBytes(bsonBase64Result.gzippedSizeBytes).padStart(12)} | ${formatMs(bsonBase64Result.serializeTimeMs).padStart(12)} | ${formatMs(bsonBase64Result.deserializeTimeMs).padStart(11)}`);
console.log(`BSON (binary)         | ${formatBytes(bsonBinaryResult.rawSizeBytes).padStart(12)} | ${formatBytes(bsonBinaryResult.gzippedSizeBytes).padStart(12)} | ${formatMs(bsonBinaryResult.serializeTimeMs).padStart(12)} | ${formatMs(bsonBinaryResult.deserializeTimeMs).padStart(11)}`);
console.log(`CBOR (base64)         | ${formatBytes(cborBase64Result.rawSizeBytes).padStart(12)} | ${formatBytes(cborBase64Result.gzippedSizeBytes).padStart(12)} | ${formatMs(cborBase64Result.serializeTimeMs).padStart(12)} | ${formatMs(cborBase64Result.deserializeTimeMs).padStart(11)}`);
console.log(`CBOR (binary)         | ${formatBytes(cborBinaryResult.rawSizeBytes).padStart(12)} | ${formatBytes(cborBinaryResult.gzippedSizeBytes).padStart(12)} | ${formatMs(cborBinaryResult.serializeTimeMs).padStart(12)} | ${formatMs(cborBinaryResult.deserializeTimeMs).padStart(11)}`);
console.log('');

// Size comparisons
const jsonVsBsonBase64Raw = jsonResult.rawSizeBytes / bsonBase64Result.rawSizeBytes;
const jsonVsBsonBinaryRaw = jsonResult.rawSizeBytes / bsonBinaryResult.rawSizeBytes;
const jsonVsCborBase64Raw = jsonResult.rawSizeBytes / cborBase64Result.rawSizeBytes;
const jsonVsCborBinaryRaw = jsonResult.rawSizeBytes / cborBinaryResult.rawSizeBytes;
const bsonBase64VsBinaryRaw = bsonBase64Result.rawSizeBytes / bsonBinaryResult.rawSizeBytes;
const cborBase64VsBinaryRaw = cborBase64Result.rawSizeBytes / cborBinaryResult.rawSizeBytes;
const bsonBinaryVsCborBinaryRaw = bsonBinaryResult.rawSizeBytes / cborBinaryResult.rawSizeBytes;

console.log('Size Ratios (raw, >1x = first is larger):');
console.log(`  JSON vs BSON (base64): ${jsonVsBsonBase64Raw.toFixed(2)}x`);
console.log(`  JSON vs BSON (binary): ${jsonVsBsonBinaryRaw.toFixed(2)}x`);
console.log(`  JSON vs CBOR (base64): ${jsonVsCborBase64Raw.toFixed(2)}x`);
console.log(`  JSON vs CBOR (binary): ${jsonVsCborBinaryRaw.toFixed(2)}x`);
console.log(`  BSON base64 vs binary: ${bsonBase64VsBinaryRaw.toFixed(2)}x`);
console.log(`  CBOR base64 vs binary: ${cborBase64VsBinaryRaw.toFixed(2)}x`);
console.log(`  BSON binary vs CBOR binary: ${bsonBinaryVsCborBinaryRaw.toFixed(2)}x`);
console.log('');

// Speed comparisons (>1x means format is faster than JSON, <1x means slower)
const bsonBase64SerializeSpeedup = jsonResult.serializeTimeMs / bsonBase64Result.serializeTimeMs;
const bsonBase64DeserializeSpeedup = jsonResult.deserializeTimeMs / bsonBase64Result.deserializeTimeMs;
const bsonBinarySerializeSpeedup = jsonResult.serializeTimeMs / bsonBinaryResult.serializeTimeMs;
const bsonBinaryDeserializeSpeedup = jsonResult.deserializeTimeMs / bsonBinaryResult.deserializeTimeMs;
const cborBase64SerializeSpeedup = jsonResult.serializeTimeMs / cborBase64Result.serializeTimeMs;
const cborBase64DeserializeSpeedup = jsonResult.deserializeTimeMs / cborBase64Result.deserializeTimeMs;
const cborBinarySerializeSpeedup = jsonResult.serializeTimeMs / cborBinaryResult.serializeTimeMs;
const cborBinaryDeserializeSpeedup = jsonResult.deserializeTimeMs / cborBinaryResult.deserializeTimeMs;

console.log('Speed vs JSON (>1x = faster, <1x = slower):');
console.log(`  BSON (base64) serialize:   ${bsonBase64SerializeSpeedup.toFixed(2)}x`);
console.log(`  BSON (base64) deserialize: ${bsonBase64DeserializeSpeedup.toFixed(2)}x`);
console.log(`  BSON (binary) serialize:   ${bsonBinarySerializeSpeedup.toFixed(2)}x`);
console.log(`  BSON (binary) deserialize: ${bsonBinaryDeserializeSpeedup.toFixed(2)}x`);
console.log(`  CBOR (base64) serialize:   ${cborBase64SerializeSpeedup.toFixed(2)}x`);
console.log(`  CBOR (base64) deserialize: ${cborBase64DeserializeSpeedup.toFixed(2)}x`);
console.log(`  CBOR (binary) serialize:   ${cborBinarySerializeSpeedup.toFixed(2)}x`);
console.log(`  CBOR (binary) deserialize: ${cborBinaryDeserializeSpeedup.toFixed(2)}x`);
console.log('');

// ============================================================================
// Data Fidelity
// ============================================================================

console.log('=== Data Fidelity ===');

const jsonFidelity = testJSONFidelity(base64Doc);
const bsonFidelity = testBSONFidelity(base64Doc, rawImageData);
const bsonBinaryFidelity = testBSONBinaryFidelity(binaryDoc, rawImageData);
const cborFidelity = testCBORFidelity(base64Doc, rawImageData);
const cborBinaryFidelity = testCBORBinaryFidelity(binaryDoc, rawImageData);

console.log('');
console.log('Feature                | JSON   | BSON b64 | BSON bin | CBOR b64 | CBOR bin');
console.log('-----------------------|--------|----------|----------|----------|----------');
console.log(`NaN preserved          | ${(jsonFidelity.nanPreserved ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.nanPreserved ? '✓' : '✗').padStart(8)} | ${(bsonBinaryFidelity.nanPreserved ? '✓' : '✗').padStart(8)} | ${(cborFidelity.nanPreserved ? '✓' : '✗').padStart(8)} | ${(cborBinaryFidelity.nanPreserved ? '✓' : '✗').padStart(8)}`);
console.log(`Infinity preserved     | ${(jsonFidelity.infinityPreserved ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.infinityPreserved ? '✓' : '✗').padStart(8)} | ${(bsonBinaryFidelity.infinityPreserved ? '✓' : '✗').padStart(8)} | ${(cborFidelity.infinityPreserved ? '✓' : '✗').padStart(8)} | ${(cborBinaryFidelity.infinityPreserved ? '✓' : '✗').padStart(8)}`);
console.log(`Date preserved         | ${(jsonFidelity.datePreserved ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.datePreserved ? '✓' : '✗').padStart(8)} | ${(bsonBinaryFidelity.datePreserved ? '✓' : '✗').padStart(8)} | ${(cborFidelity.datePreserved ? '✓' : '✗').padStart(8)} | ${(cborBinaryFidelity.datePreserved ? '✓' : '✗').padStart(8)}`);
console.log(`Vec3 arrays preserved  | ${(jsonFidelity.vec3ArraysPreserved ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.vec3ArraysPreserved ? '✓' : '✗').padStart(8)} | ${(bsonBinaryFidelity.vec3ArraysPreserved ? '✓' : '✗').padStart(8)} | ${(cborFidelity.vec3ArraysPreserved ? '✓' : '✗').padStart(8)} | ${(cborBinaryFidelity.vec3ArraysPreserved ? '✓' : '✗').padStart(8)}`);
console.log(`Nested objects match   | ${(jsonFidelity.nestedObjectsPreserved ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.nestedObjectsPreserved ? '✓' : '✗').padStart(8)} | ${(bsonBinaryFidelity.nestedObjectsPreserved ? '✓' : '✗').padStart(8)} | ${(cborFidelity.nestedObjectsPreserved ? '✓' : '✗').padStart(8)} | ${(cborBinaryFidelity.nestedObjectsPreserved ? '✓' : '✗').padStart(8)}`);
console.log(`Base64 data roundtrip  | ${(jsonFidelity.base64DataRoundtrip ? '✓' : '✗').padStart(6)} | ${(bsonFidelity.base64DataRoundtrip ? '✓' : '✗').padStart(8)} | ${'-'.padStart(8)} | ${(cborFidelity.base64DataRoundtrip ? '✓' : '✗').padStart(8)} | ${'-'.padStart(8)}`);
console.log(`Binary data roundtrip  | ${'-'.padStart(6)} | ${'-'.padStart(8)} | ${(bsonBinaryFidelity.binaryDataRoundtrip ? '✓' : '✗').padStart(8)} | ${'-'.padStart(8)} | ${(cborBinaryFidelity.binaryDataRoundtrip ? '✓' : '✗').padStart(8)}`);
console.log('');

console.log('Roundtrip Validation:');
console.log(`  JSON:          ${jsonResult.roundtripValid ? 'PASS' : 'FAIL'}`);
console.log(`  BSON (base64): ${bsonBase64Result.roundtripValid ? 'PASS' : 'FAIL'}`);
console.log(`  BSON (binary): ${bsonBinaryResult.roundtripValid ? 'PASS' : 'FAIL'}`);
console.log(`  CBOR (base64): ${cborBase64Result.roundtripValid ? 'PASS' : 'FAIL'}`);
console.log(`  CBOR (binary): ${cborBinaryResult.roundtripValid ? 'PASS' : 'FAIL'}`);
console.log('');

// ============================================================================
// Summary
// ============================================================================

console.log('=== Summary ===');
console.log('');
console.log('JSON limitations:');
console.log('  - Cannot preserve NaN (becomes null)');
console.log('  - Cannot preserve Infinity (becomes null)');
console.log('  - Dates become ISO strings (need manual parsing)');
console.log('  - Binary data must be base64 encoded (+33% size)');
console.log('');
console.log('BSON advantages:');
console.log('  - Preserves NaN, Infinity, -Infinity natively');
console.log('  - Preserves Date objects natively');
console.log('  - Native binary type (no base64 overhead)');
console.log('  - More compact for numeric data');
console.log('');
console.log('BSON considerations:');
console.log('  - Slightly slower serialization than JSON.stringify');
console.log('  - Requires bson library (not built into JS)');
console.log('  - No partial deserialization (same as JSON)');
console.log('');
console.log('CBOR advantages:');
console.log('  - IETF standard (RFC 8949)');
console.log('  - Preserves NaN, Infinity, -Infinity natively');
console.log('  - Preserves Date objects natively');
console.log('  - Native binary type (no base64 overhead)');
console.log('  - More compact encoding than BSON');
console.log('  - cbor-x is extremely fast (often faster than JSON)');
console.log('  - Extensible via semantic tags');
console.log('  - Used in WebAuthn, CoAP, COSE');
console.log('');
console.log('CBOR considerations:');
console.log('  - Requires cbor-x library (not built into JS)');
console.log('  - Less common than JSON in web APIs');
console.log('');
console.log('Files written:');
console.log('  - output.json, output.json.gz (base64 encoded)');
console.log('  - output.bson, output.bson.gz (base64 encoded)');
console.log('  - output_binary.bson, output_binary.bson.gz (native binary)');
console.log('  - output.cbor, output.cbor.gz (base64 encoded)');
console.log('  - output_binary.cbor, output_binary.cbor.gz (native binary)');

// ============================================================================
// Chart Generation
// ============================================================================

generateCharts({
  jsonResult,
  bsonBase64Result,
  bsonBinaryResult,
  cborBase64Result,
  cborBinaryResult,
  imageSizeMB: IMAGE_SIZE_MB,
  bsonDependencySizeKB: getDependencySizeKB('bson'),
  cborDependencySizeKB: getDependencySizeKB('cbor-x'),
}).catch(console.error);
