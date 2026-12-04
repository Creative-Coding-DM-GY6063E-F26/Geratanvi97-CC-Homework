let modelURL = "https://teachablemachine.withgoogle.com/models/eYf9jL4Yl/";

let model, webcam;
let cameraReady = false;
let predicting = false;

let label = "no gesture";
let confidence = 0;
let ghostOpacity = 255;
let message = "Come say hello!";

let fireflies = [];

function setup() {
  let canvas = createCanvas(700, 500);
  canvas.parent("canvas-container");

  textAlign(CENTER, CENTER);
  textFont("Georgia");

  for (let i = 0; i < 18; i++) {
    fireflies.push({
      x: random(width),
      y: random(80, 360),
      phase: random(TWO_PI)
    });
  }
}

async function startCamera() {
  if (cameraReady) return;

  let status = document.getElementById("status");
  let button = document.getElementById("cameraButton");

  button.disabled = true;
  status.textContent = "Loading model...";

  try {
    model = await tmImage.load(
      modelURL + "model.json",
      modelURL + "metadata.json"
    );

    status.textContent = "Starting camera...";

    webcam = new tmImage.Webcam(224, 224, true);
    await webcam.setup();
    await webcam.play();

    cameraReady = true;
    status.textContent = "Camera ready! Show Boo a gesture.";
    button.textContent = "Camera Active";
  } catch (error) {
    console.error(error);
    status.textContent = "Error: " + error.message;
    button.disabled = false;
  }
}

async function predict() {
  if (!cameraReady || predicting) return;

  predicting = true;

  try {
    let results = await model.predict(webcam.canvas);
    let best = results[0];

    for (let result of results) {
      if (result.probability > best.probability) {
        best = result;
      }
    }

    confidence = best.probability;

    if (confidence > 0.8) {
      label = best.className.trim().toLowerCase();
    } else {
      label = "no gesture";
    }
  } catch (error) {
    console.error(error);
    document.getElementById("status").textContent =
      "Prediction error: " + error.message;
  } finally {
    predicting = false;
  }
}

function draw() {
  let t = frameCount * 0.03;

  drawBackground(t);

  let ghostX = width / 2;
  let ghostY = 250 + sin(t * 2) * 8;
  let ghostAngle = 0;
  let isMagic = false;
  let isHello = false;
  let isScared = false;
  let isDancing = false;

  message = "Come say hello!";

  if (label === "open palm") {
    message = "Oh! Hello!";
    isHello = true;
  } else if (label === "peace sign") {
    message = "Yay, let’s dance!";
    isDancing = true;
    ghostX += sin(t * 6) * 30;
    ghostY -= abs(sin(t * 6)) * 18;
    ghostAngle = sin(t * 6) * 0.12;
  } else if (label === "closed fist") {
    message = "Eep! Too spooky!";
    isScared = true;
  } else if (label === "thumbs up") {
    message = "Magic time!";
    isMagic = true;
  } else {
    message = "I’m just floating...";
  }

  let targetOpacity = isScared ? 70 : 255;
  ghostOpacity = lerp(ghostOpacity, targetOpacity, 0.08);

  if (isMagic) {
    drawMagic(ghostX, ghostY, t);
  }

  drawGhostShadow(ghostX, 360);

  push();
  translate(ghostX, ghostY);
  rotate(ghostAngle);
  drawGhost(t, isHello, isScared, isMagic, isDancing);
  pop();

  drawUI();

  if (cameraReady) {
    webcam.update();
    drawingContext.drawImage(webcam.canvas, 18, 18, 110, 110);

    if (frameCount % 10 === 0) {
      predict();
    }
  }

  drawMessageBox();
}

function drawBackground(t) {
  background(72, 54, 41);

  // sky
  noStroke();
  fill(98, 75, 56);
  rect(0, 0, width, height);

  // far trees
  fill(92, 70, 52);
  for (let i = 0; i < 9; i++) {
    rect(i * 85 + 10, 40, 24, 280, 10);
  }

  // leaves canopy
  for (let i = 0; i < 90; i++) {
    let x = (i * 79) % width;
    let y = (i * 43) % 110;
    fill(
      160 + (i % 40),
      90 + (i % 35),
      45
    );
    ellipse(x, y, 26, 14);
  }

  // lantern strings
  stroke(70, 45, 30);
  strokeWeight(2);
  line(130, 40, 130, 120);
  line(570, 40, 570, 120);

  drawLantern(130, 145);
  drawLantern(570, 145);

  // ground
  noStroke();
  fill(119, 86, 56);
  ellipse(width / 2, 505, 900, 220);

  // path
  fill(171, 140, 102);
  ellipse(width / 2, 430, 300, 90);

  // mushrooms
  drawMushroom(160, 385, 1);
  drawMushroom(530, 395, 0.9);
  drawMushroom(585, 410, 0.7);

  // grass
  drawGrass();

  // fireflies
  for (let f of fireflies) {
    let fx = f.x + sin(t + f.phase) * 14;
    let fy = f.y + cos(t * 1.5 + f.phase) * 8;
    let alpha = 120 + sin(t * 3 + f.phase) * 80;

    noStroke();
    fill(255, 221, 130, alpha);
    circle(fx, fy, 6);
  }
}

