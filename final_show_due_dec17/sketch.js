// AFFIRMATION SPLIT BLOCK: seven wooden slabs that twist after my hand. Three gestures line them up,
// pull one out or spread them into steps. p5.js draws it, ml5.js finds my hand in the webcam.

// ---------- 1. SETTINGS ----------
const N = 7, W = 330, H = 47; // 7 slabs, each 330 wide and 47 high (7 x 47 = 329: a cube)
const GREEN = '#0C5B45', SHADOW = '#08402F', WOOD = '#E2BC8B', BLACK = '#14201B';
// The four painted sides: [paint colour, letter colour]
const SIDES = [['#F5C33B', '#14201B'], ['#F4A9B8', '#7A1226'], ['#F5F3EE', '#0C5B45'], ['#2743B8', '#F5F3EE']];

// The affirmations. \n starts a new line.
const POSTERS = ['YOU CAN\nCHANGE\nYOUR MIND', 'SLOW\nSTILL\nCOUNTS', 'BEGIN\nBADLY\nKEEP\nGOING',
  'ASK FOR\nWHAT YOU\nNEED', 'GOOD\nENOUGH\nIS GOOD', 'NOBODY\nELSE HAS\nYOUR EYE'];
const DRAWERS = ['REST IS\nPART OF\nTHE WORK', 'YOU WERE\nNEVER\nBEHIND', 'LET IT BE\nEASY TODAY',
  'THIS CAN\nWAIT UNTIL\nMORNING'];
const STEPS = [['YOU', 'ARE', 'ALLOWED', 'TO', 'TAKE', 'UP', 'ROOM'], ['YOU', 'DO', 'NOT', 'HAVE', 'TO', 'EARN', 'REST'],
  ['WHAT', 'YOU', 'MADE', 'TODAY', 'IS', 'ENOUGH', 'ALREADY']]; // seven words, one per slab

// A "pose" is a list of numbers that describes the block. slide: how far one slab sticks out,
// steps: 0 = cube and 1 = staircase, ink: how visible the step words are.
const CLOSED = { slide: 0, steps: 0, ink: 0, turn: -24, tilt: 17, zoom: 1.24, lookY: 0, lookZ: 160 };
const POSES = { // each gesture only lists what is different from CLOSED
  thumb: {},
  point: { slide: 222, ink: 1, turn: -20, tilt: 36, zoom: 0.98, lookY: 66, lookZ: 150 },
  palm: { steps: 1, ink: 1, turn: -17, tilt: 44, zoom: 0.74, lookY: 10, lookZ: 150 },
};

// ---------- 2. VARIABLES ----------
let now = { ...CLOSED }, goal = { ...CLOSED }; // the pose on screen now, and the pose it moves towards
let waiting = '';         // gesture that plays as soon as the block is closed
let angle = [-14, 38, -62, 20, 96, -30, 8]; // rotation of each slab, starts scrambled
let angleGoal = [...angle];
let twist = Array(N).fill(0); // extra turn of each slab, follows my hand
let nudge = Array(N).fill(0); // how far each slab peeks out while I point
let pointer = { x: 0.5, y: 0.5 }; // my fingertip (or the mouse), from 0 to 1 across the screen
let spins = 0, chosen = 3; // how many times the block has turned, and the slab that slides out
let count = { point: 0, palm: 0 }; // which affirmation comes next
let place = [0, 1, 2, 3, 4, 5, 6], timer = 0; // the step each word stands on, frames since the stairs opened
let posterOn = [3, 0, 1, 2], slices = []; // the poster on each side, and slices[side][slab] = one strip of it
let wood, drawerArt, stepArt, drawerWords, stepWords; // pictures painted once, at the start
let drawingShadow = false; // true while the shadow is being drawn
let video, handPose, preview, hint, hands = []; // hands is filled by ml5
let seen = '', held = 0, last = ''; // the gesture seen now, for how many frames, and the last one used
const HOLD = 20;          // frames a gesture must be held before it counts

// ---------- 3. SETUP AND DRAW ----------
function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  angleMode(DEGREES); textureMode(NORMAL); // texture corners go from 0 to 1
  noStroke();
  setLens();
  paintBlock();
  document.fonts.load('900 20px "Sofia Sans Extra Condensed"').then(paintBlock); // paint again once the font has arrived
  video = createCapture(VIDEO); video.hide();
  preview = createGraphics(200, 150); // the small camera picture in the corner
  preview.show(); preview.id('camera');
  hint = select('#hint');
  handPose = ml5.handPose({ maxHands: 1, runtime: 'mediapipe' }, () => handPose.detectStart(video, gotHands));
}

