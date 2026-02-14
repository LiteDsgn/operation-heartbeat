# Operation: Heartbeat

A cinematic, interactive web experience designed as a digital "heist" mission, culminating in a Valentine's proposal.

## 📂 Project Structure

This project follows a modular, scalable architecture separating concerns into reusable components.

```
/
├── index.html            # Landing Page (The Dossier)
├── level1.html           # Level 01: Image Reconstruction Puzzle
├── level2.html           # Level 02: Wordle Sync Test
├── level3.html           # Level 03: Cipher Decryption
├── finale.html           # Finale: The Proposal
├── src/
│   ├── css/
│   │   ├── main.css          # Global entry point
│   │   ├── variables.css     # Design tokens (colors, fonts)
│   │   ├── components/       # Reusable UI styles (cards, buttons, etc.)
│   │   └── pages/            # Page-specific styles
│   └── js/
│       ├── main.js           # Global logic
│       ├── utils.js          # Shared helpers
│       ├── components/       # Component renderers (Background, Topbar)
│       └── pages/            # Page-specific game logic
└── README.md
```

## 🎨 Design System

The design uses a "Cinematic Espionage" aesthetic with a Gold/Rose/Dark palette.

-   **Colors**: Defined in `src/css/variables.css`.
-   **Typography**: 'DM Mono' for technical data, 'Cormorant Garamond' for narrative text.
-   **Effects**: Film grain, scanlines, and radial vignettes are applied globally via `src/js/components/background.js`.

## 🛠 Technical Implementation

### Javascript Architecture
-   **ES6 Modules**: All logic is modular. Pages import shared components (`initBackground`, `initTopbar`) and their specific logic.
-   **No Bundler Required**: The project runs natively in modern browsers using `<script type="module">`.

### CSS Architecture
-   **ITCSS-inspired**: Layers from Settings (Variables) -> Generic (Reset) -> Elements (Typography) -> Components -> Pages.
-   **Responsive**: All layouts adapt to mobile and desktop screens.

## 🚀 How to Run

1.  Serve the root directory using any static file server (e.g., VS Code Live Server, Python SimpleHTTPServer, or `npx serve`).
    ```bash
    npx serve .
    ```
2.  Open `http://localhost:3000` (or the provided port).

## 🧩 Level Logic

1.  **Level 1**: Sliding Tile Puzzle with drag-and-drop and touch support.
2.  **Level 2**: Wordle clone with virtual keyboard and state tracking.
3.  **Level 3**: Symbol substitution cipher with progressive hints.
4.  **Finale**: Interactive letter with a runaway "No" button and particle effects.

## 📝 Customization

-   **Images**: Update `CONFIG.IMAGE_URL` in `src/js/pages/level1.js`.
-   **Passwords**: Update `SECRET_WORD` in `level2.js` and `level3.js`.
-   **Content**: Edit the `LETTER_LINES` in `finale.js` and the `CONFIG` objects in each page script.
