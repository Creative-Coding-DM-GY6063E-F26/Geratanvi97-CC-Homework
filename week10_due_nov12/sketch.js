
// MY SOUND KEYBOARD - Week 10
// A / S / D / F = play sounds
// SPACE = pause or resume
// Only one sound plays at a time

let piano;
let halloween;
let technology;
let creepy;

let currentSound = null;
let activeKey = '';

function preload() {
  piano = loadSound('royalty_free_music-soft-piano-100-bpm-121529.mp3');
  halloween = loadSound('prettyjohn1-halloween-intro-620618.mp3');
  technology = loadSound('alexzavesa-calm-inspiring-technology-logo-short-version-518993.mp3');
  creepy = loadSound('soulprodmusic-astral-creepy-dark-logo-254198.mp3');
}

function setup() {
  createCanvas(500, 500);
  textAlign(CENTER, CENTER);
}

function draw() {
  background(26, 27, 36);

  fill(255);
  noStroke();
  textSize(24);
  text('MY SOUND KEYBOARD', width / 2, 42);

  textSize(13);
  fill(175);
  text('Press a key to switch sounds', width / 2, 75);

  drawKey('A', 'Piano', 55, 'lightskyblue');
  drawKey('S', 'Halloween', 155, 'orange');
  drawKey('D', 'Tech', 255, 'gold');
  drawKey('F', 'Creepy', 355, 'plum');

  // Different visual effects for each sound
  if (currentSound && currentSound.isPlaying()) {

    if (activeKey === 'A') {
      // Piano: gentle breathing circles
      noFill();
      stroke('lightskyblue');
      strokeWeight(3);

      for (let i = 0; i < 3; i++) {
        let size = 80 + i * 55 + sin(frameCount * 0.05) * 25;
        ellipse(250, 330, size, size);
      }
    }

    if (activeKey === 'S') {
      // Halloween: bouncing orange square
      noStroke();
      fill('orange');

      let y = 320 + sin(frameCount * 0.10) * 55;
      rect(210, y - 40, 80, 80, 15);
    }

    if (activeKey === 'D') {
      // Technology: animated bars
      // Mouse movement changes their height
      noStroke();
      fill('gold');

      let movement = map(constrain(mouseX, 0, width), 0, width, 20, 110);

      for (let i = 0; i < 8; i++) {
        let h = 35 + abs(sin(frameCount * 0.12 + i)) * movement;
        rect(92 + i * 42, 420 - h, 25, h, 5);
      }
    }

    if (activeKey === 'F') {
      // Creepy: purple circles follow the mouse
      noFill();
      stroke('plum');
      strokeWeight(3);

      for (let i = 0; i < 5; i++) {
        let size = 55 + i * 30 + sin(frameCount * 0.1 + i) * 17;
        ellipse(mouseX, mouseY, size, size);
      }
    }
  }

  // Instructions at the bottom
  noStroke();
  fill(215);
  textSize(14);

  if (currentSound && currentSound.isPaused()) {
    text('PAUSED - press SPACE to resume', 250, 465);
  } else if (currentSound && currentSound.isPlaying()) {
    text('SPACE = pause | A S D F = switch sound', 250, 465);
  } else {
    text('A S D F = play | SPACE = pause / resume', 250, 465);
  }
}

// Draw keyboard buttons
function drawKey(letter, name, x, keyColor) {

  if (activeKey === letter && currentSound &&
      currentSound.isPlaying()) {
    fill(keyColor);
  } else {
    fill(65);
  }

  noStroke();
  rect(x, 110, 90, 70, 10);

  fill(255);
  textSize(28);
  text(letter, x + 45, 145);

  textSize(13);
  text(name, x + 45, 199);
}

function keyPressed() {
  userStartAudio();

  // SPACE pauses or resumes
  if (keyCode === 32) {
    if (currentSound) {

      if (currentSound.isPlaying()) {
        currentSound.pause();
      } else if (currentSound.isPaused()) {
        currentSound.play();
      }
    }

    return false;
  }

  // Play sounds using keyboard
  if (key === 'a' || key === 'A') {
    playSound(piano, 'A');
  }

  if (key === 's' || key === 'S') {
    playSound(halloween, 'S');
  }

  if (key === 'd' || key === 'D') {
    playSound(technology, 'D');
  }

  if (key === 'f' || key === 'F') {
    playSound(creepy, 'F');
  }
}

// Stop previous sound and play new sound
function playSound(newSound, letter) {

  if (currentSound) {
    currentSound.stop();
  }

  currentSound = newSound;
  activeKey = letter;

  currentSound.play();
}
