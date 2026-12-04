body {
  margin: 0;
  background: #2f241d;
  color: #f7ead7;
  font-family: Georgia, serif;
  text-align: center;
}

main {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  margin: 10px 0 4px;
  font-size: 64px;
  font-weight: normal;
}

.subtitle {
  margin-top: 0;
  color: #ddc7ac;
}

#status {
  color: #f0d39b;
  font-size: 14px;
  margin-top: 10px;
}

button {
  background: #e8bd74;
  color: #3b281a;
  border: none;
  border-radius: 10px;
  padding: 12px 22px;
  font-size: 16px;
  font-family: Georgia, serif;
  cursor: pointer;
}

button:hover {
  background: #f2cf92;
}

button:disabled {
  opacity: 0.7;
  cursor: default;
}

canvas {
  display: block;
  margin: 20px auto;
  border-radius: 18px;
  max-width: 100%;
  height: auto !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
}

.guide {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.guide span {
  background: #4a3527;
  border: 1px solid #7d5a40;
  padding: 10px 14px;
  border-radius: 10px;
  color: #f6e8d3;
}