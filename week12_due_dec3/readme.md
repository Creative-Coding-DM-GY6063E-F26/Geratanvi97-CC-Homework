
# Boo! — Befriend a Ghost

## Concept

For this week's homework, I wanted to explore how machine learning could be used to interact with a virtual character through hand gestures.

I came up with Boo, a little ghost living in a cozy forest. Instead of creating a traditional Rock, Paper, Scissors game, I wanted to use familiar hand gestures to give a character different reactions and expressions.

The visual aesthetic is inspired by cozy games like Animal Crossing, with warm colours, mushrooms, hanging lanterns and floating fireflies.

## Training the Model

I used Google Teachable Machine to train an image classification model with five different hand gesture classes.

| Gesture | Training Images |
| --- | ---: |
| Open palm | 625 |
| Closed fist | 553 |
| Peace sign | 420 |
| Thumbs up | 414 |
| No Gesture | 288 |
| Total | 2,300 |

### Training Settings

- Epochs: 50
- Batch size: 16
- Learning rate: 0.001

### Teachable Machine Model

[View my trained model](https://teachablemachine.withgoogle.com/models/eYf9jL4Yl/)

## How to Interact

| Gesture | Boo's Reaction |
| --- | --- |
| ✋ Open palm | Waves back and says hello |
| ✌️ Peace sign | Smiles, jumps and dances |
| ✊ Closed fist | Gets scared and fades |
| 👍 Thumbs up | Glows and creates magical sparkles |
| No gesture | Gently floats around |

To interact with Boo, enable the camera and perform one of the hand gestures in front of the webcam.

## Design Process and Iterations

My initial idea was to create a gesture-controlled character using an existing forest illustration as the background. However, since the ghost was already part of the image, I couldn't animate it independently.

I decided to remove the image and recreate the environment using p5.js. This gave me more control over the ghost's movements, expressions and interactions.

I also simplified the visual style, using basic shapes, warmer colours and small environmental details to create a cozy game-like atmosphere.

## Coding Concepts

- Teachable Machine for image classification
- Conditional statements to assign different reactions
- Sine and cosine functions for floating and dancing
- lerp() for gradual changes in opacity
- translate() and rotate() for character movement
- bezierVertex() for drawing the ghost's body
- For loops for creating trees, grass and sparkles
- Arrays and objects for animated fireflies

I also added an 80% confidence threshold so that low-confidence predictions return the ghost to its resting state.

## Reflection and Future Exploration

One of the limitations of this project is that the model recognizes the type of gesture rather than tracking the position of my hand.

I would like to explore combining gesture classification with hand tracking in the future. This could allow Boo to follow the user's hand around the canvas rather than responding only through predefined animations.

Another direction would be to introduce sound effects or allow Boo to remember previous interactions, making the experience feel more like interacting with a virtual pet.

## Tools Used

- p5.js
- Google Teachable Machine
- TensorFlow.js
- JavaScript
- HTML and CSS
- Visual Studio Code
