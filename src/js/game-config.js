export const DEFAULT_CONFIG = {
  global: {
    RECIPIENT: 'Olanrewaju',
    CODENAME: 'Mummy Torera',
    MUSIC_URL: 'src/assets/background-music.mp3',
    MUSIC_VOLUME: 0.3
  },
  level1: {
    IMAGE_URL: 'src/assets/puzzle-level.webp',
    CORRECT_ANSWERS: ['unilag'],
    HINTS: [
      'Think back to where we first met...',
      'We used to walk the entire place on foot together...',
      'The name has [A] letters...'
    ]
  },
  level2: {
    SECRET_WORD: 'ADORED',
    MAX_ATTEMPTS: 5,
    WORD_LENGTH: 6,
    HINT_MESSAGE: "A six-letter word describing how I feel about you...",
    CIPHER_PRE: '"We always end up watching the most',
    CIPHER_POST: 'movies."'
  },
  level3: {
    SECRET_WORD: 'FOREVER',
    MAX_ATTEMPTS: 5,
    REVEALED_LETTERS: ['F', 'O', 'E'],
    HIDDEN_LETTERS: ['R', 'V'],
    CIPHER_MAP: {
      F: { symbol: '✧', name: 'Star' },
      O: { symbol: '☽', name: 'Moon' },
      R: { symbol: '✿', name: 'Flower' },
      E: { symbol: '☀', name: 'Sun' },
      V: { symbol: '❋', name: 'Snowflake' },
      // Fallbacks for common letters if word changes
      A: { symbol: '∆', name: 'Triangle' },
      B: { symbol: 'β', name: 'Beta' },
      C: { symbol: '©', name: 'Copyright' },
      D: { symbol: '♦', name: 'Diamond' },
      G: { symbol: 'G', name: 'Gravity' },
      H: { symbol: '♥', name: 'Heart' },
      I: { symbol: 'i', name: 'Info' },
      J: { symbol: 'J', name: 'Hook' },
      K: { symbol: 'K', name: 'King' },
      L: { symbol: 'L', name: 'Angle' },
      M: { symbol: 'M', name: 'Mountain' },
      N: { symbol: 'N', name: 'North' },
      P: { symbol: 'P', name: 'Flag' },
      Q: { symbol: 'Q', name: 'Queen' },
      S: { symbol: 'S', name: 'Snake' },
      T: { symbol: 'T', name: 'Cross' },
      U: { symbol: 'U', name: 'Cup' },
      W: { symbol: 'W', name: 'Wave' },
      X: { symbol: 'X', name: 'Cross' },
      Y: { symbol: 'Y', name: 'Branch' },
      Z: { symbol: 'Z', name: 'Bolt' }
    }
  },
  finale: {
    LETTER_LINES: [
      "My love,",
      "",
      "If you're reading this, you've broken through every firewall",
      "I could build - which, honestly, doesn't surprise me.",
      "You've been breaking through my defenses since the day we met.",
      "",
      "You are my {rose}favorite person{/rose} in every room,",
      "my {hl}best friend{/hl} in every storm,",
      "and the only one I want beside me",
      "when the mission gets complicated.",
      "",
      "Every year with you is better than the last.",
      "And I have just one question left..."
    ],
    AGENDA: {
      TITLE: "Valentine's Evening, 2026",
      PASS_ID: "PLZ-SY-2026",
      TIME: "8:00 PM",
      LOCATION: "Our Bedroom. Hahaha!",
      DRESS_CODE: "Elegant Evening",
      OBJECTIVE: "A dinner worthy of us"
    }
  }
};

export function getGameConfig() {
  const saved = localStorage.getItem('plz_say_yes_config');
  if (saved) {
    try {
      // Simple merge: assumes structure hasn't drastically changed
      const parsed = JSON.parse(saved);
      return { 
        global: { ...DEFAULT_CONFIG.global, ...parsed.global },
        level1: { ...DEFAULT_CONFIG.level1, ...parsed.level1 },
        level2: { ...DEFAULT_CONFIG.level2, ...parsed.level2 },
        level3: { ...DEFAULT_CONFIG.level3, ...parsed.level3 },
        finale: { 
          ...DEFAULT_CONFIG.finale, 
          ...parsed.finale,
          AGENDA: { ...DEFAULT_CONFIG.finale.AGENDA, ...(parsed.finale?.AGENDA || {}) }
        }
      };
    } catch (e) {
      console.error('Failed to parse saved config', e);
    }
  }
  return DEFAULT_CONFIG;
}

export function saveGameConfig(newConfig) {
  localStorage.setItem('plz_say_yes_config', JSON.stringify(newConfig));
}

export function resetGameConfig() {
  localStorage.removeItem('plz_say_yes_config');
  window.location.reload();
}
