/**
 * Common utility functions
 */

export function select(selector) {
  return document.querySelector(selector);
}

export function selectAll(selector) {
  return document.querySelectorAll(selector);
}

/**
 * Creates a typing effect on a target element
 * @param {HTMLElement} element - Target element
 * @param {Array} messages - Array of objects { text, pause, highlight? }
 * @param {Function} onComplete - Callback when typing finishes
 */
export function typeWriter(element, messages, onComplete) {
  let msgIndex = 0;
  let charIndex = 0;
  let currentHTML = '';
  
  function type() {
    if (msgIndex >= messages.length) {
      if (onComplete) onComplete();
      return;
    }

    const current = messages[msgIndex];

    // Empty line = line break
    if (current.text === '') {
      currentHTML += '<br/>';
      element.innerHTML = currentHTML + '<span class="cursor-blink"></span>';
      msgIndex++;
      setTimeout(type, current.pause);
      return;
    }

    if (charIndex < current.text.length) {
      const char = current.text[charIndex];
      
      // Handle highlights
      if (charIndex === 0 && current.highlight) {
        currentHTML += '<span class="text-gold-light">';
      } else if (charIndex === 0 && current.rose) {
        currentHTML += '<span class="text-rose-soft">';
      }

      currentHTML += char;

      // Close highlights
      const closingTag = (charIndex === current.text.length - 1 && (current.highlight || current.rose)) ? '</span>' : '';
      
      element.innerHTML = currentHTML + closingTag + '<span class="cursor-blink"></span>';
      
      if (charIndex === current.text.length - 1 && (current.highlight || current.rose)) {
        currentHTML += '</span>';
      }

      charIndex++;
      
      // Dynamic speed
      const speed = (char === ',' || char === '.' || char === '"' || char === '—') ? 80 : 35;
      setTimeout(type, speed);
    } else {
      currentHTML += '<br/>';
      element.innerHTML = currentHTML + '<span class="cursor-blink"></span>';
      charIndex = 0;
      msgIndex++;
      setTimeout(type, current.pause);
    }
  }

  type();
}
