import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { select } from '../utils.js';
import { getGameConfig } from '../game-config.js';

// Init Shared
initBackground();
initTopbar({ 
  title: 'Operation: Heartbeat', 
  currentLevel: 4, 
  metaText: 'Final Extraction' 
});
initFooter('Operation: Heartbeat &middot; February 14, 2026 &middot; Encrypted with Love');

// Configuration
const CONFIG = getGameConfig().finale;
const GLOBAL_CONFIG = getGameConfig().global;
const LETTER_LINES = CONFIG.LETTER_LINES;

// Update Agenda Content
const agenda = CONFIG.AGENDA;
if (agenda) {
  const safeSelect = (s) => {
    const el = document.querySelector(s);
    if (!el) console.warn('Missing element:', s);
    return el;
  };

  const titleEl = safeSelect('.agenda-title');
  if (titleEl) titleEl.textContent = agenda.TITLE || "Valentine's Evening, 2026";

  const passEl = safeSelect('.agenda-pass-val');
  if (passEl) passEl.textContent = agenda.PASS_ID || "OP-HB-2026";

  // We need to target agenda items by their label or position since they lack IDs
  const agendaItems = document.querySelectorAll('.agenda-item');
  if (agendaItems.length >= 4) {
    // 0: Time, 1: Location, 2: Dress Code, 3: Objective
    agendaItems[0].querySelector('.agenda-item-value').textContent = agenda.TIME || "7:00 PM";
    agendaItems[1].querySelector('.agenda-item-value').textContent = agenda.LOCATION || "[Restaurant Name]";
    agendaItems[2].querySelector('.agenda-item-value').textContent = agenda.DRESS_CODE || "Elegant Evening";
    agendaItems[3].querySelector('.agenda-item-value').textContent = agenda.OBJECTIVE || "A dinner worthy of us";
  }
}

// Update Dynamic Names (Static Elements)
if (GLOBAL_CONFIG.RECIPIENT) {
  // Agenda Subtitle
  const agendaSub = document.querySelector('.agenda-title-sub');
  if (agendaSub) agendaSub.textContent = `Classification: For ${GLOBAL_CONFIG.RECIPIENT}'s Eyes Only`;

  // Signoff Name
  const signoffName = document.querySelector('.signoff-quote .name');
  if (signoffName) signoffName.textContent = GLOBAL_CONFIG.RECIPIENT;

  // Celebration Name (in overlay)
  const celebName = document.querySelector('.celeb-text em');
  if (celebName) celebName.textContent = GLOBAL_CONFIG.RECIPIENT;
}

// DOM Elements
const letterEl = select('#letterBody');
const questionArea = select('#questionArea');
const noBtn = select('#noBtn');
const yesBtn = select('#yesBtn');
const dismissBtn = select('#dismissBtn');

// Typing Logic
let allSegments = [];
LETTER_LINES.forEach((line, idx) => {
  if (line === '') {
    allSegments.push({ type: 'break' });
  } else {
    // Parse highlights
    const parsed = line
      .replace(/\{hl\}/g, '<span class="hl">')
      .replace(/\{\/hl\}/g, '</span>')
      .replace(/\{rose\}/g, '<span class="hl-rose">')
      .replace(/\{\/rose\}/g, '</span>');
      
    // Create char segments for typing effect (simplified for this structure)
    // For simplicity, we'll just treat the whole line as a segment for now,
    // but the original had a character-by-character approach that respected HTML tags.
    // We'll reuse the advanced logic from utils if we had it, but here we'll implement
    // a custom parser to handle the HTML tags correctly during typing.
    const chars = getVisibleChars(parsed);
    allSegments.push({ type: 'line', chars });
  }
  if (idx < LETTER_LINES.length - 1) {
    allSegments.push({ type: 'newline' });
  }
});