function draw() {
  background(GREEN);
  watchHand(); showCamera(); // what is the hand doing?
  followHand(); movePose();  // move everything a little

  translate(0, -57); // leave room for the buttons
  scale(min(width / 760, (height - 115) / 640) * now.zoom);
  rotateX(-now.tilt + (pointer.y - 0.5) * 8); rotateY(now.turn); // my hand tilts it a little
  rotateX(90); // lay the world flat: x = right, y = towards me, z = up
  translate(0, -now.lookY, -now.lookZ);

  // The shadow is the same block, squashed flat onto the floor.
  // This matrix slides every point sideways by its height (z), then removes the height.
  drawingShadow = true;
  push();
  applyMatrix(1, 0, 0, 0, 0, 1, 0, 0, 0.58, -0.5, 0.001, 0, 0, 0, 0, 1);
  drawBlock();
  pop();
  drawingShadow = false;
  ambientLight(145);
  directionalLight(200, 200, 200, 0.12, 0.25, -0.95);
  translate(0, 0, 2); // lift the block a little above its shadow
  drawBlock();
  drawStepWords();
}

function setLens() { // a long lens, so the block does not look stretched
  perspective(2 * atan(height / 2 / 2000), width / height, 200, 8000); camera(0, 0, 2000);
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); setLens(); }

// ---------- 4. ANIMATION ----------
function playGesture(name) { // called by the camera and by the buttons in index.html
  waiting = name; goal = { ...CLOSED }; // remember the gesture, but close the block first
  for (const b of document.querySelectorAll('button')) b.classList.toggle('on', b.id === name);
}

function followHand() {
  let x = (mouseX || width / 2) / width, y = (mouseY || height / 2) / height; // no hand: the mouse stands in
  if (hands.length > 0) {
    const tip = hands[0].keypoints[8]; // index fingertip
    x = 1 - tip.x / video.elt.videoWidth; // 1 - x, because the camera picture is a mirror
    y = tip.y / video.elt.videoHeight;
  }
  pointer.x = lerp(pointer.x, constrain(x, 0, 1), 0.15);
  pointer.y = lerp(pointer.y, constrain(y, 0, 1), 0.15);
  // The top slab turns after my hand and every slab follows the one above it, so a wave runs down.
  twist[0] = lerp(twist[0], (pointer.x - 0.5) * 90 + sin(frameCount * 1.5) * 4, 0.2);
  for (let i = 1; i < N; i++) twist[i] = lerp(twist[i], twist[i - 1], 0.25);
  // While I point, the slab at the height of my finger peeks out.
  const peek = seen === 'point' && now.ink < 0.05 ? slabAt(pointer.y) : -1; // only while the block is closed
  for (let i = 0; i < N; i++) nudge[i] = lerp(nudge[i], i === peek ? 34 : 0, 0.2);
}

function slabAt(y) { return floor(map(y, 0.15, 0.75, 0, N - 0.01, true)); } // 0 = top slab

function movePose() {
  // Every slab turns at its own speed, so they lock into place one after another.
  for (let i = 0; i < N; i++) angle[i] = lerp(angle[i], angleGoal[i], 0.06 + ((i * 3) % N) * 0.01);
  const linedUp = angle.every((a, i) => abs(a - angleGoal[i]) < 1);
  // Every number moves a small part of the way to its goal, so it slows down at the end.
  for (const part in now) // but nothing opens while the slabs are still turning
    if (linedUp || !['slide', 'steps', 'ink'].includes(part)) now[part] = lerp(now[part], goal[part], 0.08);
  // On the staircase, the words hop one after another along the steps to their own place.
  if (now.steps > 0.9) timer++;
  for (let w = 0; w < N; w++) if (timer > 30 + w * 14) place[w] = lerp(place[w], w, 0.09);
  // When the block is closed nobody can see inside, so we can change the words and open it.
  if (waiting && now.slide < 2 && now.steps < 0.02 && now.ink < 0.03) {
    startGesture(waiting); goal = { ...CLOSED, ...POSES[waiting] }; waiting = '';
  }
}

