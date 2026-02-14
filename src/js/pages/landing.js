import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { typeWriter, select } from '../utils.js';
import { getGameConfig } from '../game-config.js';

// Configuration
const GLOBAL_CONFIG = getGameConfig().global;

// Init Shared Components
initBackground();
initTopbar({ currentLevel: 0 }); // 0 = Landing
initFooter();

// Update Dynamic Content
const subjectNameEl = document.querySelector('.subject-name');
if (subjectNameEl) subjectNameEl.textContent = GLOBAL_CONFIG.RECIPIENT;

const codenameEl = document.querySelector('.intel-value.text-gold-light');
if (codenameEl) codenameEl.textContent = GLOBAL_CONFIG.CODENAME;

// Page Specific Logic
const messages = [
  { text: "Intercepted transmission...", pause: 600 },
  { text: "", pause: 300 },
  { text: "\"I knew from the moment I saw you", pause: 100 },
  { text: "that every firewall I'd ever built", pause: 100 },
  { text: "didn't stand a chance.\"", pause: 800 },
  { text: "", pause: 400 },
  { text: "— Agent Henry, Personal Log", pause: 0, highlight: true },
];

const messageEl = select('#typedMessage');
const ctaBtn = select('#ctaBtn');

// Handle button click
ctaBtn.addEventListener('click', () => {
  window.location.href = 'level1.html';
});

// Mugshot Animation Logic
const MUGSHOT_IMAGES = [
  'src/assets/mugshot-1.webp',
  'src/assets/mugshot-2.webp',
  'src/assets/mugshot-3.webp',
  'src/assets/mugshot-4.webp',
  'src/assets/mugshot-5.webp',
  'src/assets/mugshot-6.webp'
];

function initMugshotAnimation() {
  const container = select('#agentMugshot');
  // Create image elements
  MUGSHOT_IMAGES.forEach((src, index) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Subject Identity';
    if (index === 0) img.classList.add('active');
    container.appendChild(img);
  });

  // Remove placeholder if images load (optional logic, kept simple here)
  const placeholder = container.querySelector('.placeholder-icon');
  if (placeholder) placeholder.style.display = 'none';

  // Animation Loop
  let currentIndex = 0;
  const images = container.querySelectorAll('img');
  
  // Glitchy interval between 100ms and 800ms
  function nextFrame() {
    images[currentIndex].classList.remove('active');
    
    // Randomize next index slightly for chaotic effect, or sequential
    // Let's do semi-random sequential to ensure all get seen
    currentIndex = (currentIndex + 1) % images.length;
    
    images[currentIndex].classList.add('active');

    // Random timing for "glitch" feel
    const delay = Math.random() > 0.8 ? 800 : Math.random() * 200 + 100;
    setTimeout(nextFrame, delay);
  }

  // Start after slight delay
  setTimeout(nextFrame, 1000);
}

// Start typing with cinematic delay
setTimeout(() => {
  initMugshotAnimation(); // Start mugshot animation
  typeWriter(messageEl, messages, () => {
    // On complete
    setTimeout(() => ctaBtn.classList.add('visible'), 400);
  });
}, 1800);
