// Centralised application state — single source of truth.
// Legacy global names are proxied onto AppState via Object.defineProperties below.

window.AppState = {
  // View / scene
  viewMode: null,
  previousViewMode: null,
  startScreen: AppConfig.VIEW.PALETTES,
  captureScreen: AppConfig.VIEW.WEAVE,
  resultsScreen: AppConfig.VIEW.DASHBOARD,

  // Input values
  sensors: Array(AppConfig.TOTAL_INPUTS).fill(0),
  button1: 0,
  button2: 0,
  rotary: {
    r1: 180,
    r2: 180,
    r3: 180,
  },

  // Knob state: normalized 0–1 values, updated by RotaryTracker.
  // 'sensitivity' = how much the value shifts per hardware tick (tune to hardware).
  // Starting at 0.5 means the knob begins at mid-range.
  knobs: {
    k1: { value: 0.5, sensitivity: 1 / 60 },
    k2: { value: 0.5, sensitivity: 1 / 60 },
    k3: { value: 0.5, sensitivity: 1 / 60 },
  },

  // Flags
  debugMode: false,
  offlineMode: false,
  brushMode: false,
  displayInfo: false,

  // Palettes
  palettes: [],
  currentPalette: [],
  selectedPaletteIndex: 1,
  useSensorHue: true,

  // Data capture
  capturedData: [],
  lastCapturedData: [],
  averages: [],
  accumulatedImages: [], 
  isCapturing: true,
  showWeaveStack: false,

  // Weave specific
  weave: {
    offsetX: 0,
    offsetY: 0,
    resetToBottom: true,
    imageSaved: false,
  },

  // Timing
  frameCounter: 0,
  updateInterval: 5,

  // Misc
  sampleData: [],
  vel: null,
  font: null,
};

// Proxy legacy global names onto AppState so all existing code reads/writes
// a single source of truth without needing to touch every call site.
Object.defineProperties(window, {
  sensors:              { get() { return AppState.sensors; },              set(v) { AppState.sensors = v; },              configurable: true },
  button1State:         { get() { return AppState.button1; },              set(v) { AppState.button1 = v; },              configurable: true },
  button2State:         { get() { return AppState.button2; },              set(v) { AppState.button2 = v; },              configurable: true },
  rotary1:              { get() { return AppState.rotary.r1; },            set(v) { AppState.rotary.r1 = v; },            configurable: true },
  rotary2:              { get() { return AppState.rotary.r2; },            set(v) { AppState.rotary.r2 = v; },            configurable: true },
  rotary3:              { get() { return AppState.rotary.r3; },            set(v) { AppState.rotary.r3 = v; },            configurable: true },
  debugMode:            { get() { return AppState.debugMode; },            set(v) { AppState.debugMode = v; },            configurable: true },
  offlineMode:          { get() { return AppState.offlineMode; },          set(v) { AppState.offlineMode = v; },          configurable: true },
  brushMode:            { get() { return AppState.brushMode; },            set(v) { AppState.brushMode = v; },            configurable: true },
  displayInfo:          { get() { return AppState.displayInfo; },          set(v) { AppState.displayInfo = v; },          configurable: true },
  palettes:             { get() { return AppState.palettes; },             set(v) { AppState.palettes = v; },             configurable: true },
  selectedPaletteIndex: { get() { return AppState.selectedPaletteIndex; }, set(v) { AppState.selectedPaletteIndex = v; }, configurable: true },
  currentPalette:       { get() { return AppState.currentPalette; },       set(v) { AppState.currentPalette = v; },       configurable: true },
  useSensorHue:         { get() { return AppState.useSensorHue; },         set(v) { AppState.useSensorHue = v; },         configurable: true },
  capturedData:         { get() { return AppState.capturedData; },         set(v) { AppState.capturedData = v; },         configurable: true },
  lastCapturedData:     { get() { return AppState.lastCapturedData; },     set(v) { AppState.lastCapturedData = v; },     configurable: true },
  accumulatedImages:    { get() { return AppState.accumulatedImages; },    set(v) { AppState.accumulatedImages = v; },    configurable: true },
  isCapturing:          { get() { return AppState.isCapturing; },          set(v) { AppState.isCapturing = v; },          configurable: true },
  sampleData:           { get() { return AppState.sampleData; },           set(v) { AppState.sampleData = v; },           configurable: true },
  frameCounter:         { get() { return AppState.frameCounter; },         set(v) { AppState.frameCounter = v; },         configurable: true },
  updateInterval:       { get() { return AppState.updateInterval; },       set(v) { AppState.updateInterval = v; },       configurable: true },
  viewMode:             { get() { return AppState.viewMode; },             set(v) { AppState.viewMode = v; },             configurable: true },
  previousViewMode:     { get() { return AppState.previousViewMode; },     set(v) { AppState.previousViewMode = v; },     configurable: true },
  averages:             { get() { return AppState.averages; },             set(v) { AppState.averages = v; },             configurable: true },
  myFont:               { get() { return AppState.font; },                 set(v) { AppState.font = v; },                 configurable: true },
  vel:                  { get() { return AppState.vel; },                  set(v) { AppState.vel = v; },                  configurable: true },
  // Weave-specific globals already tracked in AppState.weave
  weaveOffset:          { get() { return AppState.weave.offsetX; },        set(v) { AppState.weave.offsetX = v; },        configurable: true },
  verticalOffset:       { get() { return AppState.weave.offsetY; },        set(v) { AppState.weave.offsetY = v; },        configurable: true },
  resetToBottom:        { get() { return AppState.weave.resetToBottom; },  set(v) { AppState.weave.resetToBottom = v; },  configurable: true },
  imageSaved:           { get() { return AppState.weave.imageSaved; },     set(v) { AppState.weave.imageSaved = v; },     configurable: true },
});

