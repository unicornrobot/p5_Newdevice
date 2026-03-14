// Live graphs scene: migrated from drawLiveGraphs in sketch.js.

(function() {
  const VIEW = AppConfig.VIEW;

  const LiveGraphsScene = {
    id: VIEW.LIVE_GRAPHS,

    draw(state) {
      const graphHeight = height / 8;
      const graphWidth = width * 0.9;
      const leftMargin = width * 0.05;

      frameCounter++;

      for (let i = 0; i < totalInputs; i++) {
        const yPos = i * graphHeight;

        // Background for each strip
        fill(0, 0, 40);
        noStroke();
        rect(leftMargin, yPos, graphWidth, graphHeight);

        // Title
        fill(255);
        textAlign(LEFT, TOP);
        textSize(12);
        text(`Sensor ${i}`, leftMargin, yPos + 5);

        // Current value (from capturedControllerValues or live sensors)
        textAlign(RIGHT, TOP);
        const currentValue =
          capturedControllerValues.length > i ? capturedControllerValues[i] : sensors[i];
        text(currentValue, width - leftMargin, yPos + 5);

        // Add new data point on interval
        if (frameCounter >= updateInterval) {
          if (!graphData[i]) {
            graphData[i] = [];
          }
          graphData[i].push(sensors[i]);
          if (graphData[i].length > maxDataValue) {
            graphData[i].shift();
          }
        }

        // Line graph
        stroke((i * 30) % 360, 100, 100);
        noFill();
        beginShape();

        if (graphData[i] && graphData[i].length) {
          for (let j = 0; j < graphData[i].length; j++) {
            const x = map(j, 0, maxDataValue - 1, leftMargin, leftMargin + graphWidth);
            const y = map(graphData[i][j], 0, 100, yPos + graphHeight - 10, yPos + 10);
            vertex(x, y);
          }
        }

        endShape();
      }

      // Reset frame counter once per “update” cycle so the interval works as intended
      if (frameCounter >= updateInterval) {
        frameCounter = 0;
      }
    },
  };

  SceneManager.register(LiveGraphsScene);
})();

