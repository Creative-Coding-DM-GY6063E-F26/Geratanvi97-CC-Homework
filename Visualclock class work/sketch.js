
let testMode = true;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();
}

function draw() {

  // Get the time
  let h = hour();
  let m = minute();
  let s = second();

  // Use mouse to test different hours
  if (testMode == true) {
    h = map(mouseX, 0, width, 0, 24);
    h = constrain(h, 0, 24);
  }

  // Change background based on the hour
  if (h < 6) {
    background(30, 30, 75); // Night
  }
  else if (h < 12) {
    background(255, 175, 150); // Morning
  }
  else if (h < 18) {
    background(110, 190, 240); // Afternoon
  }
  else {
    background(100, 65, 130); // Evening
  }

  // Sun during the day
  if (h >= 6 && h < 18) {

    fill(255, 230, 130);

    let x = map(h, 6, 18, 0, width);
    let y = height / 3;

    circle(x, y, 100);
  }

  // Moon during the night
  else {

    fill(240, 240, 255);

    let nightHour = h;

    if (h < 6) {
      nightHour = h + 24;
    }

    let x = map(nightHour, 18, 30, 0, width);
    let y = height / 3;

    circle(x, y, 80);
  }

  // Small dot represents seconds
  fill(255);

  let dotX = map(s, 0, 60, 0, width);

  circle(dotX, height - 100, 12);

  // Instructions for testing
  if (testMode == true) {
    fill(255);
    textSize(16);
    textAlign(CENTER);

    text("Move your mouse to change time",
         width / 2, height - 40);
  }
}

// Press space to use real time
function keyPressed() {
  if (key == ' ') {
    testMode = !testMode;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