function startGesture(name) {
  if (name !== 'point' || spins === 0) spinBlock();
  if (name === 'point') {
    const n = count.point++;
    chosen = hands.length > 0 ? slabAt(pointer.y) : [3, 1, 5, 2][n % 4]; // my finger picks the slab
    drawerWords = drawerArt[n % DRAWERS.length];
  }
  if (name === 'palm') {
    stepWords = stepArt[count.palm++ % STEPS.length];
    place = shuffle([0, 1, 2, 3, 4, 5, 6]); timer = 0; // every word starts on a random step
  }
}

function spinBlock() {
  if (spins === 0) angleGoal.fill(0); // until the first gesture the slabs stay scrambled
  spins++;
  posterOn[spins % 4] = (spins - 1) % POSTERS.length; // the next poster goes on the side that will face us
  paintSide(spins % 4);
  // -90 one way and +270 the other way end on the same side, so the slabs can spin in different directions.
  for (let i = 0; i < N; i++) angleGoal[i] += [-90, 270, -450][i % 3];
}

// ---------- 5. THE BLOCK ----------
function drawBlock() {
  for (let i = 0; i < N; i++) { // slab 0 is the top one
    const forward = (i - 3) * 68 * now.steps + (i === chosen ? now.slide : 0) + nudge[i];
    push(); translate(0, forward, (N - 1 - i + 0.5) * H); drawSlab(i); pop();
  }
}

function drawSlab(i) {
  if (drawingShadow) { // in the shadow pass a slab is just a dark box
    fill(SHADOW); rotateZ(angle[i] + twist[i]); return box(W, W, H);
  }
  push(); rotateZ(angle[i] + twist[i]);
  for (let side = 0; side < 4; side++) {
    push();
    rotateZ(90 * side); translate(0, W / 2); rotateX(-90); // go to this side, stand upright
    texture(slices[side][i]); plane(W, H);
    const paint = color(SIDES[side][0]); // plain paint covers the letters in the staircase
    paint.setAlpha(now.steps * 255);
    if (now.steps > 0.01) { fill(paint); translate(0, 0, 0.5); plane(W, H); }
    pop();
  }
  translate(0, 0, H / 2); texture(wood); plane(W, W); // the wooden top
  pop();
  if (i === chosen && now.slide > 1) { // the drawer words roll on as it slides out, like ink from a roller
    rotateZ(twist[i]); translate(0, W / 2 - 107, H / 2 + 0.6);
    partPlane(drawerWords, W, 214, now.slide / POSES.point.slide);
  }
}
// Draws only the left part of a picture (part = 0 to 1), so it can grow from left to right.
function partPlane(picture, w, h, part) {
  texture(picture);
  beginShape(); // four corners: x, y, z, then where that corner is on the picture (u, v)
  for (const [u, v] of [[0, 0], [part, 0], [part, 1], [0, 1]]) vertex(-w / 2 + w * u, -h / 2 + h * v, 0, u, v);
  endShape(CLOSE);
}

function drawStepWords() { // the sentence on the staircase
  if (now.steps < 0.01) return;
  tint(255, now.ink * 255);
  for (let w = 0; w < N; w++) {
    const s = place[w]; // can be between two steps while the word hops
    push();
    translate(0, (s - 3) * 68 * now.steps, (N - s) * H + 1 + abs(sin(s * 180)) * 45); // sin makes the hop
    rotateZ(twist[round(s)]); translate(0, W / 2 - 34);
    texture(stepWords[w]); plane(W, 68);
    pop();
  }
  noTint();
}

// ---------- 6. PAINTING ----------
// Makes a picture: "paint" is a function that draws on it.
function makeArt(w, h, paint) {
  const g = createGraphics(w * 2, h * 2); // double size, so the letters stay sharp
  g.pixelDensity(1); g.scale(2); g.noStroke(); g.textFont('Sofia Sans Extra Condensed');
  paint(g);
  const picture = g.get(); g.remove(); // keep the picture, throw the drawing surface away
  return picture;
}

