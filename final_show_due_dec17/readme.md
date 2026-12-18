
# Affirmation Split Block

## Overview

Affirmation Split Block is an interactive 3D block that reveals different affirmations through hand gestures detected by a webcam.

The block is made up of seven painted wooden slabs. As you move your hand, the slabs rotate with it. A thumbs up, pointing finger or open palm changes the arrangement of the block and reveals a different affirmation.

I built this project using p5.js for 3D graphics and animation, and ml5.js for hand tracking.

## Concept

I wanted to explore how a small physical interaction could change the experience of reading an affirmation. Instead of having a quote readily available on a screen, I wanted the person to do something to reveal it, a bit like unwrapping a present.

I also wanted the gestures to have some connection to what was happening on screen. A thumbs up brings the slabs together to reveal a poster. Pointing allows you to select an individual slab and discover the words hidden on its surface. An open palm rearranges the slabs into a staircase, with one word on each step.

## Visual Design

I wanted the block to feel like a physical object rather than a digital interface. I took inspiration from old wood-type posters, letterpress typography and painted wooden toys.

I used flat yellow, pink, cream and blue against a dark green background. The typography is tall and narrow and stretches across the surfaces of the block. Instead of gradients, glowing effects or glossy textures, I added wood grain, chipped paint along the edges and a hard shadow underneath.

## Design and Development Process

I initially explored three ideas:

- A cardboard box that folds open.
- A block made of wooden slabs.
- A pencil-drawn cube whose shading gets rubbed away.

I developed the cardboard box and wooden block in p5.js. I decided to continue with the wooden block because the larger typography was easier to read from a distance, and the individual slabs gave me more flexibility to experiment with movement.

Based on the feedback I received in class, I made the following changes:

- The block follows the hand even when no specific gesture is being made.
- The selected slab moves out slightly before opening, giving the user visual feedback.
- The text gradually appears as the selected slab slides out.
- In the staircase formation, the words begin in a random order and jump between the steps until they form the affirmation.
- I added instructions underneath the webcam feed to make the gestures easier to understand.

## How to Interact

| Gesture | Interaction |
| --- | --- |
| Move your hand | The block rotates with your hand, with a slight delay between each slab. |
| Thumbs up | The slabs rotate and settle into a new affirmation poster. |
| Point | The slab at the height of your finger moves out and reveals its text. |
| Open palm | The block rearranges into a staircase, and the words move into the correct order. |

Each gesture needs to be held briefly before it is registered. A progress bar underneath the webcam feed shows when the gesture is about to activate.

To repeat a gesture, move your hand away and bring it back.

The sketch can also be used without a webcam through the on-screen buttons and mouse movement.

## Tools and Technologies

- HTML
- CSS
- JavaScript
- p5.js
- p5.js WEBGL
- ml5.js HandPose

## Code Structure

The `sketch.js` file contains 299 lines of code divided into seven sections.

| Section | Function |
| --- | --- |
| Settings | Defines colours, affirmations and slab positions. |
| Variables | Stores values that change while the sketch runs. |
| Setup and draw | Initializes the camera and ml5.js, and renders the block. |
| Animation | Updates the positions and rotations of the slabs. |
| The block | Draws the individual slabs and their text. |
| Painting | Generates wood textures, posters and text graphics. |
| The hand | Processes hand landmarks and identifies gestures. |

## Coding Techniques

### Hand Tracking and Gesture Recognition

I used ml5.js's HandPose model, which provides 21 landmarks for each detected hand.

In `readGesture()`, I compare the distance between the fingertip and wrist with the distance between the middle joint and wrist to determine whether a finger is extended.

Different combinations of extended fingers are used to identify the three gestures.

### Animation and Interpolation

I used `lerp()` throughout the sketch to gradually move values towards their target positions. This allows the animations to move quickly at first and slow down as they reach their destination.

### Hand-Following Movement

In `followHand()`, the top slab follows the fingertip, while each subsequent slab follows the one above it. The delay between the slabs creates a wave-like movement.

### Text Reveal

I used `partPlane()` to display a portion of the text texture. The visible area increases as the selected slab slides out.

### Staircase Animation

I used `shuffle()` to randomize the positions of the words. Each word then moves towards its assigned step, with `abs(sin())` creating a small jumping motion.

### Shadow

I draw the block a second time in a dark colour. Using `applyMatrix()`, I offset its points based on their height and flatten them onto the ground plane.

## Challenges and Solutions

| Challenge | Solution |
| --- | --- |
| Normal hand movements accidentally triggered gestures. | Added a 20-frame delay and prevented repeated activation until the hand leaves the frame. |
| Changing the text looked glitchy. | Updated the text while the block was closed and the words were hidden. |
| Slabs needed to rotate differently but finish on the same face. | Used equivalent rotations, such as 90 degrees in one direction and 270 degrees in the opposite direction. |
| Typography appeared blurry. | Generated the textures at twice their displayed resolution. |
| The sketch could not be used without a webcam. | Added on-screen buttons and mouse movement as alternative controls. |

## What I Learned

Through this project, I became more comfortable working with p5.js's `WEBGL` mode, particularly `push()`, `pop()`, rotations and applying textures to 3D surfaces.

Working with hand tracking helped me understand how to translate landmark coordinates into interaction rules. One of the challenges was distinguishing intentional gestures from regular hand movements.

I also experimented with `lerp()` and how different values affect the movement of the block. Some of the changes I made after receiving feedback were relatively small in the code, such as moving a slab out by 34 pixels or gradually increasing the visible width of the text, but they made the interactions easier to understand.

## Running the Project

1. Open the project folder in VS Code.
2. Launch `index.html` using Live Server.
3. Allow webcam access when prompted.
4. Try the different hand gestures to reveal affirmations.

You can also use the on-screen controls without enabling your webcam.

## Author

**Tanvi Gera**

MS Integrated Design & Media  
NYU Tandon School of Engineering

DM-GY 6063 — Creative Coding  
Fall 2026