function drawLantern(x, y) {
  noStroke();

  for (let r = 70; r > 0; r -= 10) {
    fill(255, 199, 103, 8);
    circle(x, y + 8, r);
  }

  fill(255, 199, 103);
  rect(x - 12, y - 10, 24, 32, 6);

  stroke(90, 55, 35);
  strokeWeight(3);
  noFill();
  rect(x - 12, y - 10, 24, 32, 6);
  line(x, y - 10, x, y + 22);
  noStroke();
}

function drawMushroom(x, y, s) {
  push();
  translate(x, y);
  scale(s);

  fill(244, 232, 213);
  rect(-6, 0, 12, 26, 6);

  fill(171, 91, 68);
  arc(0, 2, 38, 26, PI, TWO_PI);

  fill(250, 240, 225);
  circle(-8, -3, 4);
  circle(0, -7, 5);
  circle(8, -2, 4);

  pop();
}

function drawGrass() {
  stroke(88, 110, 65);
  strokeWeight(3);

  for (let i = 0; i < 25; i++) {
    let x = 40 + i * 26;
    let y = 420 + (i % 3) * 6;

    line(x, y, x - 4, y - 12);
    line(x, y, x + 3, y - 16);
    line(x, y, x + 7, y - 10);
  }

  noStroke();
}

function drawMagic(x, y, t) {
  for (let i = 0; i < 10; i++) {
    let angle = i * TWO_PI / 10 + t;
    let px = x + cos(angle) * 90;
    let py = y + sin(angle) * 70;

    fill(255, 215, 120, 60);
    circle(px, py, 20);

    fill(255, 244, 196);
    textSize(16);
    text("✦", px, py);
  }
}

function drawGhostShadow(x, y) {
  noStroke();
  fill(80, 60, 45, 80);
  ellipse(x, y, 90, 18);
}

function drawGhost(t, isHello, isScared, isMagic, isDancing) {
  noStroke();

  // glow
  if (isMagic) {
    for (let r = 150; r > 0; r -= 15) {
      fill(255, 236, 180, 8);
      circle(0, 0, r);
    }
  }

  // arms
  stroke(255, 250, 244, ghostOpacity);
  strokeWeight(14);
  strokeCap(ROUND);

  if (isHello) {
    line(-42, 10, -72, -15 + sin(t * 10) * 10);
  } else {
    line(-42, 10, -58, 28);
  }

  line(42, 10, 58, 26);

  noStroke();

  // body
  fill(
    isMagic ? color(255, 244, 210, ghostOpacity)
            : color(255, 251, 246, ghostOpacity)
  );

  beginShape();
  vertex(-46, 18);
  bezierVertex(-52, -55, -25, -92, 0, -92);
  bezierVertex(25, -92, 52, -55, 46, 18);
  bezierVertex(40, 58, 20, 42, 12, 58);
  bezierVertex(5, 70, -5, 50, -12, 60);
  bezierVertex(-20, 72, -34, 44, -46, 18);
  endShape(CLOSE);

  // eyes
  fill(82, 70, 60, ghostOpacity);

  if (isDancing) {
    ellipse(-16, -28, 10, 4);
    ellipse(16, -28, 10, 4);
  } else {
    ellipse(-16, -28, 8, 12);
    ellipse(16, -28, 8, 12);
  }

  // cheeks
  fill(239, 185, 176, ghostOpacity * 0.8);
  ellipse(-28, -12, 12, 7);
  ellipse(28, -12, 12, 7);

  // mouth
  if (isScared) {
    fill(82, 70, 60, ghostOpacity);
    ellipse(0, -10, 8, 12);
  } else {
    noFill();
    stroke(82, 70, 60, ghostOpacity);
    strokeWeight(2.5);
    arc(0, -12, 14, 12, 0, PI);
    noStroke();
  }
}

function drawUI() {
  if (!cameraReady) {
    fill(70, 55, 45, 170);
    rect(18, 18, 110, 110, 12);

    fill(245, 232, 210);
    textSize(12);
    text("camera off", 73, 73);
  }
}

function drawMessageBox() {
  fill(66, 48, 37, 220);
  noStroke();
  rect(150, 420, 400, 55, 14);

  fill(248, 234, 212);
  textSize(22);
  text(message, width / 2, 438);

  textSize(12);
  text(
    label + " | " + round(confidence * 100) + "%",
    width / 2,
    460
  );
}