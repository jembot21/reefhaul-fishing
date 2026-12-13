[![Bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/jembot21/reefhaul-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/jembot21/reefhaul-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# REEFHAUL

A sun-soaked, original fishing expedition. **6 islands · 48 fish · 7 rarity tiers · 9 rods · 3 rare mutations · day & night.**

Hold, aim for gold, and release your cast into turquoise water. Ignore the tiny bobber dips: the big splash and **!** mean a real bite. Hook with one press, then watch the fish. Reel while it rests, ease before the surge, and keep your line in the green. Land a keeper, sell the haul, upgrade your tackle, and follow the reef.

Your first goal is a catch. Your next is the 90-coin Citrus Whip. The long game is all six islands, every species in the Reef Register, and four secret fish whose island, time and weather must align.

## Play

Run `node serve.ts`, then open the local address it prints. Requires Node 22+ and a modern browser. The game is static HTML, CSS and native JavaScript modules: no install, build, libraries, external assets or network services.

| Control | Action |
|---|---|
| Mouse / touch hold, then release | Charge and cast |
| Mouse / Space press at **!** | Hook the real bite |
| Mouse / Space hold, release | Reel, ease |
| A / D or left / right | Choose structure on the pier; steer in fights (hold a direction) |
| 1–6 | Sail to an island; purchase its boat route if affordable |
| S | Dock shop: sell all, equip/buy rods, choose reusable bait |
| B / Tab | Fish index |
| Menu arrow keys, Enter / Space | Navigate and activate menu buttons |
| Escape / P | Pause and resume |
| M | Mute/unmute synthesized sound |
| R | Open pause; choose “finish day” to start the next day |

Six-minute fishing days cycle Dawn → Noon → Dusk → Night. Calm, Breeze and Rain rotate every 40 seconds. Menus pause the fishing clock. An active encounter finishes before the day receipt; unsold fish sell automatically. “Finish day” also sells the creel. Coins, rods, routes, bait, the creel and discovery records save locally; a fresh visit starts a fresh clock on the current day.

## Real systems

- **Reef Frenzy:** every third consecutive catch starts a 38-second window: half the bite wait and a 1.8-per-tier encounter-weight multiplier. It respects secret-fish gates. Nibble mistakes, missed bites and lost fish reset the streak. Each streak step adds 10% to the next catch's value, capped at 50%.
- **Day contract:** land 900 coins of fish value on day one, then 450 more per day. Crossing the quota immediately awards one third of its value in coins, once per day. The catch HUD and day receipt show progress and the reward.
- **Behaviour and steering:** every species is a surger, diver, circler or bulldog with a different rest/run cadence and pull. An 0.8-second anticipation tells you what comes next. A/D held in the indicated direction reduces surge tension and speeds retrieval; steering against it adds strain. Stamina measures remaining retrieval resistance.

- **Casting:** an oscillating charge meter with a 64–86% sweet band. A good cast reaches selected structure. Better rods slow the charge and physically land farther into deep water.
- **Bite reading:** fake nibble ticks and shallow dips precede a large splash, sound and exclamation. Early hooks spook the fish. Missed bites recover cleanly.
- **Fishing ecology:** every species has an island, preferred time, weather and habitat. Matching structure, time, weather and a reusable bait changes its encounter weight. Four secret species require exact conditions and a perfect cast.
- **Fight:** tired, bracing and surge beats; hold/release tension, slack escape and snapped lines. Fish rarity and weight lengthen fights. Rod speed shortens them; weight capacity reduces overload.
- **Economy:** an inspectable creel; sell-all accounting; nine owned/equippable rods with luck, speed, weight, cast and charge stats; six permanent island routes; four reusable bait choices.
- **Fish art:** seven drawn body plans, eight local species per island, individual colors and patterns. Common, Uncommon, Rare, Epic, Legend, Mythic and Secret tiers. Sunfoil (2.5×), Pearlglass (3.5×) and Squallink (5×) mutations recolor the fish and multiply value.
- **Register:** count, best weight, island hints, secret conditions, today's sold total and lifetime earnings.
- **Sound:** gesture-unlocked WebAudio synthesis for cast, splash, nibble, hook, reel, line strain, landing and sale, plus gentle sea/bird ambience. No audio files.
- **Presentation:** original Canvas art, responsive letterboxing, pointer capture, keyboard play, paused blur, and reduced-motion support.

## Source outline

`game/src/main.js` owns the state machine and clock. `cast.js`, `bite.js` and `reel-fight.js` each own one stage of fishing. `species.js` and `islands.js` are the real ecology tables. `economy.js` owns inventory transactions and rod/bait data; `shop.js`, `creel.js`, `fish-index.js` and `screens.js` present them. `render-water.js`, `render-fish.js`, `fisher.js` and `render.js` draw the scene. `hud.js`, `input.js`, `audio.js`, `save.js` and `rng.js` have their named jobs.

`?shot=cover|fight|shop|index&seed=76` stages deterministic exhibits through the real rendering and inventory code. Exhibits never save. `?debug=1` exposes an explicit testing hook; normal play has none.

## Packaging and verification

`MAKEFUN_OUTPUT_DIR=/tmp/reefhaul-output node main.ts` copies the static game and four screenshots, then uses the unchanged vendored make.fun dossier writer. No timestamps or generated randomness enter the dossier.

- `python3 scripts/capture.py final`: starts the local server, renders all four scenes using the installed headless Chromium shell, and encodes 1280×720 JPEGs.
- `node scripts/playtest.mjs`: real keyboard events, full catch/economy loop, failure recovery, persistence, day restart, secret gates and screen bounds.
- `node scripts/simulate.mjs`: skill-versus-mashing simulations across species and gear.
- `python3 scripts/verify.py`: static/offline, image, permission and two-run deterministic packaging checks.

See `REVIEW.md` for the screenshot review rounds and known limits. No push or bounty submission is part of this repository's scripts.

