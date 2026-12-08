# Hackathon Portfolio

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![React Router](https://img.shields.io/badge/React_Router-v6-CA4245?logo=react-router&logoColor=white)](https://reactrouter.com/)
[![Deployment](https://img.shields.io/badge/Hosted_on-GitHub_Pages-222222?logo=github)](https://www.marekk3301.pl/)
[![License](https://img.shields.io/badge/License-Private-lightgrey.svg)]()

> Interactive portfolio showcasing hackathon projects, awards, certificates, and media galleries.

🔗 **Live Website:** [marekk3301.pl](https://www.marekk3301.pl/)

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Key Features](#-key-features)
- [Architecture & Directory Structure](#-architecture--directory-structure)
- [Data Schema (`hackathons.json`)](#-data-schema-hackathonsjson)
- [Adding a New Hackathon Project](#-adding-a-new-hackathon-project)
- [Component Breakdown](#-component-breakdown)
- [Styling & Design System](#-styling--design-system)
- [Getting Started & Local Development](#-getting-started--local-development)
- [Build & Deployment](#-build--deployment)

---

## 🌟 Overview

This web application serves as a comprehensive portfolio cataloging my hackathon achievements, prototypes, multimedia presentations, and collaborative experiments.

---

## 🛠 Tech Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | [React 18](https://react.dev/) (`^18.3.1`) | UI component library with Hooks and StrictMode |
| **Routing** | [React Router DOM v6](https://reactrouter.com/) (`^6.26.0`) | Client-side routing with `HashRouter` for GitHub Pages compatibility |
| **Styling** | Pure CSS3 / Modular CSS | CSS Grid, Flexbox, custom chromatic aberration glitch filters, Google Fonts |
| **Typography** | [Outfit](https://fonts.google.com/specimen/Outfit) | Modern geometric sans-serif loaded via Google Fonts |
| **Testing** | [Jest](https://jestjs.io/) & [React Testing Library](https://testing-library.com/) | Unit and component testing suite |
| **Deployment** | [`gh-pages`](https://www.npmjs.com/package/gh-pages) | Automated static site deployment to GitHub Pages |

---

## ✨ Key Features

- **Cyberpunk / Glitch Aesthetic:** Custom CSS chromatic aberration drop shadows, glowing text, dark mode canvas, and retro UI navigation controls.
- **Dynamic Project Grid (`/`):** Masked scrolling grid of interactive project icons with hover glitch effects and direct routing.
- **Multi-Modal Solution Previews:**
  - Embedded YouTube video players with custom styling
  - Direct HTML5 video playback
  - Static solution imagery
- **Award Badges & Certificate Verification:**
  - Dynamic vector trophy/medal badges for 1st, 2nd, 3rd place, Community, and Special awards
  - Direct links to official PDF certificates and diplomas hosted in the asset gallery
- **Interactive Lightbox Media Gallery:**
  - Grid layout of hackathon event photos and project captures
  - Single-click fullscreen lightbox image viewer
- **Expandable Project Overviews:** Truncated text with CSS `-webkit-line-clamp` and click-to-toggle full description.
- **Zero-Backend Architecture:** 100% client-rendered and powered by a structured JSON dataset (`src/assets/hackathons.json`), allowing instant updates without backend maintenance.
- **Responsive Layout:** Mobile-first layout with desktop optimization via CSS Grid (`@media (min-width: 1024px)`).

---

## 📂 Architecture & Directory Structure

```text
portfolio/
├── public/                     # Static assets served directly
│   ├── CNAME                   # Custom domain mapping (marekk3301.pl)
│   ├── cicada.ico              # Custom favicon
│   ├── index.html              # HTML template entrypoint
│   └── assets/                 # Media served by the site
│       ├── hackathon_galleries/      # Per-project media galleries & videos (<event_id>/)
│       ├── hackathon_project_icons/  # Icons rendered in the hackathon project grid
│       ├── event_logos/        # Hackathon event logos (.png, .jpg, .svg)
│       ├── awards/             # Award certificates & diplomas (.pdf)
│       ├── craft_tools/        # Tool icons for the Craft Hackathon page
│       ├── odyssey/            # Odyssey of the Mind media, one folder per season end year (2016/ = 2015/16)
│       └── others/             # Unsorted media
├── src/
│   ├── assets/                 # Structured data
│   │   ├── hackathons.json     # Hackathon projects
│   │   ├── odyssey.json        # Odyssey of the Mind seasons
│   │   └── odysseyPlaceholders.js  # Placeholder content + field reference for Odyssey pages
│   ├── assetPaths.js           # URL helpers for everything in public/assets
│   ├── components/             # Reusable UI components (odyssey/ holds the Odyssey page parts)
│   ├── css/                    # Stylesheets (Index.css = shared theme for Landing & Odyssey)
│   ├── routes/                 # Top-level route views
│   │   ├── HackathonProjectList.jsx  # Hackathon project grid (/)
│   │   ├── HackathonProject.jsx      # Hackathon project page (/project/:id)
│   │   ├── Landing.jsx         # Personal landing hub (/main)
│   │   ├── OdysseyList.jsx     # Odyssey of the Mind seasons (/odyssey)
│   │   ├── OdysseyProject.jsx  # Odyssey season page (/odyssey/:id)
│   │   ├── CraftHackathon.jsx  # Craft Hackathon event page (/craft)
│   │   └── WorkshopBoard.jsx   # Workshop inspirations board (/craft/board)
│   ├── App.css                 # Global application styles, variables, typography
│   ├── App.js                  # Route declarations
│   ├── index.css               # Reset styles & chromatic aberration glitch utilities
│   └── index.js                # React DOM root entrypoint with HashRouter
├── package.json                # Project dependencies and npm scripts
└── README.md                   # Technical documentation
```

---

## 🗄 Data Schema (`hackathons.json`)

All project content is driven by `src/assets/hackathons.json`. Each entry adheres to the following structure:

```json
{
  "id": 1,
  "name": "Project Name",
  "icon": "icon_filename.svg", // Should be placed in /public/assets/hackathon_project_icons
  "solution": "https://www.youtube.com/embed/XXXXXX",
  "solution_display_type": "youtube",
  "description": "Comprehensive narrative explaining the problem, solution, tech stack, and experience.",
  "event": {
    "logo": "event_logo.png",
    "name": "Hackathon Name",
    "type": "programming",
    "date": "DD-MM-YYYY",
    "location": "City, Country or Online",
    "duration": 24,
    "awards": [1, "special"],
    "certificate": "certificate_file.pdf" // Should be placed in /public/assets/awards
  },
  "team": "Teammate One, Teammate Two, ...",
  "gallery": "gallery_folder_name", // Folder in /public/assets/hackathon_galleries; photos load automatically
  "links": {
    "GitHub": "https://github.com/...",
    "Devpost": "https://devpost.com/...",
    "Event Website": "https://..."
  }
}
```

### Field Definitions

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `number` | Unique identifier matching the URL parameter `#/project/:id`. |
| `name` | `string` | Title of the hackathon project. |
| `icon` | `string` | Filename inside `public/assets/hackathon_project_icons/` (defaults to `generic.svg` if empty). |
| `solution` | `string` | URL or relative path to solution media. Supports YouTube embed URLs, relative video paths, or image URLs. |
| `solution_display_type` | `string` | Display modality: `"youtube"` \| `"video"` \| `"image"` \| `"none"`. |
| `description` | `string` | Full textual description of the project and hackathon story. |
| `event.logo` | `string` | Logo filename inside `public/assets/event_logos/`. |
| `event.name` | `string` | Name of the hackathon event. |
| `event.type` | `string` | Event category (e.g., `programming`, `gamedev`, `musicjam`, etc.). |
| `event.date` | `string` | Event date in `DD-MM-YYYY` format (automatically formatted with dots). |
| `event.location` | `string` | Venue / city or `"Online"`. |
| `event.duration` | `number` | Hackathon length in hours (e.g., `24`, `48`). |
| `event.awards` | `array` | Array of placement badges: `1`, `2`, `3`, `"special"`, `"community"`, `"trophy"`. |
| `event.certificate` | `string` | Certificate PDF filename inside `public/assets/awards/` (or `""` if none). |
| `team` | `string` | Comma-separated list of teammates (Marek Kudła is appended automatically). |
| `gallery` | `string` \| `array` | Folder name in `public/assets/hackathon_galleries/`: every photo named `<folder>-<number>.jpg/png/webp/gif/avif` is shown, in number order. Files named any other way (e.g. `_<folder>-9.jpg`) are skipped. Or an array `[folder, "a.jpg", "b.jpg"]` to list exact files, or `[]` for no gallery. |
| `links` | `object` | Key-value dictionary of link labels and destination URLs. |

---

## ➕ Adding a New Hackathon Project

To add a new project to the portfolio:

1. **Add Static Media Assets:**
   - Place project icon in `public/assets/hackathon_project_icons/<icon_name>.svg` (or `.png`).
   - Place event logo in `public/assets/event_logos/<logo_name>.png`.
   - Place any certificates in `public/assets/awards/<cert_name>.pdf`.
   - Create a directory `public/assets/hackathon_galleries/<project_folder>/` and add gallery photos named `<project_folder>-1.jpg`, `<project_folder>-2.jpg`, … `scripts/galleries.js` indexes them into `src/assets/galleryIndex.json` (generated, not committed) before `npm start` and `npm run build`; restart `npm start` after adding photos.
2. **Update Dataset:**
   - Open `src/assets/hackathons.json`.
   - Append a new JSON entry with an incremented `id` following the schema above.
3. **Verify Locally:**
   - Run `npm start` and verify the icon appears on the main grid and all links/modals work properly.

---

## 🧩 Component Breakdown

```mermaid
graph TD
    App[App.js] --> Router{React Router}
    Router -->|/| HackathonProjectList[HackathonProjectList.jsx]
    Router -->|/project/:id| HackathonProject[HackathonProject.jsx]
    Router -->|/main| Landing[Landing.jsx]
    Router -->|/craft| CraftHackathon[CraftHackathon.jsx]

    Router -->|/odyssey| OdysseyList[OdysseyList.jsx]
    Router -->|/odyssey/:id| OdysseyProject[OdysseyProject.jsx]

    HackathonProject --> Topbar[Topbar.jsx]
    HackathonProject --> MediaFrame[MediaFrame.jsx]
    HackathonProject --> Award[Award.jsx]
    HackathonProject --> Gallery[Gallery.jsx]
    Gallery --> FullscreenImage[FullscreenImage.jsx]
    OdysseyList --> Topbar
    OdysseyProject --> Topbar
```

- **`App.js`**: Top-level route definitions (`/`, `/project/:id`, `/main`, `/craft`). Includes an optional `desktopLock` flag to toggle under-construction states.
- **`HackathonProjectList.jsx`**: Renders the dynamic icon matrix by iterating through `hackathons.json`.
- **`HackathonProject.jsx`**: Dynamically matches `:id` with `hackathons.json` to hydrate the detailed view.
- **`CraftHackathon.jsx`**: Dedicated invite & information landing page for the upcoming 12.09.2026 Craft Hackathon with interactive tool arsenal hover cards, timeline, FAQs, and RSVP.
- **`Topbar.jsx`**: Esc key button and breadcrumbs for the sub-pages; pressing Escape goes back.
- **`MediaFrame.jsx`**: Shows the project's result as an `<iframe>` (YouTube), `<video>` (local MP4) or `<img>`.
- **`Award.jsx`**: Inline SVG badges for podium placements (`1`, `2`, `3`), special and community awards, drawn in the current text colour so they follow the theme. Any other value is shown as text.
- **`Gallery.jsx` & `FullscreenImage.jsx`**: Square thumbnail grid with a fullscreen photo overlay (click, Escape or the browser's Back button closes it).
- **`useIndexTheme.js`**: Dark / light theme shared by the Landing, Odyssey and hackathon pages, stored in `localStorage`; dark is the default.

---

## 🎨 Styling & Design System

### Chromatic Aberration / Glitch Effect
The signature visual style is achieved with native CSS drop-shadow filters simulating dual RGB split (orange and blue shifts):

```css
.glitch {
  filter: blur(0.5px) drop-shadow(-2px 0 2px rgba(238, 107, 37, 45%)) 
                      drop-shadow(2px 0 2px rgba(34, 101, 203, 85%));
}

.glitch_no_blur {
  filter: drop-shadow(-2px 0 2px rgba(238, 107, 37, 35%)) 
          drop-shadow(2px 0 2px rgba(34, 101, 203, 75%));
}
```

### Responsive Design
- **Project list**: compact 3-column icon grid on mobile, auto-fitting grid (`repeat(auto-fit, minmax(90px, 1fr))`) from 1024px.
- **Project page**: same layout as the Odyssey pages (shared styles in `Index.css`): a hero with the description, facts and team next to the project's media, then links and the gallery. Below 860px everything stacks in one column.

---

## 💻 Getting Started & Local Development

### Prerequisites

- **Node.js** (v16.x or higher recommended)
- **npm** (v8.x or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/marekk3301/portfolio.git
   cd portfolio
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Build & Deployment

### Production Build

To build the project for production:

```bash
npm run build
```

This compiles optimized, minified bundles into the `build/` directory.

### Deployment to GitHub Pages

The repository is configured with `gh-pages` for automated deployment to the `gh-pages` branch:

```bash
npm run deploy
```

> **Note:** The project uses `HashRouter` (`/#/project/1`) and a root `CNAME` file pointing to `marekk3301.pl` to ensure clean client-side routing on static hosting environments without server-side redirect configuration.

---

## 👨‍💻 Author

**Marek Kudła**
- Website: [marekk3301.pl](https://www.marekk3301.pl/)
- GitHub: [@marekk3301](https://github.com/marekk3301)
