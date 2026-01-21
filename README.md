# Binary Serialization Format Benchmark

This repository benchmarks JSON, BSON, and CBOR serialization formats for NiiVue document data containing a mixture of data types. The test data simulates NVDocument structures with embedded base64-encoded images, and is not feature complete with NVDocument but serves as a close approximation. 


## Summary

This experiment evaluates JSON, BSON, and CBOR serialization formats for NiiVue document data containing large binary image payloads. Performance was measured across serialization speed, deserialization speed, file size, and data fidelity. Results indicate that both BSON and CBOR with native binary support outperform JSON with base64-encoded data across all metrics. BSON with native binary achieved 12.6x faster serialization and 19.7x faster deserialization compared to JSON, while CBOR with native binary achieved 6.4x faster serialization and 19.3x faster deserialization. Both binary formats reduced file size by 25% and preserved JavaScript data types (NaN, Infinity, Date) that JSON cannot represent natively. Based on these empirical findings, **CBOR with native binary support may be an ideal format** for NVDocument serialization due to its status as an IETF standard (RFC 8949), its smaller dependency footprint compared to BSON, and its existing use within the NiiVue ecosystem, despite BSON offering faster serialization performance. Migrating to CBOR will require careful consideration to preserve backwards compatibility with existing JSON-based NVDocuments. One possible approach is to implement format detection based on file extension, allowing NiiVue to transparently load both legacy JSON and new CBOR documents.

## Test Configuration

- **Image data**: 5 MB per image (2 images, 10 MB total raw binary)
- **Base64 overhead**: 33.3% (10 MB raw → 13.33 MB encoded)
- **Iterations**: 10 runs per measurement
- **Runtime**: Node.js v22.6.0+ or Bun v1.0+

## Results

### Serialization Timing

Average timing across 10 iterations:

| Format | Serialize (ms) | Deserialize (ms) |
|--------|----------------|------------------|
| JSON | 7.33 | 0.72 |
| BSON (base64) | 1.50 | 11.56 |
| BSON (binary) | 0.58 | 0.04 |
| CBOR (base64) | 1.65 | 0.84 |
| CBOR (binary) | 1.15 | 0.04 |

### File Sizes

| Format | Raw Size (MB) | Gzipped (MB) | Compression Ratio |
|--------|---------------|--------------|-------------------|
| JSON | 13.47 | 10.14 | 75.3% |
| BSON (base64) | 13.47 | 10.14 | 75.3% |
| BSON (binary) | 10.10 | 10.10 | 100.0% |
| CBOR (base64) | 13.47 | 10.14 | 75.3% |
| CBOR (binary) | 10.10 | 10.10 | 100.0% |

### Speed Comparison vs JSON

Values greater than 1x indicate faster performance than JSON:

| Format | Serialize | Deserialize |
|--------|-----------|-------------|
| BSON (base64) | 4.89x | 0.06x |
| BSON (binary) | 12.60x | 19.71x |
| CBOR (base64) | 4.45x | 0.86x |
| CBOR (binary) | 6.36x | 19.34x |

### Size Comparison

| Comparison | Ratio |
|------------|-------|
| JSON vs BSON (binary) | 1.33x |
| JSON vs CBOR (binary) | 1.33x |
| Base64 vs Binary (BSON/CBOR) | 1.33x |

JSON serialization results in larger files.

### Data Fidelity

| Feature | JSON | BSON | CBOR |
|---------|------|------|------|
| NaN preserved | No | Yes | Yes |
| Infinity preserved | No | Yes | Yes |
| Date objects preserved | No | Yes | Yes |
| Native binary support | No | Yes | Yes |
| Vec3 arrays preserved | Yes | Yes | Yes |
| Nested objects match | Yes | Yes | Yes |

## Charts

### Serialization Timing
![Serialization Timing](chart-timing.png)

### Speed Comparison vs JSON
![Speed Comparison](chart-speedup.png)

### File Sizes
![File Sizes](chart-sizes.png)

### Library Dependency Sizes
![Dependency Sizes](chart-dependency-sizes.png)

## Key Findings

1. **Binary formats with native binary type reduce file size by ~25%** compared to base64-encoded equivalents (10.10 MB vs 13.47 MB).

2. **BSON with native binary is 12.6x faster to serialize and 19.7x faster to deserialize** than JSON with base64-encoded data.

3. **CBOR with native binary is 6.4x faster to serialize and 19.3x faster to deserialize** than JSON with base64-encoded data.

4. **Gzip compression is ineffective on this particular binary data benchmark** (100% ratio for binary formats) but provides 24.7% reduction on base64-encoded data.

5. **BSON base64 deserialization is significantly slower than JSON** (0.06x).

6. **JSON cannot preserve NaN, Infinity, or Date objects natively**, requiring additional handling or transformation in NiiVue.

## Installation

### Install Dependencies

Using npm (Node.js):
```bash
npm install
```

Using Bun:
```bash
bun install
```

## Running Benchmarks

The benchmarks can be run with either Node.js or Bun:

### Using Node.js

```bash
node src/index.ts
```

Requires Node.js v22.6.0+ (for native TypeScript support via `--experimental-strip-types`, enabled by default in v23.6.0+).

### Using Bun

```bash
bun run src/index.ts
```

Or use the npm script:
```bash
bun run benchmark
```

Output files are written to the project root:
- `output.json`, `output.json.gz`
- `output.bson`, `output.bson.gz` (base64)
- `output_binary.bson`, `output_binary.bson.gz` (native binary)
- `output.cbor`, `output.cbor.gz` (base64)
- `output_binary.cbor`, `output_binary.cbor.gz` (native binary)

## Dependencies

- [bson](https://www.npmjs.com/package/bson) - MongoDB BSON serialization
- [cbor-x](https://www.npmjs.com/package/cbor-x) - High-performance CBOR encoder/decoder
