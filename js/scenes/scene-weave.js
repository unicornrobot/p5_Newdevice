// Weave scene: migrated version of the original drawWeave,
// using AppState for inputs and scene-specific state.

(function() {
  const VIEW = AppConfig.VIEW;

  // ── Knob output ranges ───────────────────────────────────────────────────────
  // AppState.knobs.k1/k2/k3 hold normalised 0–1 values (updated by RotaryTracker).
  // Sensitivity (how fast the value moves per hardware tick) lives in AppState.knobs.
  // To adjust response speed, change AppState.knobs.k*.sensitivity (default 1/60).
  const KNOB = {
    size:  { min: 1,   max: 20  },  // px thread thickness
    speed: { min: 0.1, max: 1.0 },  // fraction of height per frame
    alpha: { min: 10,  max: 100 },  // fill opacity
  };

  const WeaveScene = {
    id: VIEW.WEAVE,

    enter(state) {
      // Always start drawing from the bottom of the screen
      state.weave.offsetX = 0;
      state.weave.offsetY = 0;
      state.weave.imageSaved = false;
    },

    draw(state) {
      const sensors = state.sensors;
      const weave = state.weave;
      const MAX = AppConfig.MAX_SENSOR_VALUE;

      // Capture data for downstream visualisations (results / dashboard)
      if (typeof window.captureData === 'function') {
        captureData();
        // keep AppState.capturedData pointing at the same array
        state.capturedData = window.capturedData;
      }

      // Top bar background
      noStroke();
      fill(0, 0, 30);
      rect(0, 0, width, height * 0.1);

      // On-screen buttons
      const buttonSize = height * 0.07;
      const buttonLoc = width * 0.06;
      stroke(0, 0, 100);
      ellipse(buttonLoc * 0.5, buttonLoc * 0.5, buttonSize * 0.5, buttonSize * 0.5);
      ellipse(width - buttonLoc * 0.8, buttonLoc * 0.5, buttonSize * 0.5, buttonSize * 0.5);
      fill(0, 0, 100);
      text('data', width * 0.07, buttonLoc * 0.4);

      // Physical button behaviour
      if (state.button1 === 3 && state.debugMode) {
        console.log('btn1');
      }

      if (state.button1 === 6 && !weave.imageSaved) {
        saveCanvas('weave_' + Date.now(), 'png');
        weave.imageSaved = true;
        window.imageSaved = true;
      }

      if (state.button2 === 1) {
        weave.offsetY = 0;
        window.verticalOffset = 0;
        text('processing', width * 0.5, height * 0.5);
        SceneManager.setView(state.resultsScreen);
        return;
      }

      // Rotary-controlled parameters — knob values are normalised 0–1
      const boxHeight      = map(state.knobs.k1.value, 0, 1, KNOB.size.min,  KNOB.size.max);
      const speedIncrement = map(state.knobs.k2.value, 0, 1, KNOB.speed.min, KNOB.speed.max) * height;
      const fillAlpha      = map(state.knobs.k3.value, 0, 1, KNOB.alpha.min, KNOB.alpha.max);

      // Drawing speed – advance horizontal offset
      weave.offsetX += speedIncrement;
      window.weaveOffset = weave.offsetX;

      const startY = height;
      let currentX = 0;

      for (let i = 0; i < sensors.length; i++) {
        const sensorValue = sensors[i];
        const boxWidth = map(sensorValue, 0, MAX, 0, width / 2);

        noStroke();

        if (state.useSensorHue) {
          if (sensorValue > 10) {
            fill(sensorValue, 90, 80, fillAlpha);
          } else {
            fill(...AppConfig.BACKGROUND_COLOR);
          }
        } else {
          const selectedColor = state.currentPalette[i];
          const h = hue(selectedColor);
          const s = saturation(selectedColor);
          const l = lightness(selectedColor);
          fill(h, s, l * 1.5, fillAlpha);
        }

        // Main mirrored weave boxes
        rect(currentX, startY - weave.offsetY, boxWidth, boxHeight);
        rect(width - currentX - boxWidth, startY - weave.offsetY, boxWidth, boxHeight);

        currentX += boxWidth;

        // Palette indicator boxes
        const paletteBoxWidth = (width / sensors.length) * 0.2;
        const paletteBoxHeight = height * 0.01;
        const offset = 1.4;
        const column = i % 2;
        const row = floor(i / 2);
        rect(
          width / 2 - paletteBoxWidth / 2 - (paletteBoxWidth * offset) / 2 + column * (paletteBoxWidth * offset),
          row * (paletteBoxHeight * offset) + height * 0.02,
          paletteBoxWidth,
          paletteBoxHeight
        );
      }

      // "data" label at top-left
      const palleteBoxHeight = height * 0.02;
      noStroke();
      textAlign(CENTER, TOP);
      textSize(width * 0.009);
      text('data', width * 0.04 + palleteBoxHeight * 2.5, palleteBoxHeight * 1.5);

      // Knob UI — pass computed values so display matches actual behaviour
      drawWeaveKnobs(state, { size: boxHeight, speed: speedIncrement / height, alpha: fillAlpha });

      // Vertical stepping & accumulation logic
      if (weave.offsetX > height) {
        weave.offsetX = 0;
        window.weaveOffset = 0;

        if (sensors.some(v => v > 50)) {
          weave.offsetY += boxHeight;
          window.verticalOffset = weave.offsetY;
        }

        if (weave.offsetY > height * 0.9) {
          const img = get(0, 0, width, height);
          state.accumulatedImages.push(img);

          if (!weave.resetToBottom) {
            weave.offsetY = 0;
            window.verticalOffset = 0;
            SceneManager.setView(state.resultsScreen);
            return;
          }

          weave.offsetY = weave.resetToBottom ? 0 : height - boxHeight;
          window.verticalOffset = weave.offsetY;
        }
      }

      if (state.debugMode) {
        //console.log(state.sensors.toString());
      }
    },
  };

  function drawWeaveKnobs(state, computed) {
    const knobSize = 50;
    const knobY = 30;
    const knobSpacing = 100;
    const knobXStart = width / 4 - knobSpacing;
    const knobValues = [state.knobs.k1.value, state.knobs.k2.value, state.knobs.k3.value];
    const labels = ['size', 'speed', 'alpha'];
    const displayValues = [
      round(computed.size),
      round(computed.speed * 100),   // show as 0–100%
      round(computed.alpha),
    ];

    for (let i = 0; i < 3; i++) {
      const knobX = knobXStart + i * knobSpacing;

      // Dial sweeps 120°→400° (240° arc) mapped from 0→1
      const dialAngle = map(knobValues[i], 0, 1, radians(120), radians(400));
      const dialX = knobX + cos(dialAngle) * (knobSize / 2);
      const dialY = knobY + sin(dialAngle) * (knobSize / 2);

      noStroke();
      fill(200);
      ellipse(knobX, knobY, knobSize, knobSize);

      stroke(0);
      strokeWeight(2);
      const radius = dist(knobX, knobY, dialX, dialY);
      const halfRadiusX = knobX + (dialX - knobX) * 0.5;
      const halfRadiusY = knobY + (dialY - knobY) * 0.5;
      line(halfRadiusX, halfRadiusY, knobX + cos(dialAngle) * radius, knobY + sin(dialAngle) * radius);

      // Show the actual computed output value
      noStroke();
      fill(0);
      textAlign(CENTER, CENTER);
      textSize(width * 0.009);
      text(displayValues[i], knobX, knobY);

      // Label
      textAlign(CENTER, TOP);
      text(labels[i], knobX, knobY + knobSize * 0.6);
    }
  }

  SceneManager.register(WeaveScene);
})();

