// Rainbow Swap Game
const GRID_SIZE = 6;
const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
const COLOR_VALUES = {
  red: '#FF0000',
  orange: '#FF8800',
  yellow: '#FFFF00',
  green: '#00FF00',
  blue: '#0000FF',
  purple: '#8000FF'
};

let canvas;
let ctx;
let grid = [];
let initialGrid = [];
let selectedSquare = null;
let movesMade = 0;
let rainbowCount = 3;
let moveCount = 3;

function initialize() {
  // Prevent zoom gestures
  document.addEventListener('gesturestart', function (e) {
    e.preventDefault();
  });
  document.addEventListener('gesturechange', function (e) {
    e.preventDefault();
  });
  document.addEventListener('gestureend', function (e) {
    e.preventDefault();
  });
  
  // Prevent double-tap zoom
  let lastTouchEnd = 0;
  document.addEventListener('touchend', function (event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);
  
  canvas = document.getElementById("canvas");
  // Better size calculation that accounts for available space
  const availableWidth = window.innerWidth - 40;
  const availableHeight = window.innerHeight - 400; // More space for stats
  const size = Math.min(availableWidth, availableHeight, 500);
  canvas.width = size;
  canvas.height = size;
  ctx = canvas.getContext("2d");
  
  // Get initial values from inputs (these represent remaining, so we'll set targets)
  rainbowCount = 1;
  moveCount = 1;
  
  // Initialize the remaining inputs to show the target values
  updateRemainingInputs();
  
  generateNewBoard();
  
  // Handle canvas clicks/touches
  canvas.addEventListener("click", handleClick);
  canvas.addEventListener("touchstart", handleTouch);
  
  // Prevent scrolling on mobile
  document.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
}

function generateNewBoard() {
  // Reset
  grid = [];
  selectedSquare = null;
  movesMade = 0;
  
  // Use stored target values (rainbowCount and moveCount are already set)
  
  // Initialize empty grid
  for (let i = 0; i < GRID_SIZE; i++) {
    grid[i] = [];
    for (let j = 0; j < GRID_SIZE; j++) {
      grid[i][j] = null;
    }
  }
  
  // Place rainbows
  const usedPositions = new Set();
  for (let r = 0; r < rainbowCount; r++) {
    placeRainbow(usedPositions);
  }
  
  // Fill remaining squares randomly
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === null) {
        grid[i][j] = COLORS[Math.floor(Math.random() * COLORS.length)];
      }
    }
  }
  
  // Execute m random swaps
  for (let m = 0; m < moveCount; m++) {
    performRandomSwap();
  }
  
  // Ensure no rainbows remain after initial generation
  let attempts = 0;
  const maxAttempts = 1000;
  while (countRainbows() > 0 && attempts < maxAttempts) {
    performRandomSwap();
    attempts++;
  }
  
  // Save initial grid state for reset
  initialGrid = grid.map(row => [...row]);
  
  draw();
}

function resetLevel() {
  // If no moves have been made, generate a new board
  if (movesMade === 0) {
    generateNewBoard();
  } else {
    // Reset to initial state
    if (initialGrid.length > 0) {
      grid = initialGrid.map(row => [...row]);
      selectedSquare = null;
      movesMade = 0;
      draw();
    }
  }
}

function placeRainbow(usedPositions) {
  const isHorizontal = Math.random() < 0.5;
  let attempts = 0;
  let placed = false;
  
  while (!placed && attempts < 100) {
    attempts++;
    
    if (isHorizontal) {
      const row = Math.floor(Math.random() * GRID_SIZE);
      const startCol = Math.floor(Math.random() * (GRID_SIZE - 5));
      
      // Check if all positions are available
      let canPlace = true;
      for (let c = 0; c < 6; c++) {
        const pos = `${row},${startCol + c}`;
        if (usedPositions.has(pos) || grid[row][startCol + c] !== null) {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        // Place rainbow colors in order
        for (let c = 0; c < 6; c++) {
          grid[row][startCol + c] = COLORS[c];
          usedPositions.add(`${row},${startCol + c}`);
        }
        placed = true;
      }
    } else {
      const col = Math.floor(Math.random() * GRID_SIZE);
      const startRow = Math.floor(Math.random() * (GRID_SIZE - 5));
      
      // Check if all positions are available
      let canPlace = true;
      for (let r = 0; r < 6; r++) {
        const pos = `${startRow + r},${col}`;
        if (usedPositions.has(pos) || grid[startRow + r][col] !== null) {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        // Place rainbow colors in order
        for (let r = 0; r < 6; r++) {
          grid[startRow + r][col] = COLORS[r];
          usedPositions.add(`${startRow + r},${col}`);
        }
        placed = true;
      }
    }
  }
}

function performRandomSwap() {
  const positions = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      positions.push([i, j]);
    }
  }
  
  // Shuffle positions
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  
  // Swap two random squares
  if (positions.length >= 2) {
    const [r1, c1] = positions[0];
    const [r2, c2] = positions[1];
    [grid[r1][c1], grid[r2][c2]] = [grid[r2][c2], grid[r1][c1]];
  }
}

