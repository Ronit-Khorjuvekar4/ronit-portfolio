# Ronit Khorjuvekar Portfolio

A minimal, production-ready foundation for Ronit Khorjuvekar's personal portfolio.

## Tech stack

- Next.js with the App Router
- React
- TypeScript in strict mode
- Tailwind CSS
- ESLint
- npm

## Getting started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser.

## Available scripts

```bash
npm run dev        # Start the development server
npm run build      # Create a production build
npm run start      # Serve the production build
npm run lint       # Run ESLint
npm run typecheck  # Run the TypeScript compiler without emitting files
```

## Project structure

```text
public/
└── images/
src/
├── app/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── data/
├── lib/
└── types/
```

Imports from `src` can use the `@/*` alias, for example:

```ts
import { something } from "@/lib/something";
```
