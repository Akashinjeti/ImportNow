# Contributing to ImportNow Web

Thank you for your interest in contributing to this project! Follow the guidelines below to keep the codebase clean, modular, and easy to maintain.

## Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0` (or `bun`)

## Getting Started

1. Fork the repository and clone your fork locally.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment template if needed:
   ```bash
   cp .env.example .env
   ```
4. Start the local development server on port `3000`:
   ```bash
   npm run dev
   ```

## Workflow & Pull Requests

1. Create a descriptive feature or bugfix branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep changes focused and modular:
   - Domain data lives in `src/data/`
   - Reusable UI components live in `src/components/`
   - Three.js scenes, shaders, and procedural textures live in `src/scenes/`
   - Route-level views live in `src/pages/`
   - Pure utilities and tests live in `src/utils/`
3. Verify your changes pass typechecking, tests, and production build before opening a PR:
   ```bash
   npm run lint
   npm test
   npm run build
   ```
4. Open a Pull Request using the PR template and include screenshots or recordings for any UI or 3D scene changes.

## Code Style

- Use strict TypeScript with explicit interfaces for shared data structures.
- Use Tailwind CSS utility classes rather than inline style objects where possible.
- Keep Three.js geometries, materials, and textures properly disposed on component unmount to prevent WebGL memory leaks.
- Use crisp inline SVG flags for China and India instead of OS-dependent Unicode emojis.
