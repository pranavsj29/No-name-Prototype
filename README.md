# No name Prototype

Early-stage prototype for managing the AI model lifecycle: **finetuning**, **distillation**, and **inferencing/deployment**. The frontend dashboard lives in the `web` folder (Angular + NgRx).

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (LTS recommended; tested with Node 22.x / 26.x)
- npm (bundled with Node.js)

Check your versions:

```bash
node -v
npm -v
```

## Project structure

```
web/
├── src/app/
│   ├── core/          # Types, API services, constants
│   ├── store/         # NgRx state (models, finetuning, distillation, inferencing)
│   ├── shared/        # Reusable UI components
│   ├── layout/        # App shell and navigation
│   └── features/      # Finetuning, distillation, inferencing pages
├── public/            # Static assets (favicon)
└── package.json
```

## Setup

1. Clone the repository:

```bash
git clone <repository-url>
cd "No name Prototype"
```

2. Install dependencies:

```bash
cd web
npm install
```

## Run the dashboard

From the `web` directory:

```bash
npm start
```

Then open [http://localhost:4200/](http://localhost:4200/) in your browser.

The app redirects to **Finetuning** by default. Use the sidebar to switch between:

| Route | Page |
|-------|------|
| `/finetuning` | Select a model and provide truth data |
| `/distillation` | Choose teacher and student models |
| `/inferencing` | Deploy a model to Azure or local Docker Compose |

Press `Ctrl+C` in the terminal to stop the dev server.

## Other commands

All commands are run from the `web` directory.

| Command | Description |
|---------|-------------|
| `npm start` | Start the development server on port 4200 |
| `npm run build` | Production build → output in `web/dist/web` |
| `npm run watch` | Development build with file watching |
| `npm test` | Run unit tests (Vitest) |

### Production build and preview

```bash
npm run build
```

Serve the built files locally with any static file server, for example:

```bash
npx serve dist/web
```

## Troubleshooting

**Port 4200 already in use**

```bash
npx ng serve --port 4201
```

**Dependencies out of sync after pulling changes**

```bash
cd web
rm -rf node_modules
npm install
```

**Windows PowerShell:** use `;` instead of `&&` to chain commands:

```powershell
cd web; npm install; npm start
```

## Tech stack

- Angular 21 (standalone components, lazy-loaded routes)
- NgRx Store, Effects, Entity (Redux-style state management)
- TypeScript 5.9

## License

Specify a license when you choose one.
