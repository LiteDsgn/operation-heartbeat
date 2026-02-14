import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { select, selectAll } from '../utils.js';

// Configuration
const CONFIG = {
  IMAGE_URL: 'src/assets/puzzle-level.webp',
  CORRECT_ANSWERS: ['chefvys'],
  HINTS: [
    'Think back to where we had our very first dinner together...',
    'It was a warm evening, and the lights were golden...',
    'The name has [X] letters...',
  ]
};

// Init Shared
initBackground();
initTopbar({ 
  title: 'Operation: Heartbeat', 
  currentLevel: 1, 
  metaText: 'Level 01: Origin Story' 
});
initFooter('Secure Channel Active — Operation: Heartbeat — Level 01');

// State
let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // 8 = empty
let moves = 0;
let solved = false;
let dragSrc = null;
let hintsUsed = 0;
let touchFirst = null;

// DOM Elements
const grid = select('#puzzleGrid');
const correctCountEl = select('#correctCount');
const moveCountEl = select('#moveCount');
const progressFill = select('#progressFill');
const verifySection = select('#verifySection');
const locationInput = select('#locationInput');
const feedback = select('#feedback');

// Puzzle Logic
function shuffle(arr) {
  const a = arr.slice();
  do {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (!isSolvable(a) || isComplete(a));
  return a;
}

function isSolvable(arr) {
  let inv = 0;
  const filtered = arr.filter(x => x !== 8);
  for (let i = 0; i < filtered.length; i++) {
    for (let j = i + 1; j < filtered.length; j++) {
      if (filtered[i] > filtered[j]) inv++;
    }
  }
  return inv % 2 === 0;
}

function isComplete(arr) {
  return arr.every((v, i) => v === i);
}

function render() {
  grid.innerHTML = '';
  let correctTiles = 0;

  tiles.forEach((tileIndex, pos) => {
    if (tileIndex === 8) {
      const el = document.createElement('div');
      el.className = 'empty-tile';
      el.innerHTML = '<span class="material-icons">grid_view</span>';
      el.dataset.pos = pos;
      el.addEventListener('dragover', e => e.preventDefault());
      el.addEventListener('drop', e => handleDrop(e, pos));
      grid.appendChild(el);
      return;
    }

    const el = document.createElement('div');
    el.className = 'puzzle-tile';
    el.draggable = true;
    el.dataset.pos = pos;

    const isCorrect = tileIndex === pos;
    if (isCorrect) {
      el.classList.add('correct');
      correctTiles++;
    }

    const row = Math.floor(tileIndex / 3);
    const col = tileIndex % 3;
    
    el.style.backgroundImage = `url(${CONFIG.IMAGE_URL})`;
    el.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
    
    el.innerHTML = `
      <span class="tile-id">${String(tileIndex + 1).padStart(2, '0')}</span>
    `;

    el.addEventListener('dragstart', e => handleDragStart(e, pos));
    el.addEventListener('dragend', handleDragEnd);
    el.addEventListener('dragover', e => {
      e.preventDefault();
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
    el.addEventListener('drop', e => handleDrop(e, pos));
    el.addEventListener('touchstart', e => handleTouchStart(e, pos), { passive: true });

    grid.appendChild(el);
  });

  correctCountEl.textContent = `${correctTiles} / 8`;
  progressFill.style.width = `${(correctTiles / 8) * 60}%`;

  if (isComplete(tiles) && !solved) {
    puzzleSolved();
  }
}

function handleDragStart(e, pos) {
  dragSrc = pos;
  e.target.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
  e.target.classList.remove('dragging');
  selectAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
}

function handleDrop(e, targetPos) {
  e.preventDefault();
  selectAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
  if (dragSrc === null || dragSrc === targetPos) return;

  [tiles[dragSrc], tiles[targetPos]] = [tiles[targetPos], tiles[dragSrc]];
  moves++;
  moveCountEl.textContent = moves;
  dragSrc = null;
  render();
}

function handleTouchStart(e, pos) {
  if (solved) return;
  if (touchFirst === null) {
    touchFirst = pos;
    e.target.closest('.puzzle-tile').style.borderColor = 'var(--gold)';
  } else {
    [tiles[touchFirst], tiles[pos]] = [tiles[pos], tiles[touchFirst]];
    moves++;
    moveCountEl.textContent = moves;
    touchFirst = null;
    render();
  }
}

function puzzleSolved() {
  solved = true;
  grid.classList.add('solved');
  progressFill.style.width = '60%';

  const obj1 = select('#obj1');
  obj1.classList.remove('active');
  obj1.classList.add('completed');
  obj1.querySelector('.material-icons').textContent = 'check_circle';

  const obj2 = select('#obj2');
  obj2.classList.add('active');

  setTimeout(() => {
    verifySection.classList.add('visible');
    locationInput.focus();
  }, 800);
}

// Verification Logic
function verifyLocation() {
  const input = locationInput.value.trim().toLowerCase();

  if (!input) {
    showFeedback('Please enter a location name.', 'error');
    return;
  }

  if (CONFIG.CORRECT_ANSWERS.includes(input)) {
    showFeedback('Location confirmed.', 'success');
    progressFill.style.width = '100%';

    const obj2 = select('#obj2');
    obj2.classList.remove('active');
    obj2.classList.add('completed');
    obj2.querySelector('.material-icons').textContent = 'check_circle';

    const obj3 = select('#obj3');
    obj3.classList.add('active');
    obj3.querySelector('.material-icons').textContent = 'lock_open';

    setTimeout(() => {
      select('#successOverlay').classList.add('visible');
    }, 1200);
  } else {
    showFeedback('Location not recognized. Try again, agent.', 'error');
    locationInput.value = '';
  }
}

function showFeedback(msg, type) {
  feedback.textContent = msg;
  feedback.className = `feedback ${type}`;
}

function giveHint() {
  if (hintsUsed >= 3) return;
  feedback.textContent = CONFIG.HINTS[hintsUsed];
  feedback.className = 'feedback';
  feedback.style.color = 'var(--gold-light)';
  feedback.style.fontFamily = "'Cormorant Garamond', serif";
  feedback.style.fontStyle = 'italic';
  
  hintsUsed++;
  select('#hintCount').textContent = 3 - hintsUsed;
  select(`#pip${hintsUsed}`).style.background = 'var(--gold)';
}

// Event Listeners
select('#verifyBtn').addEventListener('click', verifyLocation);
locationInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') verifyLocation();
});
select('#hintBtn').addEventListener('click', giveHint);
select('#nextLevelBtn').addEventListener('click', () => {
  window.location.href = 'level2.html';
});

// Start
tiles = shuffle(tiles);
render();
