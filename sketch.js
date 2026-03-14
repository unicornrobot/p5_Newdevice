//CLICK FOR FULLSCREEN TOGGLE
// serial communication between a microcontroller with 8 sensor values
//visualizations based on the reading
//different modes

//KEY PRESSES///
//  s = startscreen
//  c = capture
//  r = results
//-------------
//  d = debug
//  v = cycle through modes
//  a = save screenshot
//  b = reset weave
//  w = toggle weave stack

//


let serial; // variable for the serial object
let latestData = "waiting for data"; // variable to hold the data
let portButton;

const totalInputs = AppConfig.TOTAL_INPUTS;

//BUTTONS
let lastButton1State = 0;
let lastButton2State = 0;

// Rotary tracker: converts hardware ticks into normalized 0–1 knob values.
// Responds immediately from the first turn; always reaches full min and max.
// Tune sensitivity in AppState.knobs — higher = faster response per tick.
const RotaryTracker = {
  lastRaw: [null, null, null],
  _keys:   ['k1', 'k2', 'k3'],

  update(index, rawValue) {
    if (rawValue == null || isNaN(rawValue)) return;
    if (this.lastRaw[index] === null) {
      this.lastRaw[index] = rawValue; // first read: just sync, no movement
      return;
    }
    let delta = rawValue - this.lastRaw[index];
    // Handle encoder wrap-around (e.g. 359 → 1 = +2, not −358)
    if (delta >  180) delta -= 360;
    if (delta < -180) delta += 360;
    this.lastRaw[index] = rawValue;

    const knob = AppState.knobs[this._keys[index]];
    knob.value = constrain(knob.value + delta * knob.sensitivity, 0, 1);
  }
};

let debounceDelay = 50; // Adjust the debounce delay as needed
let lastDebounceTime1 = 0;
let lastDebounceTime2 = 0;

//weave controls
let initialBoxHeight = 0; // Set the initial value for boxHeight
let initialWeaveOffset = 0; // Set the initial value for weaveOffset


//webmidi//defaults.
//GLOBAL VALUES TO SAVE CONSTOLLER VALUES
let mappedControllerValues = [0,150,100,100,100,360,100,0,0,300,0,0,0,0,0,0,0,0]; //first item (0) not used
let savedControllerValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,0];

let midiKnobValues = []; // Array to store MIDI knob values


let midiLogRaw = false;

const maxDataValue = AppConfig.MAX_SENSOR_VALUE;
const backgroundColor = AppConfig.BACKGROUND_COLOR;

let graphData = []; // Array to store historical data for each sensor
//const maxDataPoints = 360; // Maximum number of data points to store for each sensor
let hillHeight = 30; //value of disatnce between 

let  w=500;let h=200;let noFunc = 1;

const minInterval = 1;
const maxInterval = 60;

let time = 0
let hori_count= 14
let vert_count = 7

let sunColor;
let sunAlpha = 100;

let toggleOutline = false;


///SCREEN IDs///
const startScreen   = AppConfig.VIEW.PALETTES;
const captureScreen = AppConfig.VIEW.WEAVE;
const resultsScreen = AppConfig.VIEW.DASHBOARD;

 // 0: Debug, 1: Live Graphs, 2: Geometric Animations, 3: Flower Garden, 4: Weave, 5: Dashboard, 6: Results, 7: Palettes

// Add these new variables
let summaryData = 0;
let waveHeight; // Declare waveHeight as a global variable

let isReadingData = true; // Flag to control data reading
let runOnce = false;

function preload() {
    // Load the font file (make sure the path is correct)
    myFont = loadFont('assets/Roboto-Regular.ttf'); // Replace with your font file path
    
}

//let bgColor = (0,0,32);//grey

//PALETTES

////SETUP//////

