# ChoosePod · PodcastPulse

App to choose a podcast quickly. **Stop scrolling, start listening.**

**Live:** https://choose-pod.vercel.app

Pick a topic and get 5 shows everyone listens to plus 5 rising ones worth catching early, in English, Hebrew or Russian. Then just the 3 episodes to start with.

## What makes it different

- **Honest data.** No invented listener counts. "Popular" means a real position in the Apple Podcasts chart of the topic's genre in that language's country (US, Israel, Russia). "Emerging" means a young, live show (≤ 40 episodes, new episode within 180 days), not just "less popular".
- **Interface language ≠ content language.** A Hebrew interface can still recommend English shows, and the other way round.
- **Full RTL.** In Hebrew the whole layout mirrors: text, arrows, even the hard neo-brutalist shadows and tilts.

## How the catalog is built

`npm run catalog` writes `data/catalog.json`, a nightly snapshot (refreshed by GitHub Actions):

1. Apple genre charts per country (us / il / ru) and Apple Search per topic.
2. Apple Lookup for episode counts and last-episode dates.
3. The first few KB of each show's RSS feed for its language tag, `itunes:type` (serial or episodic) and description.
4. Ranking rules in `src/lib/catalog/rank.ts`, covered by unit tests.

The site reads the snapshot instead of calling APIs on every click, so pages are static and instant. No API keys are needed.

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · next-intl 4 · Node's built-in test runner.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run catalog    # rebuild data/catalog.json (about 18–20 minutes)
```

## Deploy

Vercel, zero config: import the GitHub repository, keep the defaults. No secrets are needed.
Every push to `main` (including the nightly catalog commit) redeploys the site.
`NEXT_PUBLIC_SITE_URL` is optional: set it once a custom domain is attached, so links and previews use it.

## Status

Work in progress. Plan, decisions and progress are in [docs/PLAN.md](docs/PLAN.md).