function getVisibleChars(html) {
  const result = [];
  let i = 0;
  let pending = '';
  while (i < html.length) {
    if (html[i] === '<') {
      let tag = '';
      while (i < html.length && html[i] !== '>') { tag += html[i]; i++; }
      tag += '>'; i++;
      pending += tag;
    } else {
      result.push({ char: html[i], pre: pending });
      pending = '';
      i++;
    }
  }
  if (pending && result.length > 0) {
    result[result.length - 1].post = (result[result.length - 1].post || '') + pending;
  }
  return result;
}

let segIdx = 0;
let segCharIdx = 0;
let outputHTML = '';

function typeNext() {
  if (segIdx >= allSegments.length) {
    letterEl.innerHTML = outputHTML;
    setTimeout(() => questionArea.classList.add('visible'), 600);
    return;
  }

  const seg = allSegments[segIdx];

  if (seg.type === 'break' || seg.type === 'newline') {
    if (seg.type === 'break') {
      // Quarter-height break for even tighter spacing
      outputHTML += '<div style="height: 0.4em;"></div>';
    } else {
      outputHTML += '<br/>';
    }
    
    letterEl.innerHTML = outputHTML + '<span class="cursor-blink"></span>';
    segIdx++;
    setTimeout(typeNext, seg.type === 'break' ? 300 : 100);
    return;
  }

  if (segCharIdx < seg.chars.length) {
    const c = seg.chars[segCharIdx];
    outputHTML += (c.pre || '') + c.char + (c.post || '');
    letterEl.innerHTML = outputHTML + '<span class="cursor-blink"></span>';
    segCharIdx++;
    const ch = c.char;
    const delay = (ch === ',' || ch === '.' || ch === '—') ? 90 : 30;
    setTimeout(typeNext, delay);
  } else {
    segCharIdx = 0;
    segIdx++;
    typeNext();
  }
}

setTimeout(typeNext, 1200);

// Runaway No Button
let noAttempts = 0;
const noPhrases = ['No (not recommended)', 'Are you sure?', 'Really??', 'Think again...', 'Nope, try again', '...'];

noBtn.addEventListener('mouseenter', () => {
  noAttempts++;
  if (noAttempts <= noPhrases.length) {
    noBtn.textContent = noPhrases[Math.min(noAttempts, noPhrases.length - 1)];
  }
  
  const scale = Math.max(0.3, 1 - noAttempts * 0.12);
  const parent = noBtn.parentElement;
  const pw = parent.offsetWidth;
  const randX = Math.random() * (pw - 100) - (pw / 2 - 50);
  const randY = Math.random() * 60 - 30;
  
  noBtn.style.transform = `scale(${scale}) translate(${randX}px, ${randY}px)`;
  
  if (noAttempts >= 6) {
    noBtn.style.opacity = '0';
    noBtn.style.pointerEvents = 'none';
  }
});

// Yes Button
yesBtn.addEventListener('click', () => {
  select('#celebration').classList.add('visible');
  startHearts();
});

// Dismiss
dismissBtn.addEventListener('click', () => {
  select('#celebration').classList.remove('visible');
  setTimeout(() => select('#agendaSection').classList.add('visible'), 300);
  setTimeout(() => select('#signoff').classList.add('visible'), 800);
  setTimeout(() => {
    select('#agendaSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 600);
});

// Hearts Animation
function startHearts() {
  const layer = select('#heartsLayer');
  layer.classList.add('active');
  const symbols = ['favorite', 'favorite_border'];
  const colors = [
    'rgba(196,122,122,0.5)', 'rgba(201,169,110,0.3)', 'rgba(212,160,160,0.4)',
    'rgba(232,196,196,0.3)', 'rgba(196,122,122,0.25)'
  ];

  for (let i = 0; i < 30; i++) {
    const heart = document.createElement('span');
    heart.className = 'falling-heart material-icons';
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.color = colors[Math.floor(Math.random() * colors.length)];
    heart.style.fontSize = (0.6 + Math.random() * 1) + 'rem';
    heart.style.animationDuration = (8 + Math.random() * 10) + 's';
    heart.style.animationDelay = (Math.random() * 8) + 's';
    layer.appendChild(heart);
  }
}
