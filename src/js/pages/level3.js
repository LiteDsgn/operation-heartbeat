import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { select } from '../utils.js';

// Configuration
const CONFIG = {
  SECRET_WORD: 'FOREVER',
  MAX_ATTEMPTS: 5,
  CIPHER_MAP: {
    F: { symbol: '✧', name: 'Star' },
    O: { symbol: '☽', name: 'Moon' },
    R: { symbol: '✿', name: 'Flower' },
    E: { symbol: '☀', name: 'Sun' },
    V: { symbol: '❋', name: 'Snowflake' },
  },
  REVEALED_LETTERS: ['F', 'O', 'E'],
  HIDDEN_LETTERS: ['R', 'V']
};

// Init Shared
initBackground();
initTopbar({ 
  title: 'Operation: Heartbeat', 
  currentLevel: 3, 
  metaText: 'Level 03: The Master Key' 
});
initFooter('Secure Channel Active — Operation: Heartbeat — Level 03');

// State
let attempts = 0;
let gameOver = false;

// DOM Elements
const cipherEl = select('#cipherSymbols');
const legendEl = select('#legendGrid');
const pipsEl = select('#attemptPips');
const inputEl = select('#cipherInput');
const submitBtn = select('#submitBtn');
const feedbackEl = select('#feedback');

// Build Cipher Display
CONFIG.SECRET_WORD.split('').forEach((letter, i) => {
  const slot = document.createElement('div');
  slot.className = 'symbol-slot';
  slot.id = `slot-${i}`;
  slot.innerHTML = `
    <div class="symbol-glyph">${CONFIG.CIPHER_MAP[letter].symbol}</div>
    <div class="symbol-letter-line"></div>
    <div class="symbol-letter" id="slotLetter-${i}"></div>
  `;
  cipherEl.appendChild(slot);
});

// Build Legend
const uniqueLetters = [...new Set(CONFIG.SECRET_WORD.split(''))];
const sortedLegend = [
  ...uniqueLetters.filter(l => CONFIG.REVEALED_LETTERS.includes(l)),
  ...uniqueLetters.filter(l => CONFIG.HIDDEN_LETTERS.includes(l)),
];

sortedLegend.forEach(letter => {
  const isRevealed = CONFIG.REVEALED_LETTERS.includes(letter);
  const card = document.createElement('div');
  card.className = 'legend-card' + (isRevealed ? '' : ' hidden-card');
  card.innerHTML = `
    <div class="legend-symbol">${CONFIG.CIPHER_MAP[letter].symbol}</div>
    <div class="legend-arrow">${isRevealed ? '↓' : '???'}</div>
    <div class="legend-letter ${isRevealed ? '' : 'mystery'}">${isRevealed ? letter : '?'}</div>
  `;
  legendEl.appendChild(card);
});

// Build Pips
for (let i = 0; i < CONFIG.MAX_ATTEMPTS; i++) {
  const pip = document.createElement('div');
  pip.className = 'attempt-pip';
  pip.id = `pip-${i}`;
  pipsEl.appendChild(pip);
}

// Input Handling
inputEl.addEventListener('input', () => {
  inputEl.value = inputEl.value.toUpperCase().replace(/[^A-Z]/g, '');
});

inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter') submitAnswer();
});

submitBtn.addEventListener('click', submitAnswer);

function submitAnswer() {
  if (gameOver) return;

  const guess = inputEl.value.trim().toUpperCase();

  if (guess.length !== CONFIG.SECRET_WORD.length) {
    showFeedback(`Enter ${CONFIG.SECRET_WORD.length} letters to decrypt.`, 'error');
    shakeInput();
    return;
  }

  attempts++;
  const pip = select(`#pip-${attempts - 1}`);

  if (guess === CONFIG.SECRET_WORD) {
    // SUCCESS
    pip.classList.add('success');
    gameOver = true;
    showFeedback('Decryption successful.', 'success');

    // Reveal all
    CONFIG.SECRET_WORD.split('').forEach((letter, i) => {
      setTimeout(() => {
        const slot = select(`#slot-${i}`);
        const letterEl = select(`#slotLetter-${i}`);
        letterEl.textContent = letter;
        slot.classList.add('solved');
      }, i * 200);
    });

    // Show overlay
    select('#successWord').textContent = CONFIG.SECRET_WORD;
    setTimeout(() => {
      select('#successOverlay').classList.add('visible');
    }, CONFIG.SECRET_WORD.length * 200 + 1000);

  } else {
    // FAILURE / PARTIAL
    pip.classList.add('used');

    let correctCount = 0;
    CONFIG.SECRET_WORD.split('').forEach((letter, i) => {
      if (guess[i] === letter) {
        correctCount++;
        const slot = select(`#slot-${i}`);
        const letterEl = select(`#slotLetter-${i}`);
        letterEl.textContent = letter;
        slot.classList.add('revealed');
      }
    });

    if (correctCount > 0) {
      showFeedback(`${correctCount} letter${correctCount > 1 ? 's' : ''} confirmed in position. Keep decrypting.`, 'hint');
    } else {
      showFeedback('No matches. Reanalyze the cipher.', 'error');
    }

    // Hints based on attempts
    if (attempts === 2 && !gameOver) {
      setTimeout(() => {
        feedbackEl.innerHTML = '<em>Hint: The word means "for all of time."</em>';
        feedbackEl.className = 'feedback hint';
      }, 2000);
    }

    if (attempts === 4 && !gameOver) {
      setTimeout(() => {
        const hiddenCards = document.querySelectorAll('.hidden-card');
        hiddenCards.forEach(card => {
          card.classList.remove('hidden-card');
          card.querySelector('.legend-arrow').textContent = '↓';
          const letter = CONFIG.HIDDEN_LETTERS[Array.from(hiddenCards).indexOf(card)];
          if (letter) {
            const letterEl = card.querySelector('.legend-letter');
            letterEl.textContent = letter;
            letterEl.classList.remove('mystery');
          }
        });
        showFeedback('Full decryption key revealed. You can do this.', 'hint');
      }, 2000);
    }

    if (attempts >= CONFIG.MAX_ATTEMPTS && !gameOver) {
      gameOver = true;
      setTimeout(() => {
        showFeedback(`The key was ${CONFIG.SECRET_WORD}. Resetting...`, 'error');
        setTimeout(() => window.location.reload(), 2000);
      }, 1500);
    }

    inputEl.value = '';
    inputEl.focus();
  }
}

function showFeedback(msg, type) {
  feedbackEl.textContent = msg;
  feedbackEl.className = `feedback ${type}`;
}

function shakeInput() {
  inputEl.style.animation = 'none';
  inputEl.offsetHeight; // reflow
  inputEl.style.animation = 'shake 0.4s ease';
}

select('#nextLevelBtn').addEventListener('click', () => {
  window.location.href = 'finale.html';
});

setTimeout(() => inputEl.focus(), 1000);
