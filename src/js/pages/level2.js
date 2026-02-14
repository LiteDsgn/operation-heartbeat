import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { select } from '../utils.js';
import { getGameConfig } from '../game-config.js';

// Configuration
const CONFIG = getGameConfig().level2;
const GLOBAL_CONFIG = getGameConfig().global;

// Update Dynamic Content
const nameEl = document.querySelector('.brief-text em');
if (nameEl && GLOBAL_CONFIG.RECIPIENT) nameEl.textContent = GLOBAL_CONFIG.RECIPIENT;

// Init Shared
initBackground();
initTopbar({ 
  title: 'Plz-Say-Yes', 
  currentLevel: 2, 
  metaText: 'Level 02: Neural Sync' 
});
initFooter('Secure Channel Active — Plz-Say-Yes — Level 02');

// State
let currentRow = 0;
let currentCol = 0;
let guesses = [];
let currentGuess = '';
let gameOver = false;
let revealedLetters = new Set();
let keyStates = {}; // letter -> 'correct' | 'present' | 'absent'

// DOM Elements
const gridEl = select('#wordleGrid');
const kbEl = select('#keyboard');

// Build Grid
for (let r = 0; r < CONFIG.MAX_ATTEMPTS; r++) {
  const row = document.createElement('div');
  row.className = 'wordle-row';
  row.id = `row-${r}`;
  for (let c = 0; c < CONFIG.WORD_LENGTH; c++) {
    const cell = document.createElement('div');
    cell.className = 'wordle-cell';
    cell.id = `cell-${r}-${c}`;
    row.appendChild(cell);
  }
  gridEl.appendChild(row);
}
highlightActiveRow();

// Set Briefing Message
const briefText = document.querySelector('.brief-text');
if (briefText && CONFIG.HINT_MESSAGE) {
  briefText.innerHTML = `${CONFIG.HINT_MESSAGE}<br/><br/>Decode it to prove we're in sync.`;
}

// Set Intercepted Signal
  const decryptMsg = document.getElementById('decryptMsg');
  if (decryptMsg) {
    const hiddenChars = Array(CONFIG.WORD_LENGTH).fill('<span class="hidden-char"></span>').join('');
    // Use fallback if config is missing (but respect empty string if intentionally set)
    const pre = CONFIG.CIPHER_PRE !== undefined ? CONFIG.CIPHER_PRE : '"We always end up watching the most';
    const post = CONFIG.CIPHER_POST !== undefined ? CONFIG.CIPHER_POST : 'movies."';
    decryptMsg.innerHTML = `${pre} <br/>${hiddenChars}<br/> ${post}`;
  }

// Build Keyboard
const kbLayout = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['ENTER','Z','X','C','V','B','N','M','DEL']
];

kbLayout.forEach(row => {
  const rowEl = document.createElement('div');
  rowEl.className = 'kb-row';
  row.forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'kb-key' + (key.length > 1 ? ' wide' : '');
    btn.id = `kb-${key}`;
    if (key === 'DEL') {
      btn.innerHTML = '<span class="material-icons">backspace</span>';
    } else {
      btn.textContent = key;
    }
    btn.addEventListener('click', () => handleKey(key));
    rowEl.appendChild(btn);
  });
  kbEl.appendChild(rowEl);
});

// Input Handlers
document.addEventListener('keydown', e => {
  if (gameOver) return;
  const key = e.key.toUpperCase();
  if (key === 'ENTER') handleKey('ENTER');
  else if (key === 'BACKSPACE') handleKey('DEL');
  else if (/^[A-Z]$/.test(key)) handleKey(key);
});

function handleKey(key) {
  if (gameOver) return;

  if (key === 'DEL') {
    if (currentCol > 0) {
      currentCol--;
      currentGuess = currentGuess.slice(0, -1);
      const cell = select(`#cell-${currentRow}-${currentCol}`);
      cell.textContent = '';
      cell.classList.remove('filled');
      highlightActiveRow();
    }
    return;
  }

  if (key === 'ENTER') {
    if (currentGuess.length < CONFIG.WORD_LENGTH) {
      showToast('Not enough letters');
      shakeRow(currentRow);
      return;
    }
    submitGuess();
    return;
  }

  // Letter
  if (currentCol < CONFIG.WORD_LENGTH) {
    const cell = select(`#cell-${currentRow}-${currentCol}`);
    cell.textContent = key;
    cell.classList.add('filled', 'pop');
    setTimeout(() => cell.classList.remove('pop'), 100);
    currentGuess += key;
    currentCol++;
    highlightActiveRow();
  }
}

function highlightActiveRow() {
  document.querySelectorAll('.wordle-cell').forEach(c => {
    c.classList.remove('active-row', 'current');
  });
  if (gameOver) return;
  for (let c = 0; c < CONFIG.WORD_LENGTH; c++) {
    const cell = select(`#cell-${currentRow}-${c}`);
    if (cell && !cell.classList.contains('correct') && !cell.classList.contains('present') && !cell.classList.contains('absent')) {
      cell.classList.add('active-row');
    }
  }
  if (currentCol < CONFIG.WORD_LENGTH) {
    const cur = select(`#cell-${currentRow}-${currentCol}`);
    if (cur) cur.classList.add('current');
  }
}

