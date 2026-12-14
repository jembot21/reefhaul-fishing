[![Fishing bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg "Make the best fishing game")](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![REEFHAUL rank](https://make.fun/badge/best-fishing-game-20261213-1200/jembot21/reefhaul-fishing/rank.svg "Current rank")](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![REEFHAUL reward](https://make.fun/badge/best-fishing-game-20261213-1200/jembot21/reefhaul-fishing/reward.svg "Bounty reward")](https://make.fun/bounty/best-fishing-game-20261213-1200)

# REEFHAUL — follow the reef

An original tropical fishing expedition with **6 islands, 48 species, 7 rarity tiers, 9 rods, 3 rare mutations, four daily periods and changing weather**. Every fish, sound and scene is drawn or synthesized locally. The static game needs no asset downloads, dependencies or build process.

Run `node serve.ts` with Node 22 or newer and open the loopback preview address. Hold to charge a cast, release in the gold interval, ignore tiny nibbles, and hook the large splash marked **!**. During the fight, reel through rests and ease through runs. Read the anticipation and steer with the displayed direction to lower strain. Sell at the dock, improve your tackle and purchase routes to the outer islands.

The first upgrade costs 90 coins. A day's first contract asks for 900 coins of landed fish value and pays a 300-coin reward. Finish the register by discovering all forty-eight species, including four secrets whose island, time, weather and cast accuracy must align.

## Controls and session rules

| Input | Result |
| :--- | :--- |
| Mouse, touch or Space held/released | Charge/cast; during combat, reel/ease |
| One press on the large **!** | Hook the fish |
| A/D or left/right arrows | Choose a pier structure; hold a direction to steer in combat |
| Number keys 1 through 6 | Purchase or use a sailing route |
| S | Open the tackle shop and sell the basket |
| B or Tab | Open the species register |
| Arrow keys and Enter/Space in menus | Choose and activate a control |
| Escape or P | Pause/resume |
| M | Toggle synthesized audio |
| R | Open the pause panel; finishing the day sells the basket |

Days last six minutes of active play. Dawn, noon, dusk and night each last ninety seconds; calm, breeze and rain rotate every forty seconds. Menus and an unfocused tab stop the clock. The final encounter resolves before the dock receipt. Coins, gear, bait, routes, catches and discoveries persist in localStorage; a new visit restarts the current day's clock.

## Fishing systems

- **Accurate casts:** the 64–86% charge interval reaches selected coral, wreck or weeds. Rods change charge cadence, actual landing distance, luck, retrieval speed and supported weight.
- **Reading bites:** shallow fake dips precede a substantial splash and exclamation. Premature hooks spook the fish; missed windows and lost fights return control cleanly.
- **Species ecology:** every resident has its own habitat, time and weather preference. Matching structure, a reusable lure and conditions multiplies encounter weights. Secret gates remain exact even during frenzy.
- **Four fight personalities:** surgers, divers, circlers and bulldogs have different rest/run durations and force. An eight-tenths-second tell precedes a run. Correct steering reduces surge tension and increases retrieval; wrong steering adds strain. Overloaded rods lengthen the fight. Maximum strain snaps the line; prolonged slack loses the fish.
- **Frenzy and streaks:** every third consecutive landing opens a thirty-eight-second frenzy, halving bite delay and multiplying each tier's encounter weight by 1.8 raised to that tier. The next catch earns 10% more per streak step, capped at 50%. Nibble errors, missed bites and escapes break the chain.
- **Reef King boss:** a bite during frenzy can hook Old Papaya, a patterned legendary with three stamina phases and faster, more frequent surges. During its fight, A/D steers it around coral and wreck hazards in the underwater inset; snag distance changes real line tension.
- **Daily derby and quests:** Nara fishes the same six-minute day on a timed catch schedule; the stronger haul wins a coin purse. Three daily landing goals track your creel, an unbroken catch streak and rare fish, each paying its listed reward once.
- **Contracts:** quotas rise by 450 fish-value coins each day. Landing the target pays one third of the quota exactly once. Selling transfers basket value without counting it twice.
- **Progression:** nine buyable/equippable rods, six permanent island routes and four reusable lure choices. Inspect every fish in the creel before selling the haul.
- **Collection:** seven rarities from Common through Secret; seven body plans; individual pigments, stripes, spots and fins. Sunfoil, Pearlglass and Squallink finishes multiply sale values by 2.5, 3.5 and 5 respectively. The register records counts, best weights and secret clues.
- **Presentation:** turquoise depth washes, layered distant land, shafts and caustic sparkles, a flexing rod and an expressive angler. WebAudio supplies tackle, splashes, birds, waves and rewards. The interface scales with its artboard and supports keyboard use.

## Source ownership

`main.js` coordinates the clock and state transitions. `cast.js`, `bite.js` and `reel-fight.js` handle encounters, with `boss.js` defining the phase-based Reef King. `day-race.js` owns rival and daily quest progress. `contracts.js` owns frenzy, streak and quota rewards. `economy.js` handles inventory and purchases; `species.js` and `islands.js` define the world data. `hud.js`, `screens.js`, `shop.js`, `creel.js` and `fish-index.js` present state. `render-water.js`, `render-fish.js`, `fisher.js` and `render.js` paint separate scene layers. `audio.js`, `input.js`, `save.js` and `rng.js` provide their named services. All twenty-four modules live in `game/src/`.

The `shot` query accepts `cover`, `fight`, `shop` and `index`. These seeded exhibitions use the normal rendering and landing code, freeze the clock and suppress saving. `?debug=1` exposes the real action/step interface for browser regression tests; ordinary play does not expose it.

## Evidence and packaging

`python3 scripts/capture.py v3` starts the preview, photographs the four scenes with Chromium and writes only image outputs. `node scripts/playtest.mjs` sends real keyboard events before testing catches, contracts, frenzy, steering, purchases, recovery, persistence, secret gates and layout bounds. `node scripts/simulate.mjs` compares reading, random and continuous controllers across the catalog. None of these tools reformats or rewrites source.

`python3 scripts/verify.py` checks offline game files, syntax, permissions and image dimensions/size. It runs `main.ts` into two independent temporary output folders and compares dossier bytes. To package manually, use `MAKEFUN_OUTPUT_DIR=/tmp/reefhaul-output node main.ts`. The kit writer in `vendor/makefun-game.ts` is unchanged. See `REVIEW.md` for visual evidence and limits. No tool in this project pushes or submits the bounty entry.
