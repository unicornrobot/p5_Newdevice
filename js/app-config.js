// Core application configuration and constants
// Shared between scenes, state, and input modules.

window.AppConfig = {
  VIEW: {
    DEBUG: 0,
    LIVE_GRAPHS: 1,
    GEOMETRIC: 2,
    FLOWERS: 3,
    WEAVE: 4,
    DASHBOARD: 5,
    RESULTS: 6,
    PALETTES: 7,
  },

  // Number of touch / sensor inputs coming from the microcontroller
  TOTAL_INPUTS: 8,

  // Expected sensor range
  MAX_SENSOR_VALUE: 360,

  // Default frame rate for the sketch
  FRAME_RATE: 30,

  // Default background colour in HSB
  BACKGROUND_COLOR: [0, 0, 10],
};

