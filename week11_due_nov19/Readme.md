# The Anatomy of a Week

### Concept

For this assignment, I collected seven days of personal health data from my Oura Ring. I wanted to explore how my daily patterns of sleep, activity, steps and stress could be represented visually without using a traditional bar or line chart.

I was inspired by radial diagrams, interconnected nodes and geometric data visualizations. I decided to create a circular constellation where each day has its own set of connected data points.

### Data Collection and Process

I collected the following data from my Oura Ring:

- Sleep Score
- Activity Score
- Steps
- Daytime Stress

I organized the data in Google Sheets, downloaded it as a CSV file and used Mr. Data Converter to convert it into JSON. I then imported the converted data into my p5.js sketch.

### Visual Representation

- Each central node represents a day of the week.
- Solid white circles represent sleep scores.
- Hollow circles represent activity scores.
- Grey circles represent the number of steps.
- Concentric rings represent daytime stress: one for recovery, two for moderate stress and three for a stressful day.

The sizes of the circles are determined by the numerical values in my dataset.

### Coding and Interaction

I used `forEach()` to loop through the dataset and `map()` to translate numerical values into visual sizes and positions. I also explored using `sin()` and `cos()` to arrange the data points in a circular layout and create subtle movement.

Users can hover over each day to highlight its connections and view the actual data collected for that day.

### Reflection

I wanted to experiment with making everyday health data feel more like an interconnected visual composition than a conventional health dashboard. I kept the colour palette monochromatic so that the differences in shapes, sizes and patterns remained the main focus.