function submitGuess() {
  const guess = currentGuess.toUpperCase();
  const answer = CONFIG.SECRET_WORD.toUpperCase();
  const result = evaluateGuess(guess, answer);

  // Animate Reveal
  result.forEach((res, i) => {
    const cell = select(`#cell-${currentRow}-${i}`);
    setTimeout(() => {
      cell.classList.add('reveal');
      setTimeout(() => {
        cell.classList.add(res.state);
        cell.classList.remove('active-row', 'filled');
      }, 250);
    }, i * 150);
  });

  // Update State after Animation
  setTimeout(() => {
    result.forEach(res => {
      const cur = keyStates[res.letter];
      if (res.state === 'correct') {
        keyStates[res.letter] = 'correct';
        revealedLetters.add(res.letter);
      } else if (res.state === 'present' && cur !== 'correct') {
        keyStates[res.letter] = 'present';
      } else if (res.state === 'absent' && !cur) {
        keyStates[res.letter] = 'absent';
      }
    });
    updateKeyboard();
    updateStats();
    updateDecryptMessage();
  }, CONFIG.WORD_LENGTH * 150 + 300);

  guesses.push(guess);
  const won = guess === answer;

  setTimeout(() => {
    if (won) {
      gameOver = true;
      onWin();
    } else if (guesses.length >= CONFIG.MAX_ATTEMPTS) {
      gameOver = true;
      showToast(`The word was ${answer}`);
    }
  }, CONFIG.WORD_LENGTH * 150 + 500);

  currentRow++;
  currentCol = 0;
  currentGuess = '';
  setTimeout(() => highlightActiveRow(), CONFIG.WORD_LENGTH * 150 + 350);
}

function evaluateGuess(guess, answer) {
  const result = [];
  const answerArr = answer.split('');
  const guessArr = guess.split('');
  const used = new Array(CONFIG.WORD_LENGTH).fill(false);

  // First pass: correct
  guessArr.forEach((letter, i) => {
    if (letter === answerArr[i]) {
      result[i] = { letter, state: 'correct' };
      used[i] = true;
    }
  });

  // Second pass: present / absent
  guessArr.forEach((letter, i) => {
    if (result[i]) return;
    const idx = answerArr.findIndex((a, j) => a === letter && !used[j]);
    if (idx !== -1) {
      result[i] = { letter, state: 'present' };
      used[idx] = true;
    } else {
      result[i] = { letter, state: 'absent' };
    }
  });

  return result;
}

function updateKeyboard() {
  Object.entries(keyStates).forEach(([letter, state]) => {
    const btn = select(`#kb-${letter}`);
    if (btn) {
      btn.className = 'kb-key' + (btn.classList.contains('wide') ? ' wide' : '') + ' ' + state;
    }
  });
}

function updateStats() {
  select('#attemptCount').textContent = `${guesses.length} / ${CONFIG.MAX_ATTEMPTS}`;
  select('#lettersFound').textContent = `${revealedLetters.size} / ${CONFIG.WORD_LENGTH}`;

  const pct = revealedLetters.size / CONFIG.WORD_LENGTH;
  const statusEl = select('#syncStatus');
  if (pct === 0) { statusEl.textContent = 'Calibrating'; statusEl.style.color = 'var(--gold)'; }
  else if (pct < 0.5) { statusEl.textContent = 'Partial Sync'; statusEl.style.color = 'var(--present)'; }
  else if (pct < 1) { statusEl.textContent = 'Strong Signal'; statusEl.style.color = 'var(--gold-light)'; }
  else { statusEl.textContent = 'Synchronized'; statusEl.style.color = 'var(--success)'; }
}

function updateDecryptMessage() {
  const answer = CONFIG.SECRET_WORD.toUpperCase();
  const wordSpans = answer.split('').map(letter => {
    if (revealedLetters.has(letter)) {
      return `<span class="revealed">${letter}</span>`;
    }
    return '<span class="hidden-char"></span>';
  }).join('');

  const msgEl = select('#decryptMsg');
  msgEl.innerHTML = `"Life with you is the best game —<br/>${wordSpans}<br/>I always win."`;
}

function showToast(msg) {
  const container = select('#toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function shakeRow(row) {
  const rowEl = select(`#row-${row}`);
  rowEl.classList.add('shake');
  setTimeout(() => rowEl.classList.remove('shake'), 400);
}

function onWin() {
  const overlay = select('#successOverlay');
  select('#successWord').textContent = CONFIG.SECRET_WORD;
  select('#finalAttempts').textContent = guesses.length;
  const accuracy = Math.round((1 / guesses.length) * 100);
  select('#finalAccuracy').textContent = accuracy + '%';
  
  setTimeout(() => overlay.classList.add('visible'), 1200);
}

select('#nextLevelBtn').addEventListener('click', () => {
  window.location.href = 'level3.html';
});

// Init
updateDecryptMessage();
