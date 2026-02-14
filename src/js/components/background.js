/**
 * Injects background elements (gradients, grain, scanlines, corners)
 */
export function initBackground() {
  const body = document.body;
  
  const html = `
    <div class="bg-radial"></div>
    <div class="grain"></div>
    <div class="scanline"></div>
    
    <!-- Corner ornaments -->
    <div class="corner corner-tl"><svg viewBox="0 0 60 60" fill="none" stroke="rgba(201,169,110,0.6)" stroke-width="0.5"><path d="M0 40 L0 0 L40 0"/><circle cx="0" cy="0" r="2"/></svg></div>
    <div class="corner corner-tr"><svg viewBox="0 0 60 60" fill="none" stroke="rgba(201,169,110,0.6)" stroke-width="0.5"><path d="M0 40 L0 0 L40 0"/><circle cx="0" cy="0" r="2"/></svg></div>
    <div class="corner corner-bl"><svg viewBox="0 0 60 60" fill="none" stroke="rgba(201,169,110,0.6)" stroke-width="0.5"><path d="M0 40 L0 0 L40 0"/><circle cx="0" cy="0" r="2"/></svg></div>
    <div class="corner corner-br"><svg viewBox="0 0 60 60" fill="none" stroke="rgba(201,169,110,0.6)" stroke-width="0.5"><path d="M0 40 L0 0 L40 0"/><circle cx="0" cy="0" r="2"/></svg></div>
  `;
  
  // Insert at beginning of body
  body.insertAdjacentHTML('afterbegin', html);
}