function setup() {
  createCanvas(windowWidth, windowHeight,WEBGL);
  //fullscreen();
  frameRate(AppConfig.FRAME_RATE);

  colorMode(HSB,360,100,100,100)
  background(...AppConfig.BACKGROUND_COLOR);//grey

  //generateRandomPalettes();
  generateRandomColorRamps();
  
  textFont(myFont); // Set the loaded font
  textSize(32);
  noFill()

  //strokeWeight(3)
  //noStroke();
    vel = TWO_PI / 300

    WebMidi
    .enable()
    .then(onMidiEnabled)
    .catch(err => alert(err));
  
  sunColor = color(60, 100, 100, 10);
   
  // serial constructor
   serial = new p5.WebSerial();
  // check to see if serial is available:
   if (!navigator.serial) {
    alert("WebSerial is not supported in this browser. Try Chrome or MS Edge.");
  } 
  // get a list of all connected serial devices
  //serial.getPorts();
  // serial port to use - you'll need to change this
  //serial.open('/dev/tty.SLAB_USBtoUART');//USB
  //serial.open('/dev/tty.ESP32_demo-ESP32SPP');//Bluetooth
  //
  // if serial is available, add connect/disconnect listeners:
  navigator.serial.addEventListener("connect", portConnect);
  navigator.serial.addEventListener("disconnect", portDisconnect);
  // check for any ports that are available:
  serial.getPorts();
  // if there's no port chosen, choose one:
  serial.on("noport", makePortButton);
  // open whatever port is available:
  serial.on("portavailable", openPort);
  // handle serial errors:
  serial.on("requesterror", portError);
  // handle any incoming serial data:
  serial.on("data", gotData);
  serial.on("close", makePortButton);


  // Generate initial sample data
  generateSampleData();

  waveHeight = height / 20; // Initialize waveHeight based on the canvas height

  SceneManager.setView(startScreen);
}


function draw() {
  //NEEDED WHEN IN WEBGL MODE
  translate(-width / 2, -height / 2); // Move the origin to the top-left corner

  SceneManager.draw();
}




// when data is received in the serial buffer
function gotData() {

  if (!isReadingData) return; // If not reading data, exit the function


  let currentString = serial.readLine(); // store the data in a variable
  //trim(currentString); // get rid of whitespace
  if (!currentString) return; // if there's nothing in there, ignore it
  //console.log(currentString); // print it out
  latestData = currentString; // save it to the global variable

  //DEBUG
  //if(debugMode){console.log(currentString)}
  //seperate values in the array
  let splitVal = splitTokens(currentString, ',');

  //parse strings into ints. 
  splitVal = splitVal.map(value => isNaN(value) ? 0 : int(value)); // Convert to int and replace NaN with 0

  //only push  totalInputs at one a time. 
  sensors = [];
  for (let i = 0; i < totalInputs; i++) {
    sensors.push(splitVal[i])
    
  }
//button 1 = index 8
//button 2 = index 9
button1State = splitVal[9];
button2State = splitVal[8];

//rotarys
RotaryTracker.update(0, splitVal[12]);
RotaryTracker.update(1, splitVal[11]);
RotaryTracker.update(2, splitVal[10]);

if(debugMode){
  const {k1,k2,k3} = AppState.knobs;
  console.log(`knobs: ${k1.value.toFixed(2)} | ${k2.value.toFixed(2)} | ${k3.value.toFixed(2)}`);
};

//if(debugMode){console.log("btn1,2: "+ splitVal[8] + "," + splitVal[9])};

  // Update button states
  updateButtonStates(splitVal);
}

