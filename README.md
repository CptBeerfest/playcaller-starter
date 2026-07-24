# PlayCaller Starter

A minimal Next.js app that shows what [PlayCaller](https://playcallerapp.com) — an AI-native sports data API covering 9 sports and 84 endpoints — looks like in a real app. One page, server-rendered, three live calls: NFL games, standings, and high-severity injury signals.

Runs entirely on a **free Developer Sandbox key** — no credit card, no ML tier required.

## Quickstart

```bash
git clone https://github.com/CptBeerfest/playcaller-starter.git
cd playcaller-starter
npm install
cp .env.example .env.local
```

Get a free Sandbox key (no card, 200 req/day, 14-day window) at [playcallerapp.com/developer](https://playcallerapp.com/developer), then paste it into `.env.local`:

```
PLAYCALLER_API_KEY=pc_sbx_your_key_here
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see live NFL games, standings, and injury signals within a couple seconds.

## What this demonstrates

| Panel | SDK call | Endpoint |
|---|---|---|
| Games | `client.nfl.listNflGames({ limit: 6 })` | `GET /v1/nfl/games` |
| Standings | `client.nfl.getNflStandings({})` | `GET /v1/nfl/standings` |
| Signals | `client.intelligence.getIntelligenceNews({ severity: "high", limit: 5 })` | `GET /intelligence/news` |

These are the real, verified method names on `PlaycallerApiClient` (`@playcaller/sdk@^0.3.4`) — earlier docs on the main site referenced a nonexistent `PlayCallerClient` with fabricated method shapes; this repo exists in part to keep a working, runnable reference so that drift gets caught. `app/page.tsx` declares its own small response interfaces (`NflGame`, `NflStanding`, `Signal`) instead of importing the SDK's generated `PlaycallerApi.*Response.Data.Item` types — the SDK's runtime calls work correctly, but a Fern/tsup dts-bundling issue currently drops the nested `Data.Item` shape when re-exported through the flattened namespace. Tracked in the main repo's `sdks/CLAUDE.md`.

All three are available on every tier, including the free Sandbox. The full API also ships a validated ML intelligence layer (confidence scores, heat signals, `/v1/feed`) — those require a paid tier since they're backed by real walk-forward-validated models, not included here since this starter is meant to work for anyone with a free key. See the [full endpoint reference](https://playcallerapp.com/developer/docs.html) for everything else: MLB, NBA, NHL, CFB, soccer, tennis, golf, UFC, and the [MCP server](https://playcallerapp.com/developer/docs.html#mcp) for wiring PlayCaller into Claude Desktop or Cursor.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/CptBeerfest/playcaller-starter&env=PLAYCALLER_API_KEY&envDescription=Free%20Sandbox%20key%20from%20playcallerapp.com/developer)

Set `PLAYCALLER_API_KEY` as an environment variable on your host of choice — the app reads it server-side only, never exposed to the client.

## Stack

Next.js (App Router) + TypeScript + [`@playcaller/sdk`](https://www.npmjs.com/package/@playcaller/sdk). No database, no auth, no build step beyond `next build`.

## License

MIT
