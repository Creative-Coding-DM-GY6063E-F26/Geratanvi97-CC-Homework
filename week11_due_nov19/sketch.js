
// The Anatomy of a Week
// Visualizing my Oura Ring data

const data = [
  {"S.no":1,"Day":"Monday","Sleep Score":60,"Activity Score":73,"Steps":5000,"Daytime Stress":"Moderate"},
  {"S.no":2,"Day":"Tuesday","Sleep Score":77,"Activity Score":70,"Steps":8215,"Daytime Stress":"Moderate"},
  {"S.no":3,"Day":"Wednesday","Sleep Score":82,"Activity Score":74,"Steps":2462,"Daytime Stress":"Stressful day"},
  {"S.no":4,"Day":"Thursday","Sleep Score":73,"Activity Score":71,"Steps":5107,"Daytime Stress":"Moderate"},
  {"S.no":5,"Day":"Friday","Sleep Score":83,"Activity Score":72,"Steps":3921,"Daytime Stress":"Recovery Mode"},
  {"S.no":6,"Day":"Saturday","Sleep Score":83,"Activity Score":74,"Steps":3985,"Daytime Stress":"Moderate"},
  {"S.no":7,"Day":"Sunday","Sleep Score":81,"Activity Score":73,"Steps":6113,"Daytime Stress":"Moderate"}
];

function setup() {
  createCanvas(900, 900);
  textFont("Helvetica");
  textAlign(CENTER, CENTER);
}

function draw() {
  background(15);

  // Title and subtitle
  noStroke();
  fill(240);
  textSize(32);
  text("The Anatomy of a Week", width / 2, 40);

  fill(150);
  textSize(13);
  text("Seven days of sleep, activity and stress", width / 2, 72);

  translate(width / 2, 430);

  let hoveredDay = null;

  // Background rings
  noFill();
  stroke(45);
  strokeWeight(1);

  for (let r = 100; r <= 300; r += 50) {
    circle(0, 0, r * 2);
  }

  // Loop through the Oura dataset
  data.forEach((day, index) => {

    let angle = map(day["S.no"] - 1, 0, data.length,
                    -HALF_PI, TWO_PI - HALF_PI);

    // Subtle movement
    let motion = sin(frameCount * 0.025 + index) * 4;

    // Central day node
    let x = cos(angle) * 100;
    let y = sin(angle) * 100;

    // Satellite positions
    let sx = cos(angle - 0.22) * (235 + motion);
    let sy = sin(angle - 0.22) * (235 + motion);

    let ax = cos(angle) * 235;
    let ay = sin(angle) * 235;

    let px = cos(angle + 0.22) * (235 + motion);
    let py = sin(angle + 0.22) * (235 + motion);

    // Map data to circle sizes
    let sleep = sqrt(map(day["Sleep Score"], 0, 100, 0, 1600));
    let activity = sqrt(map(day["Activity Score"], 0, 100, 0, 1600));
    let steps = sqrt(map(day["Steps"], 0, 10000, 0, 3600));

    // Mouse position relative to canvas center
    let mx = mouseX - width / 2;
    let my = mouseY - 430;

    let hovering = dist(mx, my, x, y) < 16;

    if (hovering) {
      hoveredDay = day;
    }

    // Connections
    stroke(110);
    strokeWeight(0.6);

    if (hovering) {
      stroke(235, 217, 164);
      strokeWeight(1.2);
    }

    line(0, 0, x, y);
    line(x, y, sx, sy);
    line(x, y, ax, ay);
    line(x, y, px, py);

    // Day node
    noStroke();
    fill(240);

    if (hovering) {
      fill(235, 217, 164);
    }

    circle(x, y, 28);

    fill(15);
    textSize(9);
    text(day.Day.substring(0, 3).toUpperCase(), x, y);

    // Sleep: solid circle
    fill(240);
    circle(sx, sy, sleep);

    // Activity: hollow circle
    noFill();
    stroke(240);
    strokeWeight(1);
    circle(ax, ay, activity);

    // Steps: grey circle
    noStroke();
    fill(160);
    circle(px, py, steps);

    // Stress: surrounding rings
    let rings = 2;

    if (day["Daytime Stress"] === "Recovery Mode") {
      rings = 1;
    } else if (day["Daytime Stress"] === "Stressful day") {
      rings = 3;
    }

    noFill();
    stroke(220);

    for (let i = 0; i < rings; i++) {
      circle(px, py, steps + 8 + i * 8);
    }

    // Day labels
    noStroke();
    fill(200);

    if (hovering) {
      fill(235, 217, 164);
    }

    textSize(12);
    text(day.Day, cos(angle) * 310, sin(angle) * 310);
  });

  // Center label
  noStroke();
  fill(240);
  textSize(25);
  text("07", 0, -5);

  textSize(10);
  text("DAYS", 0, 18);

  // Display actual data when hovering
  if (hoveredDay !== null) {

    cursor(HAND);

    fill(235, 217, 164);
    textSize(17);
    text(hoveredDay.Day, 0, 345);

    fill(220);
    textSize(13);

    text(
      "Sleep: " + hoveredDay["Sleep Score"] +
      "   |   Activity: " + hoveredDay["Activity Score"] +
      "   |   Steps: " + hoveredDay["Steps"].toLocaleString() +
      "   |   " + hoveredDay["Daytime Stress"],
      0, 370
    );

  } else {

    // Instructions when no day is selected
    cursor(ARROW);

    fill(235, 217, 164);
    textSize(13);

    text("Hover over a day to explore its actual data.", 0, 355);
  }

  // Legend
  stroke(60);
  strokeWeight(0.5);
  line(-330, 395, 330, 395);

  noStroke();
  fill(200);
  textSize(11);

  text("Solid: Sleep  |  Hollow: Activity  |  Grey: Steps",
       0, 420);

  text("Stress rings: 1 Recovery / 2 Moderate / 3 Stressful",
       0, 440);
}