///FULLSCREEN CODE
function mousePressed() {
  //background(0,0,32);
  if (mouseX > 0 && mouseX < windowWidth && mouseY > 0 && mouseY < windowHeight) {
    
    //fullscreen mouse toggle - disabled while developing 
    //let fs = fullscreen();
    //fullscreen(!fs);
    
    generateRandomColorRamps();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resetView();
}

//KEY PRESSES///
//  s = startscreen
//  c = capture
//  r = results
//-------------
//  d = debug
//  v = cycle through modes
//  a = save screenshot
//  b = reset weave


function keyPressed() {

   if (key === 'f' || key === 'F') { // Press 'f' for full screen
    let fs = fullscreen();
    fullscreen(!fs);
    }


   if (key === 'a' || key === 'A') { // Press 'A' to save data
    //saveDataToLocalStorage();
    saveCanvas('weave_' + Date.now(), 'png');
    }

    if (key === 'i' || key === 'I') { // Press 'i' to show info
    displayInfo = !displayInfo;
    }

  

    if (key >= '1' && key <= '8') {
      selectedPaletteIndex = int(key); // Update selected palette index // -1 is needed to map index to palette number (0=1)
      console.log(`Palette Selected: ${selectedPaletteIndex}`); // Log the selected palette
      //viewMode(key)
    } 


    if (key === 's' || key === 'S') { // Press 'A' to save data
      SceneManager.setView(startScreen);
     }
    if (key === 'c' || key === 'C') {
    setGlobalPalette();
    capturedData = []; //clear out the dataset for next time.
    SceneManager.setView(captureScreen);
    //console.log(palette)
    }
    if (key === 'r' || key === 'R') {
      SceneManager.setView(resultsScreen); }

   


    
  

  if (key === 'w' || key === 'W') { // toggle weave stack visibility / clear accumulated images
    AppState.showWeaveStack = !AppState.showWeaveStack;
    if (!AppState.showWeaveStack) {
      accumulatedImages = [];
    }
    console.log(`Weave stack: ${AppState.showWeaveStack ? 'on' : 'off'}`);
  }
  if (key === 'b' || key === 'B') { //back to data capture
    capturedData = [];//reset data

    if(viewMode===6){SceneManager.setView(4);verticalOffset = 0;};
  }
  if (key == "p") {
    //console.log("Ports!");
    serial.requestPort();
  }
  if (key === 'D' || key === 'd') {
    debugMode = !debugMode;
  }
  if (key === 'v' || key === 'V') {
    viewMode = (viewMode + 1) % 7; // Now cycles through 7 views
    SceneManager.setView(viewMode);

    if (viewMode === 4) {
      // Reset capture for weave view
      capturedData = [];
      isCapturing = true;

    }
  }
  if (key === '+' || key === '=') {
    updateInterval = constrain(updateInterval - 1, minInterval, maxInterval);
  }
  if (key === '-' || key === '_') {
    updateInterval = constrain(updateInterval + 1, minInterval, maxInterval);
  }
  if (key === 'o' || key === 'O') { // Press 'O' to toggle offline mode
    offlineMode = !offlineMode;
    if (offlineMode) {
      SceneManager.setView(5);
      console.log("Offline mode activated. Sample data will be used.");
    } else {
      SceneManager.setView(4);
      console.log("Offline mode deactivated. Live data will be used.");
    }
  }
}






// This function captures sensor data if any sensor value is greater than 0.
// It checks each sensor value and if any value is positive, 
// it adds a copy of the current sensor values to the capturedData array.
function captureData() {
  // Check if any sensor value is greater than 0
  if (sensors.some(sensor => sensor > 0)) {
    // Create a copy of the current sensor values
    const currentData = [...sensors];

    //  NOISE REDUCTION
    // Check if the current data is different from the last captured data
    if (!arraysEqual(currentData, lastCapturedData)) {
      capturedData.push(currentData); // Add to captured data
      lastCapturedData = currentData; // Update last captured data
    }
      //
  }
}
// Helper function to compare two arrays for equality
function arraysEqual(arr1, arr2) {
  if (arr1.length !== arr2.length) return false; // Check length
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) return false; // Check each element
  }
  return true; // Arrays are equal
}







