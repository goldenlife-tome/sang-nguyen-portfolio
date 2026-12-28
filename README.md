# Sang Nguyen — Personal Portfolio

A static, content-driven portfolio built with Next.js, React, TypeScript, and Tailwind CSS.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```powershell
npm run build
npm run start
```

The production server listens on `http://localhost:3000`.

## Validation

```powershell
npm run typecheck
npm run build
```

Development and production builds use webpack to avoid Windows file-lock errors with the Turbopack cache.