function handleClick(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  handleSquareClick(x, y);
}

function handleTouch(e) {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const touch = e.touches[0];
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  handleSquareClick(x, y);
}

function handleSquareClick(x, y) {
  const squareSize = canvas.width / GRID_SIZE;
  const col = Math.floor(x / squareSize);
  const row = Math.floor(y / squareSize);
  
  if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
    return;
  }
  
  if (selectedSquare === null) {
    // First selection
    selectedSquare = { row, col };
  } else if (selectedSquare.row === row && selectedSquare.col === col) {
    // Same square clicked - cancel selection
    selectedSquare = null;
  } else {
    // Swap squares
    const temp = grid[selectedSquare.row][selectedSquare.col];
    grid[selectedSquare.row][selectedSquare.col] = grid[row][col];
    grid[row][col] = temp;
    movesMade++;
    selectedSquare = null;
    updateStats();
  }
  
  draw();
}

function getRainbowSequences() {
  const sequences = [];
  const REVERSE_COLORS = [...COLORS].reverse(); // purple, blue, green, yellow, orange, red
  
  // Safety check: ensure grid is initialized
  if (!grid || grid.length === 0) {
    return sequences;
  }
  
  // Check horizontal rainbows (forward and reverse)
  for (let i = 0; i < GRID_SIZE; i++) {
    if (!grid[i]) continue; // Skip if row doesn't exist
    for (let j = 0; j <= GRID_SIZE - 6; j++) {
      // Check forward rainbow
      let isRainbow = true;
      for (let k = 0; k < 6; k++) {
        if (!grid[i] || grid[i][j + k] !== COLORS[k]) {
          isRainbow = false;
          break;
        }
      }
      if (isRainbow) {
        sequences.push({ row: i, col: j, direction: 'horizontal' });
      }
      
      // Check reverse rainbow
      isRainbow = true;
      for (let k = 0; k < 6; k++) {
        if (!grid[i] || grid[i][j + k] !== REVERSE_COLORS[k]) {
          isRainbow = false;
          break;
        }
      }
      if (isRainbow) {
        sequences.push({ row: i, col: j, direction: 'horizontal' });
      }
    }
  }
  
  // Check vertical rainbows (forward and reverse)
  for (let i = 0; i <= GRID_SIZE - 6; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      // Check forward rainbow
      let isRainbow = true;
      for (let k = 0; k < 6; k++) {
        if (!grid[i + k] || grid[i + k][j] !== COLORS[k]) {
          isRainbow = false;
          break;
        }
      }
      if (isRainbow) {
        sequences.push({ row: i, col: j, direction: 'vertical' });
      }
      
      // Check reverse rainbow
      isRainbow = true;
      for (let k = 0; k < 6; k++) {
        if (!grid[i + k] || grid[i + k][j] !== REVERSE_COLORS[k]) {
          isRainbow = false;
          break;
        }
      }
      if (isRainbow) {
        sequences.push({ row: i, col: j, direction: 'vertical' });
      }
    }
  }
  
  return sequences;
}

function countRainbows() {
  return getRainbowSequences().length;
}