function drawBeckyMode(sensorIndex, x, y, width, height, average, highlightIndex, rotation,brushMode) {

  const numSensors = totalInputs; // Number of sensors
  const boxWidth = window.width/totalInputs; // Width of each box
  const boxHeight = window.height*0.02;//50; // Height of each palette box


    //HUE PICKED BY CHOSEN GLOBAL PALETTE
    const selectedColor = palettes[selectedPaletteIndex-1][sensorIndex];// Retrieve the color object from the current palette for the current sensor index
    const h = round(hue(selectedColor)); // Get the hue
    const s = round(saturation(selectedColor)); // Get the saturation
    const l = round(lightness(selectedColor)); // Get the lightness
    
    if(debugMode){ console.log(`HSL Values - H: ${h}, S: ${s}, L: ${l}`)};
      // Debugging: Log the selectedPaletteIndex
   if(debugMode){console.log(`Selected Palette Index: ${selectedPaletteIndex}`)};

/////FILL OPTIONS/////
    //use averages from captured data as hue/sat/bri values
    //fill(average, average, average, 50);

    //use hslcolorvalues from rampensau
    //fill(colorHue, colorSat, colorBri, 50);

    //use fill from global palette choice 
    fill(h,s,l);
    noStroke();

     //palette boxes
  rect(sensorIndex * boxWidth, 0, boxWidth, boxHeight);


  // Draw a circular line graph for the specific sensor
  push();
  translate(x + width / 2, y + height / 4); // Center the graph
  rotate(rotation); // Apply rotation
  const radius = min(width, height) / 2; // Radius for the graph

  // Set color based on whether this is tbhe highest average
  //const colorHue = sensorIndex === highlightIndex ? 60 : 200; // Highlight color for the highest average
  //const colorHue = average; // Set hue based on the average value of each sensor (0-360)
  
  if(brushMode)
    {
      brush.noField();
      brush.noStroke();
      //brush.fillAnimatedMode(true); // THIS DOESNT SEEM TO PREVENT A REDRAW OF THE FILL

      //brush.fill(average,100,100,100);
      brush.fill(h,s,l,100)

      //brush.fillTexture(map(average,0,360,0,1),0) //texture strength (0-1) and border intensity (0-1)
      brush.fillTexture(1,0) //texture strength (0-1) and border intensity (0-1)
      brush.bleed(map(average,0,360,0,0.3), "out");


    }else{

    //global chosen palette values
    fill(h,s,l)

     //fill(colorHue, 100, 100, map(mappedControllerValues[9],0,360,10,90));
     //fill(colorHue,colorSat,colorBri,50);
     //fill(average,average,average,50);
     //fill(hslColorValues[7][0],hslColorValues[0][1]*100,hslColorValues[0][1]*100)
     //console.log(hslColorValues)

     //fill(colorHue, colorSat, colorBri, 50);
  };

  if(brushMode){brush.beginShape(0);}else{beginShape();};

  for (let j = 0; j < capturedData.length; j++) {
      const angle = map(j, 0, capturedData.length, 0, TWO_PI);
      //const r = radius + map(capturedData[j][sensorIndex], 0, 100, -radius / 2, radius / 2); // Adjust radius based on data
      const r = radius + map(capturedData[j][sensorIndex], 0, 100, -radius / 2, mappedControllerValues[3]); // Adjust radius based on data
      const xPos = r * cos(angle);
      const yPos = r * sin(angle);
      if (j === 0) {
       if(brushMode){brush.vertex(xPos, yPos)}else{curveVertex(xPos, yPos);}; // Use curveVertex for smooth lines
      }
      //brush.vertex(xPos, yPos); // Use curveVertex for smooth lines
      if(brushMode){brush.vertex(xPos, yPos)}else{curveVertex(xPos, yPos);}; 

      if (j === capturedData.length - 1) {
        if(brushMode){brush.vertex(xPos, yPos)}else{curveVertex(xPos, yPos);};       // Ensure the curve closes smoothly
      }
  }
  //brush.endShape(CLOSE);
  if(brushMode){brush.endShape(CLOSE);}else{endShape(CLOSE)};
  pop();
  
//KILLS THE SCRIPT DEAD - NOT IDEAL - NO MORE INTERACTION
/// NEED A BETTER SOLUTION
if(brushMode){noLoop()}; 
}







//////////////////////////////////
////FUNCTIONS FOR OTHER TEST MODES
//////////////////////////////////

