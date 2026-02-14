import { getGameConfig } from '../game-config.js';

class AudioManager {
  constructor() {
    this.audio = new Audio();
    this.config = getGameConfig();
    this.storageKey = 'op_heartbeat_audio_state';
    this.isPlaying = false;
    
    this.init();
  }

  init() {
    // Get saved state
    const savedState = JSON.parse(sessionStorage.getItem(this.storageKey) || '{}');
    
    // Set source
    const url = this.config.global.MUSIC_URL;
    if (!url) return;

    this.audio.src = url;
    this.audio.loop = true;
    this.audio.volume = this.config.global.MUSIC_VOLUME || 0.3;
    
    // Restore time
    if (savedState.currentTime) {
      this.audio.currentTime = savedState.currentTime;
    }

    // Auto-save state
    this.audio.addEventListener('timeupdate', () => {
      this.saveState();
    });

    // Try to resume if it was playing
    // Note: This might be blocked by browser policy until user interacts
    if (savedState.isPlaying) {
      this.play().catch(e => {
        console.log('Autoplay blocked, waiting for interaction', e);
        this.isPlaying = false; // Sync state
        this.updateUI();
      });
    }

    // Listen for global user interaction to unlock audio context if needed
    document.addEventListener('click', () => {
      if (this.isPlaying && this.audio.paused) {
        this.play();
      }
    }, { once: true });
  }

  saveState() {
    const state = {
      currentTime: this.audio.currentTime,
      isPlaying: !this.audio.paused
    };
    sessionStorage.setItem(this.storageKey, JSON.stringify(state));
  }

  async play() {
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.updateUI();
      this.saveState();
    } catch (e) {
      console.warn('Audio play failed:', e);
      this.isPlaying = false;
      this.updateUI();
    }
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.updateUI();
    this.saveState();
  }

  toggle() {
    if (this.audio.paused) {
      this.play();
    } else {
      this.pause();
    }
  }

  // Helper to update topbar UI if it exists
  updateUI() {
    const btn = document.getElementById('musicToggle');
    if (!btn) return;
    
    const icon = btn.querySelector('.material-icons');
    if (this.isPlaying) {
      btn.classList.add('active');
      icon.textContent = 'music_note';
    } else {
      btn.classList.remove('active');
      icon.textContent = 'music_off';
    }
  }
}

// Export singleton
export const audioManager = new AudioManager();
