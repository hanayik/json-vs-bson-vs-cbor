import type {
  NVConfigOptions,
  ImageFromUrlOptions,
  NVMeasurement,
  NVLabel3D,
  NVDocumentBase64,
  NVDocumentBinary,
} from './types.ts';
import { generateRandomUint8Array, uint8ArrayToBase64 } from './utils.ts';

export function createTestData(imageSizeMB: number = 5): {
  base64Doc: NVDocumentBase64;
  binaryDoc: NVDocumentBinary;
  rawImageData: Uint8Array[];
} {
  // Generate realistic MRI-sized image data
  const imageSize = imageSizeMB * 1024 * 1024; // ~5MB per image
  const numImages = 2; // Two overlaid images (common scenario)

  const rawImageData: Uint8Array[] = [];
  for (let i = 0; i < numImages; i++) {
    rawImageData.push(generateRandomUint8Array(imageSize));
  }

  // Generate preview image (smaller, ~100KB)
  const previewData = generateRandomUint8Array(100 * 1024);

  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  // Scene data
  const scene = {
    gamma: 1.0,
    azimuth: 110,
    elevation: 10,
    crosshairPos: [0.5, 0.5, 0.5], // vec3
    clipPlanes: [
      [1, 0, 0, 0], // vec4
      [0, 1, 0, 0],
      [-1, 0, 0, 2],
    ],
    pan2Dxyzmm: [0, 0, 0, 1], // vec4
    volScaleMultiplier: 1.0,
    zoom2D: 1.5,
    zoom3D: 1.2,
    renderAzimuth: 120,
    renderElevation: 15,
  };

  // Config options with special values
  const opts: NVConfigOptions = {
    textHeight: 0.03,
    colorbarHeight: 0.05,
    crosshairWidth: 1,
    backColor: [0, 0, 0, 1],
    crosshairColor: [1, 0, 0, 1],
    fontColor: [1, 1, 1, 1],
    selectionBoxColor: [1, 1, 1, 0.5],
    clipPlaneColor: [1, 1, 1, 0.5],
    rulerColor: [1, 0, 0, 0.8],
    colorbarMargin: 0.05,
    trustCalMinMax: true,
    clipPlaneHotKey: 'KeyC',
    viewModeHotKey: 'KeyV',
    keyDebounceTime: 50,
    doubleTouchTimeout: 500,
    longTouchTimeout: 1000,
    isRadiologicalConvention: true,
    logLevel: 'info',
    loadingText: 'Loading...',
    dragAndDropEnabled: true,
    isNearestInterpolation: false,
    isAtlasOutline: false,
    isRuler: true,
    isColorbar: true,
    isOrientCube: true,
    multiplanarPadPixels: 0,
    multiplanarForceRender: false,
    meshThicknessOn2D: Infinity, // Special value: Infinity
    dragMode: 1,
    yoke3Dto2DZoom: false,
    isDepthPickMesh: true,
    isCornerOrientationText: true,
    sagittalNoseLeft: false,
    isSliceMM: true,
    isHighResolutionCapable: true,
    limitFrames4D: NaN, // Special value: NaN
    isAdditiveBlend: false,
    showLegend: true,
    legendBackgroundColor: [0.2, 0.2, 0.2, 0.8],
    legendTextColor: [1, 1, 1, 1],
    multiplanarLayout: 0,
    renderOverlayBlend: 1.0,
  };

  // Image options
  const imageOptionsArray: ImageFromUrlOptions[] = rawImageData.map((_, i) => ({
    url: `file://brain_scan_${i + 1}.nii.gz`,
    urlImageData: '',
    name: `Brain Scan ${i + 1}`,
    colormap: i === 0 ? 'gray' : 'hot',
    colormapNegative: '',
    opacity: i === 0 ? 1.0 : 0.5,
    cal_min: 0,
    cal_max: i === 0 ? 255 : 100,
    trustCalMinMax: false,
    percentileFrac: 0.02,
    ignoreZeroVoxels: false,
    useQFormNotSForm: false,
    colormapLabel: null,
    imageType: 0,
    frame4D: 0,
    limitFrames4D: NaN,
    colorbarVisible: true,
  }));

  // Measurements
  const completedMeasurements: NVMeasurement[] = [
    {
      id: 'meas-001',
      points: [[45.2, 128.5, 64.0], [89.7, 128.5, 64.0]],
      type: 'distance',
      value: 44.5,
      unit: 'mm',
      createdAt: yesterday,
    },
    {
      id: 'meas-002',
      points: [[100.0, 100.0, 50.0], [100.0, 150.0, 50.0], [150.0, 150.0, 50.0]],
      type: 'path',
      value: 100.0,
      unit: 'mm',
      createdAt: now,
    },
  ];

  const completedAngles: NVMeasurement[] = [
    {
      id: 'angle-001',
      points: [[50, 50, 50], [100, 100, 50], [150, 50, 50]],
      type: 'angle',
      value: 90.0,
      unit: 'degrees',
      createdAt: now,
    },
  ];

  // Labels
  const labels: NVLabel3D[] = [
    {
      text: 'Lesion A',
      position: [78.5, 120.3, 64.0],
      color: [1, 0, 0, 1],
      scale: 1.0,
      anchor: 'center',
      visible: true,
    },
    {
      text: 'Region of Interest',
      position: [128.0, 128.0, 128.0],
      color: [0, 1, 0, 1],
      scale: 1.2,
      anchor: 'bottom',
      visible: true,
    },
    {
      text: 'Tumor boundary',
      position: [90.0, 95.5, 70.2],
      color: [1, 1, 0, 1],
      scale: 0.8,
      anchor: 'top',
      visible: true,
    },
  ];

  // Base64 encoded document (current NVDocument approach)
  const base64Doc: NVDocumentBase64 = {
    title: 'Patient Brain MRI Study',
    createdAt: yesterday,
    modifiedAt: now,
    scene,
    opts,
    encodedImageBlobs: rawImageData.map(uint8ArrayToBase64),
    imageOptionsArray,
    previewImageDataURL: `data:image/png;base64,${uint8ArrayToBase64(previewData)}`,
    completedMeasurements,
    completedAngles,
    labels,
  };

  // Binary document (BSON advantage)
  const binaryDoc: NVDocumentBinary = {
    title: 'Patient Brain MRI Study',
    createdAt: yesterday,
    modifiedAt: now,
    scene,
    opts,
    rawImageBlobs: rawImageData,
    imageOptionsArray,
    previewImageData: previewData,
    completedMeasurements,
    completedAngles,
    labels,
  };

  return { base64Doc, binaryDoc, rawImageData };
}