function paintBlock() {
  wood = makeArt(W, W, (g) => {
    g.background(WOOD);
    g.noFill(); g.stroke(185, 139, 84, 150); g.strokeWeight(1.6);
    for (let y = 6; y < W; y += random(7, 24)) g.bezier(0, y, 110, y + random(-8, 8), 220, y + random(-8, 8), W, y);
  });
  for (let side = 0; side < 4; side++) paintSide(side);
  drawerArt = DRAWERS.map((words) => paintLabel(words, 214));
  stepArt = STEPS.map((seven) => seven.map((word) => paintLabel(word, 68)));
  drawerWords = drawerArt[0]; stepWords = stepArt[0];
}
// Paints one whole poster, then saws it into seven strips.
function paintSide(side) {
  const poster = makeArt(W, N * H, (g) => {
    g.background(SIDES[side][0]); g.fill(SIDES[side][1]);
    fillWithLetters(g, POSTERS[posterOn[side]].split('\n'));
    for (let i = 0; i < N; i++) {
      g.fill(255, 100); g.rect(0, i * H, W, 2);            // light on the top edge
      g.fill(20, 12, 8, 100); g.rect(0, i * H + H - 2, W, 2); // dark on the bottom edge
      g.fill(WOOD); // three small chips in the paint
      for (let c = 0; c < 3; c++) { const x = random(W); g.triangle(x, i * H, x + 14, i * H, x + 4, i * H + 4); }
    }
  });
  slices[side] = [];
  for (let i = 0; i < N; i++) slices[side][i] = poster.get(0, i * H * 2, W * 2, H * 2);
}
// Stretches every line to the full width, like an old wood type poster.
function fillWithLetters(g, lines) {
  g.textSize(100);
  const capital = g.drawingContext.measureText('H').actualBoundingBoxAscent; // height of a capital
  const sizes = lines.map((line) => min(300 / g.textWidth(line), 1.75));
  const room = 299 - 11 * (lines.length - 1); // height left for letters, with gaps of 11
  let y = 15;
  lines.forEach((line, i) => {
    const h = (room * sizes[i]) / sizes.reduce((a, b) => a + b); // bigger letters for shorter lines
    y += h;
    g.push(); g.translate(15, y); g.scale(300 / g.textWidth(line), h / capital);
    g.text(line, 0, 0); g.pop();
    y += 11;
  });
}
// Black words on a see-through picture, to lay on top of the wood.
function paintLabel(words, h) {
  return makeArt(W, h, (g) => {
    g.fill(BLACK); g.textSize(78); g.textLeading(66); g.textAlign(LEFT, CENTER);
    g.text(words, 14, h / 2);
  });
}

// ---------- 7. THE HAND ----------
function gotHands(results) { hands = results; } // ml5 calls this every time it has looked at the video
// ml5 gives 21 points per hand. 0 is the wrist, 4 8 12 16 20 are the fingertips.
function readGesture(hand) {
  const p = hand.keypoints;
  const fromWrist = (i) => dist(p[i].x, p[i].y, p[0].x, p[0].y);
  // A finger is up when its tip is further from the wrist than its middle joint.
  const isUp = (tip, joint) => fromWrist(tip) > fromWrist(joint) * 1.1;
  const index = isUp(8, 6), middle = isUp(12, 10), ring = isUp(16, 14), pinky = isUp(20, 18);
  if (index && middle && ring && pinky) return 'palm';
  if (index && !middle && !ring && !pinky) return 'point';
  const thumbOnTop = p[4].y < p[3].y && p[4].y < p[5].y; // y gets smaller towards the top
  if (!index && !middle && !ring && !pinky && thumbOnTop) return 'thumb';
  return '';
}

function watchHand() {
  const found = hands.length > 0 ? readGesture(hands[0]) : '';
  held = found === seen ? held + 1 : 0; seen = found;
  // Only act on a steady gesture, and only once. Take the hand away to use the same one again.
  if (held === HOLD && seen !== last) { last = seen; if (seen) playGesture(seen); }
  hint.html(!hands.length ? 'Show your hand to the camera' : seen ? 'Hold it…' : 'Move it, or make a gesture');
}

function showCamera() {
  const g = preview;
  g.push(); g.translate(g.width, 0); g.scale(-1, 1); // mirror the picture
  g.image(video, 0, 0, g.width, g.height);
  g.noStroke(); g.fill('#F4A9B8');
  const k = g.width / (video.elt.videoWidth || 1);
  if (hands.length > 0) for (const p of hands[0].keypoints) g.circle(p.x * k, p.y * k, 6);
  g.pop();
  g.noStroke(); g.fill('#F5C33B'); // this bar fills up while a gesture is held
  if (seen) g.rect(0, g.height - 8, g.width * min(held / HOLD, 1), 8);
}