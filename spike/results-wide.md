# Spike 2: wide topic list (2026-12-19)

Rule: shown in a language if it has 5 popular podcasts there, at least 4 from the Apple chart. Cell = popular / emerging.

| Group | Topic | EN | HE | RU | Languages |
|---|---|---|---|---|---|
| stories | 🔍 true-crime | **5 / 5** | **5 / 2** | **5 / 5** | en he ru |
| stories | 🎞️ documentary | **5 / 5** | **5 / 2** | **5 / 4** | en he ru |
| stories | 📻 fiction | **5 / 5** | 2 / 0 | **5 / 5** | en ru |
| money | 💸 money | **5 / 3** | **5 / 5** | **5 / 5** | en he ru |
| money | 💼 business | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| money | 🚀 entrepreneurship | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| money | 🧭 careers | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| money | 📣 marketing | **5 / 4** | **5 / 5** | **5 / 5** | en he ru |
| science | 🤖 tech-ai | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| science | 🔬 science | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| science | 🪐 space | **5 / 5** | 5 / 0 | **5 / 2** | en ru |
| science | 🌿 nature | **5 / 5** | **5 / 5** | **5 / 4** | en he ru |
| science | 🧠 psychology | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| health | 🧘 wellness | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| health | 💬 mental-health | **5 / 3** | **5 / 5** | **5 / 5** | en he ru |
| health | 🏃 fitness | **5 / 5** | **5 / 4** | **5 / 5** | en he ru |
| health | 🥗 nutrition | **5 / 2** | **5 / 5** | **5 / 5** | en he ru |
| health | 🩺 medicine | **5 / 4** | **5 / 5** | **5 / 5** | en he ru |
| health | 🌱 self-growth | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| family | ❤️ relationships | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| family | 🍼 parenting | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| family | 🧸 kids | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🏛️ history | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 📚 books | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🎬 film-tv | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🎵 music | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🎨 arts | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🍳 food | **5 / 5** | **5 / 5** | **5 / 2** | en he ru |
| culture | 💄 fashion-beauty | **5 / 5** | **5 / 3** | **5 / 5** | en he ru |
| culture | 🤔 philosophy | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🕯️ spirituality | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | ✡️ judaism | **5 / 5** | **5 / 5** | **5 / 2** | en he ru |
| culture | ✈️ travel | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| culture | 🗣️ society | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| news | 📰 news | **5 / 5** | **5 / 5** | **5 / 5** | en he ru |
| news | 🏛 politics | **5 / 5** | **5 / 5** | **5 / 4** | en he ru |
| fun | 😂 comedy | **5 / 4** | **5 / 5** | **5 / 1** | en he ru |
| fun | ⚽ sports | **5 / 1** | **5 / 5** | **5 / 5** | en he ru |
| fun | 🎮 games | **5 / 5** | **5 / 1** | **5 / 5** | en he ru |
| fun | 🗣 languages | **5 / 2** | **5 / 1** | **5 / 1** | en he ru |
| fun | 🚗 cars | **5 / 5** | **5 / 0** | **5 / 4** | en he ru |
| fun | 🪴 home-garden | **5 / 5** | 2 / 0 | **5 / 0** | en ru |

Topics passing: EN 42, HE 39, RU 42 (of 42).

## Findings

- 39 of 42 candidates pass in all three languages; the other 3 fail only in Hebrew:
  fiction (2 popular), space (5, but none from the chart: keyword search pulled in rabbis and a duplicate),
  home-garden (2). They stay available in English and Russian.
- Overlap is tiny: no podcast appears in 3+ topics in any language (unique shows: EN 381, HE 346, RU 359).
- Emerging is thin in a few cells (0–2): space/he, home-garden/ru, cars/he, languages (all), comedy/ru, sports/en, games/he.
  Shown as-is, like before.
- Russian politics is what we feared in spike 1 (opposition and pro-government talk shows side by side).
  With opt-in topics nobody sees it unless they pick it: a product call, not a data one.
- Ran with --cache: Apple responses for the 9 old topics may be from 2026-12-11. Fine for a spike;
  timing of the nightly job must be measured on a fresh run (~42/9 × 4.5 min ≈ 20 min expected).
