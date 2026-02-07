# EntArchBot Website

Marketing landing page for **EntArchBot** — an autonomous enterprise architecture and data-flow documentation bot that works 24/7.

## Quick Start

No build step required. Just open `index.html` in a browser:

```bash
# Option 1: Open directly
open index.html

# Option 2: Serve locally (Python)
python3 -m http.server 8000

# Option 3: Serve locally (Node)
npx serve .
```

Then visit `http://localhost:8000`.

## Project Structure

```
EntArchBot/
├── index.html    # Main HTML page
├── styles.css    # All styles (dark theme, responsive, animations)
├── script.js     # Interactive behaviors (scroll reveal, counters, nav)
└── README.md     # This file
```

## Features

- **Dark theme** with indigo/cyan gradient accents
- **Fully responsive** — mobile, tablet, and desktop
- **Scroll-reveal animations** via Intersection Observer
- **Animated terminal** demo in hero section
- **Auto-counting stats** when scrolled into view
- **Interactive architecture diagram** with animated data-flow lines
- **Mobile hamburger nav** with smooth transitions
- **Email capture form** with inline success feedback
- **No dependencies** — pure HTML, CSS, and vanilla JS

## Customization

- Colors and tokens are defined as CSS custom properties in `:root` inside `styles.css`
- Google Fonts (Inter + JetBrains Mono) are loaded via CDN
- All sections are clearly commented for easy editing
