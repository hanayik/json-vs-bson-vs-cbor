import { writeFileSync } from "fs";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import type { ChartConfiguration } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import type { BenchmarkResult } from "./types.ts";

const labelOffset = -18;
const chartWidth = 800;
const chartHeight = 500;
const chartJSNodeCanvas = new ChartJSNodeCanvas({
  width: chartWidth,
  height: chartHeight,
  backgroundColour: "white",
  plugins: {
    modern: [ChartDataLabels],
  },
});

export interface ChartData {
  jsonResult: BenchmarkResult;
  bsonBase64Result: BenchmarkResult;
  bsonBinaryResult: BenchmarkResult;
  cborBase64Result: BenchmarkResult;
  cborBinaryResult: BenchmarkResult;
  imageSizeMB: number;
  bsonDependencySizeKB: number;
  cborDependencySizeKB: number;
}

export async function generateCharts(data: ChartData): Promise<void> {
  const {
    jsonResult,
    bsonBase64Result,
    bsonBinaryResult,
    cborBase64Result,
    cborBinaryResult,
    imageSizeMB,
    bsonDependencySizeKB,
    cborDependencySizeKB,
  } = data;

  console.log("");
  console.log("=== Generating Charts ===");

  // Speed comparisons (>1x means format is faster than JSON, <1x means slower)
  const bsonBase64SerializeSpeedup =
    jsonResult.serializeTimeMs / bsonBase64Result.serializeTimeMs;
  const bsonBase64DeserializeSpeedup =
    jsonResult.deserializeTimeMs / bsonBase64Result.deserializeTimeMs;
  const bsonBinarySerializeSpeedup =
    jsonResult.serializeTimeMs / bsonBinaryResult.serializeTimeMs;
  const bsonBinaryDeserializeSpeedup =
    jsonResult.deserializeTimeMs / bsonBinaryResult.deserializeTimeMs;
  const cborBase64SerializeSpeedup =
    jsonResult.serializeTimeMs / cborBase64Result.serializeTimeMs;
  const cborBase64DeserializeSpeedup =
    jsonResult.deserializeTimeMs / cborBase64Result.deserializeTimeMs;
  const cborBinarySerializeSpeedup =
    jsonResult.serializeTimeMs / cborBinaryResult.serializeTimeMs;
  const cborBinaryDeserializeSpeedup =
    jsonResult.deserializeTimeMs / cborBinaryResult.deserializeTimeMs;

  // Chart 1: Timing Comparison (milliseconds)
  const timingConfig: ChartConfiguration = {
    type: "bar",
    data: {
      labels: [
        "Serialize (base64 data)",
        "Deserialize (base64 data)",
        "Serialize (binary data)",
        "Deserialize (binary data)",
      ],
      datasets: [
        {
          label: "JSON",
          data: [
            jsonResult.serializeTimeMs,
            jsonResult.deserializeTimeMs,
            jsonResult.serializeTimeMs,
            jsonResult.deserializeTimeMs,
          ],
          backgroundColor: "rgba(255, 99, 132, 0.8)",
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 1,
        },
        {
          label: "BSON",
          data: [
            bsonBase64Result.serializeTimeMs,
            bsonBase64Result.deserializeTimeMs,
            bsonBinaryResult.serializeTimeMs,
            bsonBinaryResult.deserializeTimeMs,
          ],
          backgroundColor: "rgba(54, 162, 235, 0.8)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
        {
          label: "CBOR",
          data: [
            cborBase64Result.serializeTimeMs,
            cborBase64Result.deserializeTimeMs,
            cborBinaryResult.serializeTimeMs,
            cborBinaryResult.deserializeTimeMs,
          ],
          backgroundColor: "rgba(75, 192, 192, 0.8)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Serialization Time: JSON vs BSON vs CBOR (lower is better)",
          font: { size: 18 },
        },
        legend: { position: "top" },
        datalabels: {
          anchor: "end",
          align: "start",
          offset: labelOffset,
          formatter: (value: number) => value.toFixed(2),
          font: { size: 10, weight: "bold" },
          color: "#333",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Time (ms)" },
        },
      },
    },
  };

  const timingBuffer = await chartJSNodeCanvas.renderToBuffer(timingConfig);
  writeFileSync("chart-timing.png", timingBuffer);
  console.log("  Created: chart-timing.png");

  // Chart 2: Speedup Factor
  const speedupConfig: ChartConfiguration = {
    type: "bar",
    data: {
      labels: ["Serialize", "Deserialize"],
      datasets: [
        {
          label: "BSON (base64) vs JSON",
          data: [bsonBase64SerializeSpeedup, bsonBase64DeserializeSpeedup],
          backgroundColor: "rgba(54, 162, 235, 0.8)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
        {
          label: "BSON (binary) vs JSON",
          data: [bsonBinarySerializeSpeedup, bsonBinaryDeserializeSpeedup],
          backgroundColor: "rgba(75, 192, 192, 0.8)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
        {
          label: "CBOR (base64) vs JSON",
          data: [cborBase64SerializeSpeedup, cborBase64DeserializeSpeedup],
          backgroundColor: "rgba(153, 102, 255, 0.8)",
          borderColor: "rgba(153, 102, 255, 1)",
          borderWidth: 1,
        },
        {
          label: "CBOR (binary) vs JSON",
          data: [cborBinarySerializeSpeedup, cborBinaryDeserializeSpeedup],
          backgroundColor: "rgba(255, 159, 64, 0.8)",
          borderColor: "rgba(255, 159, 64, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Speedup Factor vs JSON (>1x = faster, <1x = slower)",
          font: { size: 18 },
        },
        legend: { position: "top" },
        datalabels: {
          anchor: "end",
          align: "start",
          offset: labelOffset,
          formatter: (value: number) => value.toFixed(2) + "x",
          font: { size: 10, weight: "bold" },
          color: "#333",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Speedup Factor (x)" },
        },
      },
    },
  };

  const speedupBuffer = await chartJSNodeCanvas.renderToBuffer(speedupConfig);
  writeFileSync("chart-speedup.png", speedupBuffer);
  console.log("  Created: chart-speedup.png");

  // Chart 3: File Sizes
  const sizesConfig: ChartConfiguration = {
    type: "bar",
    data: {
      labels: [
        "JSON (base64)",
        "BSON (base64)",
        "BSON (binary)",
        "CBOR (base64)",
        "CBOR (binary)",
      ],
      datasets: [
        {
          label: "Raw Size (MB)",
          data: [
            jsonResult.rawSizeBytes / (1024 * 1024),
            bsonBase64Result.rawSizeBytes / (1024 * 1024),
            bsonBinaryResult.rawSizeBytes / (1024 * 1024),
            cborBase64Result.rawSizeBytes / (1024 * 1024),
            cborBinaryResult.rawSizeBytes / (1024 * 1024),
          ],
          backgroundColor: "rgba(255, 99, 132, 0.8)",
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 1,
        },
        {
          label: "Gzipped Size (MB)",
          data: [
            jsonResult.gzippedSizeBytes / (1024 * 1024),
            bsonBase64Result.gzippedSizeBytes / (1024 * 1024),
            bsonBinaryResult.gzippedSizeBytes / (1024 * 1024),
            cborBase64Result.gzippedSizeBytes / (1024 * 1024),
            cborBinaryResult.gzippedSizeBytes / (1024 * 1024),
          ],
          backgroundColor: "rgba(54, 162, 235, 0.8)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: `File Size Comparison (${imageSizeMB * 2}MB test data)`,
          font: { size: 18 },
        },
        legend: { position: "top" },
        datalabels: {
          anchor: "end",
          align: "start",
          offset: labelOffset,
          formatter: (value: number) => value.toFixed(2),
          font: { size: 10, weight: "bold" },
          color: "#333",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Size (MB)" },
        },
      },
    },
  };

  const sizesBuffer = await chartJSNodeCanvas.renderToBuffer(sizesConfig);
  writeFileSync("chart-sizes.png", sizesBuffer);
  console.log("  Created: chart-sizes.png");

  // Chart 4: Dependency Sizes
  const dependencyConfig: ChartConfiguration = {
    type: "bar",
    data: {
      labels: ["BSON", "CBOR"],
      datasets: [
        {
          label: "Package Size (KB)",
          data: [bsonDependencySizeKB, cborDependencySizeKB],
          backgroundColor: [
            "rgba(54, 162, 235, 0.8)",
            "rgba(75, 192, 192, 0.8)",
          ],
          borderColor: ["rgba(54, 162, 235, 1)", "rgba(75, 192, 192, 1)"],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: "Dependency Size Comparison (node_modules)",
          font: { size: 18 },
        },
        legend: { display: false },
        datalabels: {
          anchor: "end",
          align: "start",
          offset: labelOffset,
          formatter: (value: number) => value.toFixed(2) + " KB",
          font: { size: 12, weight: "bold" },
          color: "#333",
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Size (KB)" },
        },
      },
    },
  };

  const dependencyBuffer =
    await chartJSNodeCanvas.renderToBuffer(dependencyConfig);
  writeFileSync("chart-dependency-sizes.png", dependencyBuffer);
  console.log("  Created: chart-dependency-sizes.png");

  console.log("");
  console.log("Charts generated successfully!");
}
