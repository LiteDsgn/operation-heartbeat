/**
 * Renders the footer
 * @param {string} text - Footer text
 */
export function initFooter(text) {
  const container = document.querySelector('#footer-container');
  if (!container) return;

  const html = `
    <footer class="footer">
      ${text || `
        <span>Terminal: Secure</span>
        <span>February 14, 2026</span>
        <span>Authorized Personnel Only</span>
      `}
    </footer>
  `;

  container.innerHTML = html;
}
