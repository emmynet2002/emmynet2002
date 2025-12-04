# OKecBot — Desktop App (UI Redesign)

This repository contains a redesigned front-end for the OKecBot desktop app.

Files added/updated:

- `index.html` — Redesigned responsive UI: sidebar, chat area, composer, header.
- `styles.css` — Styling with light/dark theme variables and responsive layout.

How to try it:

- Open `index.html` in a browser (double-click or `Open With` your browser).
- The UI includes a simple client-side demo: type a message and press Enter or click Send. The bot response is simulated.

Next steps / Integration ideas:

- Electron: scaffold an Electron app to wrap `index.html` for a native desktop experience.
- Backend: connect the composer to your bot backend through WebSocket, HTTP, or Electron IPC.
- Accessibility: add proper ARIA attributes and keyboard navigation for conversation list and composer.
- Assets: replace emoji buttons with proper SVG icons and add branding assets.

If you want, I can:

- Scaffold a minimal Electron project (main process + package.json) to run this as a desktop app.
- Add accessibility improvements and keyboard shortcuts.
- Hook the UI to a local API for real responses.

Tell me which next step you prefer.
