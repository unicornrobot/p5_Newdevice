// Flower garden scene.

(function() {
  const VIEW = AppConfig.VIEW;

  let flowerX = 0;
  const flowerColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#F67280', '#C06C84', '#6C5B7B',
  ];

  const FlowerScene = {
    id: VIEW.FLOWERS,

    enter() {
      flowerX = 0;
    },

    draw(state) {
      if (flowerX === 0) {
        background(backgroundColor);
      }

      if (state.sensors.some((sensor) => sensor > 0)) {
        for (let i = 0; i < state.sensors.length; i++) {
          if (random() < 0.2) {
            drawFlower(i);
          }
        }
        flowerX += 2;
        if (flowerX > width) {
          flowerX = 0;
        }
      }
    },
  };

  function drawFlower(sensorIndex) {
    const sensorValue = sensors[sensorIndex];
    const minStemHeight = 50;
    const maxStemHeight = height - 300;
    const stemHeight = map(sensorValue, 0, 360, minStemHeight, maxStemHeight);
    const flowerSize = 30;
    const y = height - stemHeight;
    const baseAlpha = 20;
    const maxAlpha = 60;
    const alpha = map(sensorValue, 0, 100, baseAlpha, maxAlpha);

    const maxBend = 20;
    const bendDirection = random() > 0.5 ? 1 : -1;
    const bendAmount = map(sensorValue, 0, 100, 0, maxBend) * bendDirection;
    const topX = flowerX + bendAmount;

    // Stem
    push();
    strokeWeight(0.5);
    stroke(120, 70, 60, alpha);
    noFill();
    beginShape();
    vertex(flowerX, height);
    bezierVertex(
      flowerX + bendAmount * 0.2, height - stemHeight * 0.3,
      flowerX + bendAmount * 0.8, height - stemHeight * 0.7,
      topX, y
    );
    endShape();
    beginShape();
    vertex(flowerX, height);
    bezierVertex(
      flowerX - bendAmount * 0.1, height - stemHeight * 0.4,
      flowerX - bendAmount * 0.2, height - stemHeight * 0.6,
      topX - bendAmount * 0.2, y + stemHeight * 0.1
    );
    endShape();
    pop();

    // Flower head
    const randomRotation = random(TWO_PI);
    push();
    noStroke();
    fill(color(flowerColors[sensorIndex] + hexAlpha(alpha * 2)));
    drawFlowerHead(topX, y, flowerSize, randomRotation);
    pop();
  }

  function drawFlowerHead(x, y, size, rotation) {
    push();
    translate(x, y);
    rotate(rotation);
    for (let i = 0; i < 5; i++) {
      ellipse(0, -size / 2, size / 2, size);
      rotate(TWO_PI / 5);
    }
    fill(60, 50, 70, 2);
    ellipse(0, 0, size / 2, size / 2);
    pop();
  }

  function hexAlpha(alpha) {
    return ('0' + Math.round(alpha).toString(16)).slice(-2);
  }

  // Expose flowerColors for use in other drawing functions (e.g. drawDataStar)
  window.flowerColors = flowerColors;

  SceneManager.register(FlowerScene);
})();

