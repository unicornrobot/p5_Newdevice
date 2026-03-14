// Dashboard (data viz) scene.

(function() {
  const VIEW = AppConfig.VIEW;
  let drawn = false;

  const DashboardScene = {
    id: VIEW.DASHBOARD,

    enter(state) {
      drawn = false;
      state.isCapturing = false;
      computeAverages(state);
    },

    draw(state) {
      // Navigation check runs every frame even after the one-time render
      if (state.button1 === 3) {
        SceneManager.setView(state.startScreen);
        return;
      }
      if (!drawn) {
        drawDashboard();
        drawn = true;
      }
    },
  };

  function computeAverages(state) {
    if (state.capturedData.length === 0) return;
    state.averages = state.sensors.map((_, i) => {
      const col = state.capturedData.map(row => row[i]);
      return col.reduce((sum, v) => sum + v, 0) / col.length;
    });
  }

  window.drawDashboard = function drawDashboard() {
    if (debugMode) {
      console.log(capturedData);
      console.log(averages);
      console.log('highest average ' + Math.max(...averages));
      console.log('highest index ' + averages.indexOf(Math.max(...averages)));
    }

    //DRAW DASHBOARD COMPONENTS
    drawCircularLineGraph(width * 0.5, height * 0.45, 0.1);
    
    drawConcentricArcs(width * 0.5, height * 0.45, 0.7);

    drawSensorLineRipples(width * 0.5, height * 0.45, 0.2);//radiant 

    drawSensorBoxesAndBars();
    
    drawLineGraph();
    //END DASHBOARD COMPONENTS

    //WEAVE STACK
    // Accumulated montage of all data collected this session — images scaled and stacked.
    if (AppState.showWeaveStack && accumulatedImages.length > 0) {
      const scaledImageHeight = height / accumulatedImages.length;
      const scaledImageWidth = (scaledImageHeight / height) * width;
      const cropHeight = height * 0.150;
      for (let i = 0; i < accumulatedImages.length; i++) {
        const img = accumulatedImages[i];
        const yPosition = height - (i + 1) * scaledImageHeight;
        image(img, width / 2 - scaledImageWidth / 2, yPosition, scaledImageWidth, scaledImageHeight, 0, cropHeight);
      }
    }
    //END WEAVE STACK
  };

  //COMBINED LINE GRAPHS
  function drawLineGraph() {
    const maxGraphHeight = height * 0.10;
    const graphHeight = min(height * 0.8, maxGraphHeight);
    const graphWidth = width;
    const leftMargin = width * 0.01;
    const rightMargin = width * 0.01;
    const bottomMargin = height * 0.02;
    const graphY = height - bottomMargin - graphHeight;

    stroke(0, 0, 80, 50);
    strokeWeight(1);
    noFill();

    for (let i = 0; i < totalInputs; i++) {
      const selectedColor = getColorValues(i);
      beginShape();
      for (let j = 0; j < capturedData.length; j++) {
        if (useSensorHue) {
          stroke(averages[i], 100, 100, 70);
        } else {
          stroke(selectedColor.h, selectedColor.s, selectedColor.l * 1.5);
        }
        strokeWeight(map(capturedData[j][i], 0, 360, 1, 4));
        const x = map(j, 0, capturedData.length - 1, leftMargin, graphWidth - rightMargin);
        const y = map(capturedData[j][i], -10, 350, graphY + graphHeight, graphY);
        curveVertex(x, y);
      }
      endShape();
    }
  }

  function drawCircularLineGraph(x, y, max) {
    background(backgroundColor);

    const totalSensors = totalInputs;
    const centerX = x;
    const centerY = y;
    const maxRadius = min(width, height) * max;
    const ringSpacing = maxRadius / totalSensors;

    blendMode(BLEND);

    for (let i = 0; i < totalSensors; i++) {
      const sensorData = capturedData.map(data => data[i]);
      const sensorDataString = sensorData.join(', ');
      const averageValue = round(sensorData.reduce((sum, value) => sum + value, 0) / sensorData.length);

      const selectedColor = getColorValues(i);

      strokeWeight(0.5);

      if (useSensorHue) {
        stroke(averages[i], 100, 100, 70);
        fill(averages[i], 100, 100, 10);
      } else {
        stroke(selectedColor.h, selectedColor.s, selectedColor.l * 2);
        fill(selectedColor.h, selectedColor.s, selectedColor.l * 2, 10);
      }

      beginShape();
      for (let j = 0; j < capturedData.length; j++) {
        const angle = map(j, 0, capturedData.length, 0, TWO_PI);
        const radius = ringSpacing * (i + 1) + map(sensorData[j], 0, maxDataValue, 0, ringSpacing * mappedControllerValues[1] * 0.1);
        const x = centerX + cos(angle) * radius;
        const y = centerY + sin(angle) * radius;
        curveVertex(x, y);
      }
      endShape(CLOSE);

      if (debugMode) {
        if (!runOnce) {
          console.log(`Sensor ${i} Data: [${sensorDataString}]`);
          console.log(`Sensor ${i} Length: ${sensorData.length}`);
          console.log(`Sensor ${i} Average: ${averageValue}`);
        }
      }
    }
    runOnce = true;
  }

  function drawSensorLineRipples(x, y, max) {
    const centerX = x;
    const centerY = y;
    const maxLength = min(width, height) * max;
    const ringAlpha = 20;

    for (let i = 0; i < averages.length; i++) {
      const angle = map(i, 0, averages.length, 0, TWO_PI);
      const length = map(averages[i], 0, 100, 0, maxLength);
      const xEnd = centerX + cos(angle) * length;
      const yEnd = centerY + sin(angle) * length;

      const selectedColor = getColorValues(i);

      strokeWeight(0.5);
      if (useSensorHue) {
        stroke(averages[i], 100, 100, ringAlpha);
      } else {
        stroke(selectedColor.h, selectedColor.s, selectedColor.l * 1.5, ringAlpha);
      }
      line(centerX, centerY, xEnd, yEnd);

      for (let j = 0; j < capturedData.length; j++) {
        const dataValue = capturedData[j][i];
        const circleSize = map(dataValue, 0, 360, 5, 100);
        const t = j / capturedData.length;
        const xCircle = lerp(centerX, xEnd, t);
        const yCircle = lerp(centerY, yEnd, t);

        noFill();
        strokeWeight(1);
        if (useSensorHue) {
          stroke(averages[i], 100, 100, ringAlpha);
        } else {
          stroke(selectedColor.h, selectedColor.s, selectedColor.l * 2, ringAlpha);
        }
        ellipse(xCircle, yCircle, circleSize);
      }
    }
  }

  function drawConcentricArcs(x, y, max) {
    const centerX = x;
    const centerY = y;
    const maxRadius = min(width, height) * max;
    const arcSpacing = 20;

    for (let i = 0; i < capturedData.length; i++) {
      for (let j = 0; j < capturedData[i].length; j++) {
        const selectedColor = getColorValues(j);
        const sensorValue = capturedData[i][j];
        const radius = maxRadius - (j * arcSpacing);
        const arcSize = radians(map(sensorValue, 0, 360, 0, 30));//30
        const ringAlpha = 20;

        noFill();
        if (useSensorHue) {
          stroke(averages[j], 100, 100, ringAlpha);
        } else {
          stroke(selectedColor.h, selectedColor.s, selectedColor.l * 1.5, ringAlpha);
        }
        strokeWeight(2);
        arc(centerX, centerY, radius, radius, sensorValue, sensorValue + arcSize, OPEN);
      }
    }
  }

  // layout 2 - matches the locations of the weave sensors (2 columns, 4 rows)
  function drawSensorBoxesAndBars() {
    const padding = height * 0.12;
    const boxWidth = (width - (2 + 2) * padding) / 5;
    const boxHeight = height * 0.03;
    const offset = padding * 0.5;
    const startY = height * 0.3;
    textSize(width * 0.009);

    const highestAverage = Math.max(...averages);
    const highestSensorIndex = averages.indexOf(highestAverage);

    for (let i = 0; i < totalInputs; i++) {
      const col = i % 2;
      const row = floor(i / 2);
      let x, y;
      if (col === 0) {
        x = padding + col * (boxWidth + padding);
      } else {
        x = width - padding - boxWidth;
      }
      y = startY + (row * (boxHeight + padding));

      const selectedColor = currentPalette[i];
      const h = hue(selectedColor);
      const s = saturation(selectedColor);
      const l = lightness(selectedColor);

      // BOX
      if (useSensorHue) {
        fill(averages[i], 100, 100, 70);
      } else {
        fill(h, s, l * 1.5);
      }
      noStroke();
      rect(x, y - offset, boxWidth, boxHeight);

      // LINE GRAPH inside box
      const graphWidth = boxWidth - (padding * 0.02);
      const graphHeight = boxHeight - (boxHeight * 0.01);
      const graphX = x + (padding * 0.02);
      const graphY = y - offset;

      noFill();
      stroke(0, 0, 80);
      strokeWeight(1);
      beginShape();
      for (let j = 0; j < capturedData.length; j++) {
        const sensorValue = capturedData[j][i];
        const xPos = map(j, 0, capturedData.length - 1, graphX, graphX + graphWidth);
        const yPos = map(sensorValue, 0, 360, graphY + graphHeight - (boxHeight * 0.1), graphY + (boxHeight * 0.1));
        vertex(xPos, yPos);
      }
      endShape();

      // PIE CHART
      const pieChartRadius = boxWidth * 0.25;
      let pieX, pieY;
      if (col === 1) {
        pieX = x - pieChartRadius;
      } else {
        pieX = x + boxWidth + pieChartRadius;
      }
      pieY = y - offset + boxHeight / 2;

      noStroke();
      if (useSensorHue) {
        fill(averages[i], 100, 100, 70);
      } else {
        fill(h, s, l * 2);
      }
      arc(pieX, pieY, pieChartRadius, pieChartRadius, -HALF_PI, TWO_PI * (averages[i] / 360) - HALF_PI, PIE);

      noFill();
      if (i === highestSensorIndex) { stroke(0, 0, 70); strokeWeight(4); }
      else { stroke(0, 0, 50); strokeWeight(1); }
      ellipse(pieX, pieY, pieChartRadius, pieChartRadius);

      // PIE label
      fill(0, 70, 0, 60);
      noStroke();
      rectMode(CENTER);
      ellipse(pieX, pieY, pieChartRadius * 0.4, pieChartRadius * 0.4);
      fill(0, 0, 100);
      textAlign(CENTER, CENTER);
      if (i === highestSensorIndex) { textSize(width * 0.012); text(round(averages[i]), pieX, pieY); }
      else { textSize(width * 0.009); text(round(averages[i]), pieX, pieY); }
      rectMode(CORNER);

      // BARS
      const barGraphHeight = height * 0.1;
      const barX = x;
      const barY = y - offset - barGraphHeight - (barGraphHeight * 0.02);
      const numBars = capturedData.length;
      const barWidth = boxWidth / numBars;

      for (let j = 0; j < numBars; j++) {
        const sensorValue = capturedData[j][i];
        const barHeight = barGraphHeight * (sensorValue / 360);
        if (useSensorHue) {
          fill(averages[i], map(sensorValue, 0, 360, 20, 80), map(sensorValue, 0, 360, 20, 80));
        } else {
          fill(h, map(sensorValue, 0, 360, 20, 80), map(sensorValue, 0, 360, 20, 70));
        }
        noStroke();
        rect(barX + j * barWidth, barY + barGraphHeight - barHeight, barWidth, barHeight);
      }
    }
  }

  SceneManager.register(DashboardScene);
})();

