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

// Floating Mugshots Logic
function startLoaderMugshots() {
  const container = document.querySelector('.loader-visuals');
  if (!container) return;

  let active = true;

  // Stop when loader is hidden
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.target.classList.contains('hidden')) {
        active = false;
        container.innerHTML = ''; // Cleanup
        observer.disconnect();
      }
    });
  });
  
  observer.observe(document.getElementById('loaderOverlay'), { attributes: true, attributeFilter: ['class'] });

  function spawnMugshot() {
    if (!active) return;

    const img = document.createElement('img');
    const randomSrc = MUGSHOT_IMAGES[Math.floor(Math.random() * MUGSHOT_IMAGES.length)];
    img.src = randomSrc;
    img.classList.add('floating-mugshot');

    // Random Position Logic to strictly avoid center content area
    // Center Safe Zone: 30% to 70% width, 30% to 70% height (roughly)
    // We will pick a quadrant first, then randomize within that quadrant outside the safe zone
    
    // 0: Top-Left, 1: Top-Right, 2: Bottom-Left, 3: Bottom-Right
    const quadrant = Math.floor(Math.random() * 4);
    
    let top, left;

    // Margins to keep images fully on screen (approx 10% edge buffer)
    // Images are large now, so we need more buffer.
    const edgeBuffer = 15; 
    
    // Safe zone exclusion:
    // We want to place images in the outer ring.
    
    if (Math.random() > 0.5) {
      // Place in Side Columns (Left or Right)
      // Left: 5-25%, Right: 75-95%
      left = Math.random() > 0.5 ? 
        (Math.random() * 20 + 5) : // Left side
        (Math.random() * 20 + 75); // Right side
      
      // Vertical can be anywhere (10-90%)
      top = Math.random() * 80 + 10;
    } else {
      // Place in Top/Bottom Rows
      // Top: 5-25%, Bottom: 75-95%
      top = Math.random() > 0.5 ?
        (Math.random() * 20 + 5) : // Top side
        (Math.random() * 20 + 75); // Bottom side
        
      // Horizontal can be anywhere (10-90%)
      left = Math.random() * 80 + 10;
    }

    img.style.top = `${top}%`;
    img.style.left = `${left}%`;
    
    // Random Scale
    const scale = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
    img.style.transform = `scale(${scale})`;

    container.appendChild(img);

    // Remove after animation (4s defined in CSS)
    setTimeout(() => {
      if (img.parentNode) img.parentNode.removeChild(img);
    }, 4000);

    // Next spawn
    if (active) {
      setTimeout(spawnMugshot, 400 + Math.random() * 800);
    }
  }

  spawnMugshot();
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
startLoaderMugshots();
