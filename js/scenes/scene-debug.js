// Debug view scene: migrated from drawDebugView in sketch.js.

(function() {
  const VIEW = AppConfig.VIEW;

  const DebugScene = {
    id: VIEW.DEBUG,

    draw(state) {
      const graphHeight = height * 0.6;
      const graphY = height * 0.2;

      // Background
      fill(0, 0, 40);
      noStroke();
      rect(0, graphY, width, graphHeight);

      // Horizontal grid lines + labels
      stroke(255, 30);
      for (let i = 0; i <= 10; i++) {
        const y = graphY + graphHeight * (1 - i / 10);
        line(0, y, width, y);

        fill(255);
        noStroke();
        textAlign(RIGHT, CENTER);
        text((i * maxDataValue) / 10, width * 0.05, y);
      }

      // Sensor points and connections
      for (let i = 0; i < totalInputs; i++) {
        const x = map(i, 0, totalInputs - 1, width * 0.1, width * 0.9);
        const y = map(sensors[i], 0, maxDataValue, graphY + graphHeight, graphY);

        // Vertical line for each sensor
        stroke(255, 50);
        line(x, graphY + graphHeight, x, graphY);

        // Data point
        noStroke();
        fill((i * 30) % 360, 100, 100);
        circle(x, y, 15);

        // Sensor label
        fill(255);
        textAlign(CENTER, TOP);
        text('S' + i, x, graphY + graphHeight + 10);

        // Value label
        textAlign(CENTER, BOTTOM);
        text(int(sensors[i]), x, y - 10);

        if (i > 0) {
          const prevX = map(i - 1, 0, totalInputs - 1, width * 0.1, width * 0.9);
          const prevY = map(sensors[i - 1], 0, maxDataValue, graphY + graphHeight, graphY);
          stroke(255, 100);
          line(prevX, prevY, x, y);
        }
      }

      // Title
      fill(255);
      textAlign(CENTER, TOP);
      textSize(24);
      text('Sensor Readings', width / 2, height * 0.05);
    },
  };

  SceneManager.register(DebugScene);
})();