//mode 0, 1, 2 now live in scene-debug.js, scene-live-graphs.js, scene-geometric.js
function polygon(x, y, radius, npoints) {
  let angle = TWO_PI / npoints;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * radius;
    let sy = y + sin(a) * radius;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

function drawDataStar() {
  background(backgroundColor)
  translate(width / 2, height / 2);
  
  const maxRadius = min(width, height) * 0.4;
  const angleStep = TWO_PI / sensors.length;

  // Draw connecting lines
  stroke(100, 50, 50, 50); // Light, semi-transparent lines
  strokeWeight(1);
  beginShape();
  for (let i = 0; i < sensors.length; i++) {
    const avgSum = summaryFlower[i];
    const r = map(avgSum, 0, 100, 0, maxRadius);
    const angle = i * angleStep - PI/2; // Start from top
    const x = r * cos(angle);
    const y = r * sin(angle);
    vertex(x, y);
  }
  endShape(CLOSE);

  // Draw points and data captures
  for (let i = 0; i < sensors.length; i++) {
    const avgSum = summaryFlower[i];
    const r = map(avgSum, 0, 100, 0, maxRadius);
    const angle = i * angleStep - PI/2; // Start from top
    const x = r * cos(angle);
    const y = r * sin(angle);

    // Draw main point
    noStroke();
    fill(flowerColors[i]);
    ellipse(x, y, 15, 15);

    // Draw data capture points
    for (let j = 0; j < capturedData.length; j++) {
      const value = capturedData[j][i];
      const deviation = value - avgSum;
      const dr = map(abs(deviation), 0, 50, 0, maxRadius * 0.2);
      const dataX = x + dr * cos(angle + PI); // Opposite direction of main point
      const dataY = y + dr * sin(angle + PI);
      
      // Color based on whether it's above or below average
      const hue = deviation > 0 ? 120 : 0; // Green if above, red if below
      fill(hue, 100, 100, 70);
      ellipse(dataX, dataY, 5, 5);
    }

    // Draw sensor label
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(12);
    const labelX = (maxRadius + 20) * cos(angle);
    const labelY = (maxRadius + 20) * sin(angle);
    text(`S${i}`, labelX, labelY);
  }

  // Draw center point
  fill(255);
  ellipse(0, 0, 10, 10);

  // Draw legend
  drawLegend();
}

function drawLegend() {
  const legendX = -width/2 + 20;
  const legendY = height/2 - 60;
  
  fill(255);
  textAlign(LEFT, CENTER);
  textSize(12);
  text("Legend:", legendX, legendY);
  text("Main point: Average", legendX, legendY + 20);
  text("Small points: Data captures", legendX, legendY + 40);
  
  fill(120, 100, 100);
  ellipse(legendX - 10, legendY + 40, 5, 5);
  text("Above average", legendX + 110, legendY + 40);
  
  fill(0, 100, 100);
  ellipse(legendX - 10, legendY + 60, 5, 5);
  text("Below average", legendX + 110, legendY + 60);
}

function drawWaveformGarden() {
  // Ensure waveHeight is defined before using it
  if (waveHeight === undefined) {
    waveHeight = height / 20; // Fallback definition if not set
  }
  //colorMode(HSB, 360, 100, 100, 100);
  background(200, 30, 95); // Light blue sky
  
  // Draw sun
  fill(60,100,100,100);
  noStroke();
  circle(width - 50, 50, 80);
  
  // Use either capturedData or sampleData based on offline mode
  const dataToUse = offlineMode ? sampleData : capturedData;

//ADJUSTING WITH MIDI CONTROLER
 let  landHeight = map(mappedControllerValues[3], 0, 100, height, 0);
 let  seaHeight = map(mappedControllerValues[4], 0, 100, height, 0);


 landHeight =200;
 seaHeight =400;

 //console.log(mappedControllerValues[3]);
  drawDataWaves(dataToUse, landHeight ,  mappedControllerValues[1] , 90); // Adjust parameters as needed
  drawDataWaves(dataToUse, seaHeight,   mappedControllerValues[2], 200);

}

function drawDataWaves(dataToUse, startY, distance, startHue) {
  for (let i = 0; i < sensors.length; i++) {
    const yBase = startY + (i + 1) * distance; // Use the distance parameter for spacing
    const avgSum = dataToUse[i];
    
    // Calculate a unique green hue for each wave
    const hillsHue = startHue + i * 10; // Vary hue based on starting color
    
    // Draw ground
    fill(hillsHue, 60, 60);
    stroke(hillsHue, 30, 30);
    strokeWeight(2);
    beginShape();
    curveVertex(0, height);
    curveVertex(0, yBase);
    
    // Draw waveform
    let prevX = 0;
    let prevY = yBase;
    for (let x = 0; x <= width; x += 10) {
      const index = floor(map(x, 0, width, 0, dataToUse.length - 1));
      const value = dataToUse[index][i]; // Use dataToUse instead of capturedData
      const noiseValue = noise(x * 0.01, i * 10) * 20; // Generates a Perlin noise value for organic variation
      const y = yBase - map(value, 0, 100, 0, distance * 0.3) - noiseValue;
      
      curveVertex(x, y);
      
      // Draw tree (but not on every iteration to reduce density)
      /*
      if (x % 60 == 0 && x > 0) {
        drawTree(prevX + (x - prevX) / 2, (prevY + y) / 2, map(value, 0, 100, treeBaseSize, treeBaseSize * 3), hillsHue);
      }
        */
      
      prevX = x;
      prevY = y;
    }
    
    curveVertex(width, yBase);
    curveVertex(width, height);
    endShape(CLOSE);
  }
}

function drawTree(x, y, size, hue) {
  push();
  translate(x, y);
  
  // Draw trunk
  stroke(30, 60, 40);
  strokeWeight(size / 5);
  line(0, 0, 0, -size);
  
  // Draw leaves
  fill(hue, 70, 70);
  noStroke();
  triangle(-size/2, -size*0.8, 0, -size*1.5, size/2, -size*0.8);
  triangle(-size*0.7, -size*0.5, 0, -size*1.2, size*0.7, -size*0.5);
  triangle(-size*0.9, -size*0.2, 0, -size*0.9, size*0.9, -size*0.2);
  
  pop();
}

function drawWaveformLegend() {
  const legendX = width - 150;
  const legendY = height - 80;
  
  fill(0, 0, 0);
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(12);
  text("Legend:", legendX, legendY);
  //text("Red line: Average", legendX, legendY + 20);
  text("Wave: Sensor readings", legendX, legendY + 40);
  text("Trees: Data points", legendX, legendY + 60);
}

// Function to generate sample data
function generateSampleData() {
  sampleData = [];
  for (let i = 0; i < 50; i++) { // Generate 200 data points
    const noisyData = Array.from({ length: totalInputs }, () => {
      // Introduce sporadic peaks and spikes in the data
      let baseValue = random(0, 100); // Base value between 0 and 100
      let noiseOffset = random(-20, 20); // Random noise offset between -20 and 20
      // Introduce sporadic peaks and spikes
      if (random(1) < 0.1) { // 10% chance of a peak or spike
        noiseOffset = random(-50, 50); // Larger noise offset for peaks and spikes
      }
      // Create portions with minimum data
      if (random(1) < 0.3) { // 30% chance of minimum data
        baseValue = 0; // Set base value to 0 for minimum data
      }
      return Math.max(0, Math.min(baseValue + noiseOffset, 100)); // Ensure the value is between 0 and 100
    });
    sampleData.push(noisyData);
  }
}

// Function to save captured data and mapped controller values to local storage
function saveDataToLocalStorage() {
  localStorage.setItem('capturedData', JSON.stringify(capturedData));
  localStorage.setItem('mappedControllerValues', JSON.stringify(mappedControllerValues));
  console.log("Data saved to local storage.");
}

function updateButtonStates(splitVal) {
  // Get the current button states from the split values
  const currentButton1State = Number(splitVal[9]);
  const currentButton2State = Number(splitVal[8]);
  //if(debugMode){console.log(currentButton1State);console.log(currentButton2State)};

  
      button1State = currentButton1State; // Update the button state
      if (button1State === 3) { //3 only gets sent once in the serial string (whereas 1 gets sent multiple times)
        if(debugMode){console.log("Button 1 pressed")}; // Action for button 1 pressed
      }


      button2State = currentButton2State; // Update the button state
      // Perform action based on button 2 state
      if (button2State === 3) {
        // Action for button 2 pressed
        if(debugMode){console.log("Button 2 pressed")};
      }

}