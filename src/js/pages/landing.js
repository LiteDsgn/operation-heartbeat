import { initBackground } from '../components/background.js';
import { initTopbar } from '../components/topbar.js';
import { initFooter } from '../components/footer.js';
import { typeWriter, select } from '../utils.js';
import { getGameConfig } from '../game-config.js';
import { audioManager } from '../components/audio-manager.js';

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
  container.classList.add('loading'); // Start with skeleton state
  
  let loadedCount = 0;
  const images = [];

  // Create image elements but wait for load
  MUGSHOT_IMAGES.forEach((src, index) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Subject Identity';
    
    img.onload = () => {
      loadedCount++;
      // Once first image loads, show it and remove skeleton
      if (loadedCount === 1) {
        container.classList.remove('loading');
        const placeholder = container.querySelector('.placeholder-icon');
        if (placeholder) placeholder.style.display = 'none';
        img.classList.add('active');
      }
      // Start animation only after enough images are ready
      if (loadedCount === MUGSHOT_IMAGES.length) {
        setTimeout(startLoop, 1000);
      }
    };

    container.appendChild(img);
    images.push(img);
  });

  let currentIndex = 0;
  
  function startLoop() {
    // Animation Loop
    function nextFrame() {
      // Remove active class from current
      images[currentIndex].classList.remove('active');
      
      // Pick next index (semi-random sequential)
      currentIndex = (currentIndex + 1) % images.length;
      
      // Add active class to next
      images[currentIndex].classList.add('active');

      // Add glitch effect overlay occasionally
      if (Math.random() > 0.7) {
        container.classList.add('glitch');
        setTimeout(() => container.classList.remove('glitch'), 200);
      }

      // Random timing for "glitch" feel (smoother range)
      const delay = Math.random() > 0.8 ? 1200 : Math.random() * 400 + 600;
      setTimeout(nextFrame, delay);
    }
    
    nextFrame();
  }
}

// Start sequence
const loaderOverlay = select('#loaderOverlay');
const loaderBar = select('.loader-bar');
const loaderContinue = select('#loaderContinue');

function startLoadingSequence() {
  // Start loading bar
  setTimeout(() => {
    loaderBar.style.width = '100%';
  }, 100);

  // Show continue button after loading
  setTimeout(() => {
    loaderContinue.classList.add('visible');
  }, 2200);
}

// User Interaction Trigger
loaderContinue.addEventListener('click', () => {
  loaderOverlay.classList.add('hidden');
  
  // Try to start music
  audioManager.play();

  // Start page animations
  setTimeout(() => {
    initMugshotAnimation(); // Start mugshot animation
    typeWriter(messageEl, messages, () => {
      // On complete
      setTimeout(() => ctaBtn.classList.add('visible'), 400);
    });
  }, 800);
});

// Start everything
startLoadingSequence();
