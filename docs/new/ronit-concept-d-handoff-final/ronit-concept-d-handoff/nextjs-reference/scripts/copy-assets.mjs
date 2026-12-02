// Copies the approved prototype CSS and the project screenshots into this app, so there is one source of truth.
// Runs automatically before `npm run dev` and `npm run build`. In your real repo, copy them once and delete this script.
import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, '..');
const proto = join(app, '..', 'prototype');

mkdirSync(join(app, 'app', 'styles'), { recursive: true });
for (const f of ['concept-d.css', 'concept-d-work.css']) cpSync(join(proto, 'css', f), join(app, 'app', 'styles', f));

mkdirSync(join(app, 'public', 'work'), { recursive: true });
for (const f of readdirSync(join(proto, 'assets', 'work'))) cpSync(join(proto, 'assets', 'work', f), join(app, 'public', 'work', f));

console.log('Copied prototype CSS → app/styles and screenshots → public/work');