function updateRemainingInputs() {
  const targetRainbowsDisplay = document.getElementById("targetRainbowsDisplay");
  const targetMovesDisplay = document.getElementById("targetMovesDisplay");
  const rainbowsLabel = document.getElementById("rainbowsLabel");
  const swapsLabel = document.getElementById("swapsLabel");
  const currentRainbows = countRainbows();
  
  // Update remaining values: target - current
  const rainbowsLeft = rainbowCount - currentRainbows;
  const swapsLeft = moveCount - movesMade;
  
  targetRainbowsDisplay.textContent = rainbowsLeft;
  targetMovesDisplay.textContent = swapsLeft;
  
  // Update labels with proper singular/plural
  rainbowsLabel.textContent = Math.abs(rainbowsLeft) === 1 ? "rainbow" : "rainbows";
  swapsLabel.textContent = Math.abs(swapsLeft) === 1 ? "swap" : "swaps";
}

function incrementRainbows() {
  const currentRainbows = countRainbows();
  const rainbowsLeft = rainbowCount - currentRainbows;
  rainbowCount = (rainbowsLeft + 1) + currentRainbows;
  generateNewBoard();
}

function decrementRainbows() {
  const currentRainbows = countRainbows();
  const rainbowsLeft = rainbowCount - currentRainbows;
  const newTarget = (rainbowsLeft - 1) + currentRainbows;
  if (newTarget >= 1) {
    rainbowCount = newTarget;
    generateNewBoard();
  }
}

function incrementSwaps() {
  const swapsLeft = moveCount - movesMade;
  moveCount = (swapsLeft + 1) + movesMade;
  generateNewBoard();
}

function decrementSwaps() {
  const swapsLeft = moveCount - movesMade;
  const newTarget = (swapsLeft - 1) + movesMade;
  if (newTarget >= 1) {
    moveCount = newTarget;
    generateNewBoard();
  }
}

function updateStats() {
  updateRemainingInputs();
  updateSuccessMessage();
}

function updateSuccessMessage() {
  const successMessage = document.getElementById("successMessage");
  const targetRainbowsDisplay = document.getElementById("targetRainbowsDisplay");
  const targetMovesDisplay = document.getElementById("targetMovesDisplay");
  
  const rainbowsLeft = parseInt(targetRainbowsDisplay.textContent) || 0;
  const swapsLeft = parseInt(targetMovesDisplay.textContent) || 0;
  
  if (rainbowsLeft === 0 && swapsLeft >= 0) {
    successMessage.innerHTML = "Perfect!<br/><span class='success-subtext'>(tap button for fresh level)</span>";
    successMessage.style.display = "block";
  } else if (rainbowsLeft === 0 && swapsLeft < 0) {
    successMessage.innerHTML = "Complete!<br/><span class='success-subtext'>(now try for perfect)</span>";
    successMessage.style.display = "block";
  } else {
    successMessage.textContent = "";
    successMessage.style.display = "none";
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const squareSize = canvas.width / GRID_SIZE;
  const rainbowSequences = getRainbowSequences();
  
  // Create a set to track which squares are part of rainbows
  const rainbowSquares = new Set();
  rainbowSequences.forEach(seq => {
    if (seq.direction === 'horizontal') {
      for (let k = 0; k < 6; k++) {
        rainbowSquares.add(`${seq.row},${seq.col + k}`);
      }
    } else {
      for (let k = 0; k < 6; k++) {
        rainbowSquares.add(`${seq.row + k},${seq.col}`);
      }
    }
  });
  
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      const x = j * squareSize;
      const y = i * squareSize;
      const isRainbowSquare = rainbowSquares.has(`${i},${j}`);
      
      // Draw square
      ctx.fillStyle = COLOR_VALUES[grid[i][j]] || '#333';
      ctx.fillRect(x + 2, y + 2, squareSize - 4, squareSize - 4);
      
      // Draw border - white for rainbow squares, gray for others
      if (isRainbowSquare) {
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
      } else {
        ctx.strokeStyle = '#555';
        ctx.lineWidth = 2;
      }
      ctx.strokeRect(x + 2, y + 2, squareSize - 4, squareSize - 4);
      
      // Highlight selected square (draw on top if not already white)
      if (selectedSquare && selectedSquare.row === i && selectedSquare.col === j && !isRainbowSquare) {
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 2, y + 2, squareSize - 4, squareSize - 4);
      }
    }
  }
  
  updateStats();
}

// Make functions available globally
window.generateNewBoard = generateNewBoard;
window.resetLevel = resetLevel;
window.initialize = initialize;
window.incrementRainbows = incrementRainbows;
window.decrementRainbows = decrementRainbows;
window.incrementSwaps = incrementSwaps;
window.decrementSwaps = decrementSwaps;