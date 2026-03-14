// Geometric animations scene: migrated from drawGeometricAnimations in sketch.js.

(function() {
  const VIEW = AppConfig.VIEW;

  const GeometricScene = {
    id: VIEW.GEOMETRIC,

    draw(state) {
      // Layout
      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = min(width, height) * 0.4;

      // Rotating pentagons
      for (let i = 0; i < 5; i++) {
        const angle = frameCount * 0.02 + (i * TWO_PI) / 5;
        const x = centerX + cos(angle) * maxRadius * 0.6;
        const y = centerY + sin(angle) * maxRadius * 0.6;
        const size = map(sensors[i], 0, 360, 20, 200);
        const hueVal = sensors[i];

        push();
        translate(x, y);
        rotate(frameCount * 0.05 + (i * TWO_PI) / 5);
        noFill();
        stroke(hueVal, 100, 100, 50);
        strokeWeight(2);
        polygon(0, 0, size, 5);
        pop();
      }

      // Staggered radial lines
      for (let i = 0; i < 5; i++) {
        const angle = map(i, 0, 5, 0, TWO_PI);
        const length = map(sensors[i], 0, 100, 0, maxRadius);
        const hueVal = map(sensors[i], 0, 100, 180, 540);

        push();
        translate(centerX, centerY);
        rotate(angle + frameCount * 0.02);
        stroke(hueVal % 360, 100, 100, 50);
        strokeWeight(5);
        line(0, 0, length, 0);
        pop();
      }

      // Central circle
      const avgSensor =
        sensors.slice(0, totalInputs).reduce((a, b) => a + b, 0) / totalInputs;
      const centralSize = map(avgSensor, 0, 100, 20, 100);

      noStroke();
      noFill();
      circle(centerX, centerY, centralSize);

      // Optional debug overlay
      if (debugMode) {
        textAlign(LEFT, TOP);
        textSize(12);
        fill(1);
        rect(10, 10, 50, totalInputs * 20);
        for (let i = 0; i < totalInputs; i++) {
          fill((i * 72) % 360, 100, 100);
          text(`S${i}: ${sensors[i]}`, 10, 10 + i * 20);
        }
      }
    },
  };

  SceneManager.register(GeometricScene);
})();

