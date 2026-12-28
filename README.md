# MAFIA.KG

Telegram Mini App frontend for the MAFIA.KG project.

## Stack
- React + TypeScript + Vite
- Telegram Web Apps SDK
- Cloudflare Pages frontend
- Cloudflare Worker API: `https://mafia-kg-api.timon19991404.workers.dev`

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deploy
The repository is connected to Cloudflare Pages. Push/commit changes to the production branch (`main`) and Pages will build using `npm run build`, output directory `dist`.

## Telegram setup
The Telegram Web Apps SDK is loaded in `index.html`. The bot's menu button should open:
`https://mafia-kg.pages.dev`

## Current MVP status
- Premium black/gold bilingual (Kyrgyz/Russian) interface.
- Telegram Mini App `initData` is sent to the Worker for server-side validation.
- Profile sign-in uses `POST /api/auth/telegram`.
- Matchmaking screen is a UI placeholder only. Real 12-player matchmaking, authoritative game engine, voice chat, ranking and payments are not yet implemented.

## Security
Never put `TELEGRAM_BOT_TOKEN` or `SUPABASE_SERVICE_ROLE_KEY` in frontend code. Keep both as Cloudflare Worker secrets.
