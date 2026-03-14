// Start screen scene: palette selection.
// Registered at VIEW.PALETTES so AppState.startScreen points here.
// Change VIEW.PALETTES assignment in AppConfig to swap the start screen.

(function() {
  const VIEW = AppConfig.VIEW;

  const totalPalettes = 8;
  const colorsPerPalette = 8;

  const StartScene = {
    id: VIEW.PALETTES,

    draw(state) {
      displayPalettes();
    },
  };

  // ── Easing helpers (used by generateRandomColorRamps) ───────────────────────

  const easeIn  = p => t => Math.pow(t, p);
  const easeOut  = p => t => 1 - easeIn(p)(1 - t);
  const easeInOut = p => t => t < 0.5 ? easeIn(p)(t * 2) / 2 : easeOut(p)(t * 2 - 1) / 2 + 0.5;
  const easings = {
    linear:          easeIn(1),
    easeInQuad:      easeIn(2),
    easeOutQuad:     easeOut(2),
    easeInOutQuad:   easeInOut(2),
    easeInCubic:     easeIn(3),
    easeOutCubic:    easeOut(3),
    easeInOutCubic:  easeInOut(3),
    easeInQuart:     easeIn(4),
    easeOutQuart:    easeOut(4),
    easeInOutQuart:  easeInOut(4),
    easeInQuint:     easeIn(5),
    easeOutQuint:    easeOut(5),
    easeInOutQuint:  easeInOut(5),
  };

  // ── Palette generation ───────────────────────────────────────────────────────

  function generateRandomColorRamps() {
    palettes = [];

    for (let i = 0; i < totalPalettes; i++) {
      const sRange = [mappedControllerValues[3], mappedControllerValues[4]];
      const lRange = [
        map(mappedControllerValues[5], 0, 360, 10, 100),
        map(mappedControllerValues[6], 0, 360, 17, 10),
      ];
      const hCenter = Math.random() * 360;
      const hCycles = Math.random() * 0.5;

      const palette = generateColorRamp({
        total: 8,
        hCenter,
        hCycles,
        sRange,
        sEasing: x => Math.pow(x, 2),
        lRange,
        lEasing: easings.easeInQuad,
      });
      palettes.push(palette);

      if (debugMode) {
        console.log(`Palette ${i + 1}: hCenter=${round(hCenter, 1)}, hCycles=${round(hCycles, 1)}, sRange=${sRange}, lRange=${lRange}`);
        console.log(`knob ${i + 1}: ${round(mappedControllerValues[i + 1], 1)}`);
      }
    }
  }

  function generateRandomPalettes() {
    for (let i = 0; i < totalPalettes; i++) {
      let palette = [];
      for (let j = 0; j < colorsPerPalette; j++) {
        let h = random(360);
        let s = random(50, 100);
        let l = random(30, 70);
        palette.push(color(h, s, l));
      }
      palettes.push(palette);
      if (debugMode) { console.log(`Palette ${i + 1}:`, palette); }
    }
    if (debugMode) { accessHSLValues(); }
  }

  function accessHSLValues() {
    const paletteIndex = 7;
    const colorIndex = 7;
    const selectedColor = palettes[paletteIndex][colorIndex];
    const h = round(hue(selectedColor));
    const s = round(saturation(selectedColor));
    const l = round(lightness(selectedColor));
    console.log(`HSL Values of Palette ${paletteIndex + 1}, Color ${colorIndex + 1}: H=${h}, S=${s}, L=${l}`);
  }

  // ── Display ──────────────────────────────────────────────────────────────────

  function displayPalettes() {
    if (debugMode) { console.log(sensors.toString()); }

    if (button1State === 1) {
      setGlobalPalette();
      capturedData = [];
      imageSaved = false;
      SceneManager.setView(captureScreen);
    }
    if (button2State === 1) {
      generateRandomColorRamps();
    }

    background(backgroundColor);
    noStroke();
    const paletteWidth = width * 0.1 / colorsPerPalette;
    const paletteHeight = height * 0.07;
    const margin = width * 0.06;
    const startY = height - (paletteHeight + margin) * 3.7;

    const totalPaletteWidth = 2 * (paletteWidth * colorsPerPalette) + margin;
    const startX = (width - totalPaletteWidth) / 2;

    // Hue bar
    const hueBarWidth = width - 2 * margin - width * 0.7;
    const hueBarHeight = paletteHeight * 0.7;
    const hueBarY = startY - hueBarHeight - margin;
    for (let h = 0; h < 360; h++) {
      fill(h, 100, 100);
      rect(width / 2 + h * (hueBarWidth / 360) - hueBarWidth / 2, hueBarY, hueBarWidth / 360, hueBarHeight);
    }

    if (sensors.every(sensor => sensor <= 40)) {
      stroke(0, 0, 70);
      strokeWeight(5);
      noFill();
      rect(width / 2 - hueBarWidth / 2, hueBarY - 2, hueBarWidth, hueBarHeight + 4);
      useSensorHue = true;
    } else {
      useSensorHue = false;
    }

    // Palette bars
    for (let i = 0; i < 8; i++) {
      noStroke();
      const col = i % 2;
      const row = floor(i / 2);
      const x = startX + col * (paletteWidth * colorsPerPalette + margin);
      const y = startY + (paletteHeight + margin * 0.5) * row;

      for (let j = 0; j < colorsPerPalette; j++) {
        fill(palettes[i][j]);
        rect(x + j * paletteWidth, y, paletteWidth, paletteHeight);
      }

      let highestReading = 0;
      let highestReadingIndex = 0;
      for (let k = 0; k < sensors.length; k++) {
        if (sensors[k] > highestReading) {
          highestReading = sensors[k];
          highestReadingIndex = k;
        }
      }
      selectedPaletteIndex = highestReadingIndex + 1;

      if (selectedPaletteIndex === i + 1 && highestReading > 40) {
        strokeWeight(5);
        stroke(0, 0, 70);
        noFill();
        rect(x, y, paletteWidth * colorsPerPalette, paletteHeight);
      } else {
        noStroke();
      }
    }

    // Button indicator circles
    if (button2State === 1) { fill(0, 0, 60); } else { noFill(); }
    stroke(0, 0, 60);
    ellipse(margin * 0.5, margin * 0.5, paletteHeight * 0.5, paletteHeight * 0.5);
    ellipse(width - margin * 0.8, margin * 0.5, paletteHeight * 0.5, paletteHeight * 0.5);

    fill(0, 0, 100);
    textAlign(CENTER, CENTER);
    textSize(paletteHeight / 4);
    text('new colours', margin * 1.2, margin * 0.2 + paletteHeight / 2);
    text('go', width - margin * 1.2, margin * 0.2 + paletteHeight / 2);
  }

  // ── Palette helpers ──────────────────────────────────────────────────────────

  function setGlobalPalette() {
    currentPalette = palettes[selectedPaletteIndex - 1];
  }

  function getColorValues(index) {
    if (index < 0 || index >= currentPalette.length) {
      console.error('Index out of bounds for currentPalette.');
      return null;
    }
    const selectedColor = currentPalette[index];
    return {
      h: hue(selectedColor),
      s: saturation(selectedColor),
      l: lightness(selectedColor),
    };
  }

  // Expose functions needed by other files
  window.generateRandomColorRamps = generateRandomColorRamps;
  window.setGlobalPalette = setGlobalPalette;
  window.getColorValues = getColorValues;

  SceneManager.register(StartScene);
})();

