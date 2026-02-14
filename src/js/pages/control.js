import { getGameConfig, saveGameConfig, resetGameConfig, DEFAULT_CONFIG } from '../game-config.js';

const config = getGameConfig();

// DOM Elements
const inputs = {
  global: {
    recipient: document.getElementById('g_recipient'),
    codename: document.getElementById('g_codename'),
    music: document.getElementById('g_music_url'),
    volume: document.getElementById('g_music_vol'),
  },
  l1: {
    image: document.getElementById('l1_image'),
    answers: document.getElementById('l1_answers'),
    hints: document.getElementById('l1_hints'),
  },
  l2: {
    word: document.getElementById('l2_word'),
    cipherPre: document.getElementById('l2_cipher_pre'),
    cipherPost: document.getElementById('l2_cipher_post'),
    hint: document.getElementById('l2_hint'),
    attempts: document.getElementById('l2_attempts'),
  },
  l3: {
    word: document.getElementById('l3_word'),
    attempts: document.getElementById('l3_attempts'),
  },
  finale: {
    letter: document.getElementById('f_letter'),
    title: document.getElementById('f_title'),
    pass: document.getElementById('f_pass'),
    time: document.getElementById('f_time'),
    loc: document.getElementById('f_loc'),
    dress: document.getElementById('f_dress'),
    obj: document.getElementById('f_obj'),
  },
  export: document.getElementById('exportJson'),
};

const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const toast = document.getElementById('toast');

// Initialize Fields
function init() {
  // Global
  inputs.global.recipient.value = config.global.RECIPIENT || 'Lanre';
  inputs.global.codename.value = config.global.CODENAME || 'Valentine';
  inputs.global.music.value = config.global.MUSIC_URL || '';
  inputs.global.volume.value = config.global.MUSIC_VOLUME || 0.3;

  // Level 1
  inputs.l1.image.value = config.level1.IMAGE_URL;
  inputs.l1.answers.value = config.level1.CORRECT_ANSWERS.join(', ');
  inputs.l1.hints.value = config.level1.HINTS.join('\n');

  // Level 2
  inputs.l2.word.value = config.level2.SECRET_WORD;
  inputs.l2.cipherPre.value = config.level2.CIPHER_PRE !== undefined ? config.level2.CIPHER_PRE : '"We always end up watching the most';
  inputs.l2.cipherPost.value = config.level2.CIPHER_POST !== undefined ? config.level2.CIPHER_POST : 'movies."';
  inputs.l2.hint.value = config.level2.HINT_MESSAGE || '';
  inputs.l2.attempts.value = config.level2.MAX_ATTEMPTS;

  // Level 3
  inputs.l3.word.value = config.level3.SECRET_WORD;
  inputs.l3.attempts.value = config.level3.MAX_ATTEMPTS;

  // Finale
  const f = config.finale;
  if (f) {
    inputs.finale.letter.value = f.LETTER_LINES ? f.LETTER_LINES.join('\n') : '';
    const ag = f.AGENDA || {};
    inputs.finale.title.value = ag.TITLE || '';
    inputs.finale.pass.value = ag.PASS_ID || '';
    inputs.finale.time.value = ag.TIME || '';
    inputs.finale.loc.value = ag.LOCATION || '';
    inputs.finale.dress.value = ag.DRESS_CODE || '';
    inputs.finale.obj.value = ag.OBJECTIVE || '';
  }

  updateExport();
}

function updateExport() {
  inputs.export.value = JSON.stringify(config, null, 2);
}

function showToast(msg = 'Configuration Saved') {
  toast.textContent = msg;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3000);
}

// Save Handler
saveBtn.addEventListener('click', () => {
  // Process Level 3 Letters
  const l3Word = inputs.l3.word.value.trim().toUpperCase();
  const l3Unique = [...new Set(l3Word.split(''))];
  
  // Keep existing revealed if they are in the new word
  let l3Revealed = config.level3.REVEALED_LETTERS.filter(l => l3Unique.includes(l));
  
  // If fewer than 2 revealed, add first letter
  if (l3Revealed.length < 2 && l3Unique.length > 0) {
    if (!l3Revealed.includes(l3Unique[0])) l3Revealed.push(l3Unique[0]);
    // If still less than 2 and word has more letters, add another
    if (l3Revealed.length < 2 && l3Unique.length > 1) {
       if (!l3Revealed.includes(l3Unique[1])) l3Revealed.push(l3Unique[1]);
    }
  }

  // Rest are hidden
  const l3Hidden = l3Unique.filter(l => !l3Revealed.includes(l));

  const newConfig = {
    global: {
      ...config.global,
      RECIPIENT: inputs.global.recipient.value.trim(),
      CODENAME: inputs.global.codename.value.trim(),
      MUSIC_URL: inputs.global.music.value.trim(),
      MUSIC_VOLUME: parseFloat(inputs.global.volume.value) || 0.3,
    },
    level1: {
      ...config.level1,
      IMAGE_URL: inputs.l1.image.value.trim(),
      CORRECT_ANSWERS: inputs.l1.answers.value.split(',').map(s => s.trim()).filter(s => s),
      HINTS: inputs.l1.hints.value.split('\n').map(s => s.trim()).filter(s => s),
    },
    level2: {
      ...config.level2,
      SECRET_WORD: inputs.l2.word.value.trim().toUpperCase(),
      CIPHER_PRE: inputs.l2.cipherPre.value.trim(),
      CIPHER_POST: inputs.l2.cipherPost.value.trim(),
      HINT_MESSAGE: inputs.l2.hint.value.trim(),
      MAX_ATTEMPTS: parseInt(inputs.l2.attempts.value, 10),
      WORD_LENGTH: inputs.l2.word.value.trim().length,
    },
    level3: {
      ...config.level3,
      SECRET_WORD: l3Word,
      MAX_ATTEMPTS: parseInt(inputs.l3.attempts.value, 10),
      REVEALED_LETTERS: l3Revealed,
      HIDDEN_LETTERS: l3Hidden,
    },
    finale: {
      ...config.finale,
      LETTER_LINES: inputs.finale.letter.value.split('\n'),
      AGENDA: {
        TITLE: inputs.finale.title.value.trim(),
        PASS_ID: inputs.finale.pass.value.trim(),
        TIME: inputs.finale.time.value.trim(),
        LOCATION: inputs.finale.loc.value.trim(),
        DRESS_CODE: inputs.finale.dress.value.trim(),
        OBJECTIVE: inputs.finale.obj.value.trim(),
      }
    }
  };

  saveGameConfig(newConfig);
  Object.assign(config, newConfig); // Update local reference
  updateExport();
  showToast();
});

// Reset Handler
resetBtn.addEventListener('click', () => {
  if (confirm('Are you sure you want to reset all configurations to default?')) {
    resetGameConfig();
  }
});

// Initial Load
init();
