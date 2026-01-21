export interface BenchmarkResult {
  format: string;
  serializeTimeMs: number;
  deserializeTimeMs: number;
  rawSizeBytes: number;
  gzippedSizeBytes: number;
  roundtripValid: boolean;
}

export interface FidelityResult {
  nanPreserved: boolean;
  infinityPreserved: boolean;
  negInfinityPreserved: boolean;
  datePreserved: boolean;
  vec3ArraysPreserved: boolean;
  nestedObjectsPreserved: boolean;
  binaryDataRoundtrip: boolean;
  base64DataRoundtrip: boolean;
}

export interface NVConfigOptions {
  textHeight: number;
  colorbarHeight: number;
  crosshairWidth: number;
  backColor: number[];
  crosshairColor: number[];
  fontColor: number[];
  selectionBoxColor: number[];
  clipPlaneColor: number[];
  rulerColor: number[];
  colorbarMargin: number;
  trustCalMinMax: boolean;
  clipPlaneHotKey: string;
  viewModeHotKey: string;
  keyDebounceTime: number;
  doubleTouchTimeout: number;
  longTouchTimeout: number;
  isRadiologicalConvention: boolean;
  logLevel: string;
  loadingText: string;
  dragAndDropEnabled: boolean;
  isNearestInterpolation: boolean;
  isAtlasOutline: boolean;
  isRuler: boolean;
  isColorbar: boolean;
  isOrientCube: boolean;
  multiplanarPadPixels: number;
  multiplanarForceRender: boolean;
  meshThicknessOn2D: number; // Can be Infinity
  dragMode: number;
  yoke3Dto2DZoom: boolean;
  isDepthPickMesh: boolean;
  isCornerOrientationText: boolean;
  sagittalNoseLeft: boolean;
  isSliceMM: boolean;
  isHighResolutionCapable: boolean;
  limitFrames4D: number; // Can be NaN
  isAdditiveBlend: boolean;
  showLegend: boolean;
  legendBackgroundColor: number[];
  legendTextColor: number[];
  multiplanarLayout: number;
  renderOverlayBlend: number;
}

export interface ImageFromUrlOptions {
  url: string;
  urlImageData: string;
  name: string;
  colormap: string;
  colormapNegative: string;
  opacity: number;
  cal_min: number;
  cal_max: number;
  trustCalMinMax: boolean;
  percentileFrac: number;
  ignoreZeroVoxels: boolean;
  useQFormNotSForm: boolean;
  colormapLabel: string[] | null;
  imageType: number;
  frame4D: number;
  limitFrames4D: number;
  colorbarVisible: boolean;
}

export interface NVMeasurement {
  id: string;
  points: number[][]; // Array of vec3 [x, y, z]
  type: string;
  value: number;
  unit: string;
  createdAt: Date;
}

export interface NVLabel3D {
  text: string;
  position: number[]; // vec3
  color: number[]; // RGBA
  scale: number;
  anchor: string;
  visible: boolean;
}

export interface NVDocumentBase64 {
  title: string;
  createdAt: Date;
  modifiedAt: Date;
  // Scene
  scene: {
    gamma: number;
    azimuth: number;
    elevation: number;
    crosshairPos: number[]; // vec3
    clipPlanes: number[][]; // array of vec4
    pan2Dxyzmm: number[]; // vec4
    volScaleMultiplier: number;
    zoom2D: number;
    zoom3D: number;
    renderAzimuth: number;
    renderElevation: number;
  };
  // Config
  opts: NVConfigOptions;
  // Image data (base64 encoded - current NVDocument approach)
  encodedImageBlobs: string[];
  imageOptionsArray: ImageFromUrlOptions[];
  previewImageDataURL: string;
  // Measurements
  completedMeasurements: NVMeasurement[];
  completedAngles: NVMeasurement[];
  // Labels
  labels: NVLabel3D[];
}

export interface NVDocumentBinary {
  title: string;
  createdAt: Date;
  modifiedAt: Date;
  scene: NVDocumentBase64['scene'];
  opts: NVConfigOptions;
  // Binary data stored directly (BSON advantage)
  rawImageBlobs: Uint8Array[];
  imageOptionsArray: ImageFromUrlOptions[];
  previewImageData: Uint8Array;
  completedMeasurements: NVMeasurement[];
  completedAngles: NVMeasurement[];
  labels: NVLabel3D[];
}
