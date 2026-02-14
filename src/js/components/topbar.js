import { audioManager } from './audio-manager.js';

/**
 * Renders the top navigation bar
 * @param {Object} options
 * @param {string} options.title - The title text
 * @param {number} options.currentLevel - Current level index (0-3)
 * @param {string} options.metaText - Right side meta text
 */
export function initTopbar({ title, currentLevel, metaText }) {
  const container = document.querySelector('#topbar-container');
  if (!container) return;

  const pips = [0, 1, 2, 3].map(i => {
    let className = 'level-pip';
    if (i < currentLevel) className += ' completed';
    else if (i === currentLevel) className += ' active';
    return `<div class="${className}"></div>`;
  }).join('');

  const html = `
    <header class="topbar fade-in delay-1">
      <div class="topbar-left">
        <div class="topbar-icon">
          <span class="material-icons">favorite_border</span>
        </div>
        <span class="topbar-label">Operation: Heartbeat</span>
      </div>
      <div class="topbar-right">
        <div class="topbar-controls">
          <button id="musicToggle" class="icon-btn" aria-label="Toggle Music">
            <span class="material-icons">music_off</span>
          </button>
        </div>
        ${currentLevel >= 0 ? `
          <div class="level-indicator">
            ${pips}
          </div>
        ` : ''}
        <div class="topbar-meta">
          ${currentLevel === 0 ? `
            <span><span class="dot-live"></span> Secure Channel</span>
            <span>Encryption: Active</span>
          ` : metaText || ''}
        </div>
      </div>
    </header>
  `;

  container.innerHTML = html;

  // Add navigation to home
  const topbarLeft = container.querySelector('.topbar-left');
  if (topbarLeft) {
    topbarLeft.style.cursor = 'pointer';
    topbarLeft.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // Initialize Audio Controls
  const musicBtn = document.getElementById('musicToggle');
  if (musicBtn) {
    // Initial state
    if (audioManager.isPlaying) {
      musicBtn.querySelector('.material-icons').textContent = 'music_note';
      musicBtn.classList.add('active');
    }
    
    musicBtn.addEventListener('click', () => {
      audioManager.toggle();
      const icon = musicBtn.querySelector('.material-icons');
      if (audioManager.isPlaying) {
        icon.textContent = 'music_note';
        musicBtn.classList.add('active');
      } else {
        icon.textContent = 'music_off';
        musicBtn.classList.remove('active');
      }
    });
  }
}
