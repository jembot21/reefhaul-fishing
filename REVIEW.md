# REEFHAUL review record

## V2 revision — browser review rounds

Round 1: inspected all four real Chromium frames. The counted catch and day receipt remained visible and the clipped landscape caption was replaced by a HUD receipt. Frenzy, streak and quota were real and visible, but their first left-hand layout obscured the fisher. Fight tension/stamina/tell were large, but the panel hid the underwater shadow. Index footer pressed against the panel edge. Shop headlines were legible; detailed stats remained necessarily small. Fixed by moving frenzy above the water, quota below the pier and streak to the top right, removing the duplicate catch controls and fight side panels, raising the fight target, reducing the hard light-shaft opacity, and tightening index rows.

Round 2: inspected all four captures again. Fisher, taut line, fish, counted receipt and today's worth now read together. Fight has 84% tension, 36% stamina and a large direction-specific tell, with the splash above the panel. Shop has 2,480 coins and 3/6 islands as headline numbers. Index has 27/48, the complete grid and an enclosed ledger. Remaining issues: streak text crossed foliage; underwater fight shadow too faint. Fixed with a pale streak backing and larger, stronger shadow. Also moved the live non-catch quota away from controls and made staged daily value agree with sold-plus-creel accounting. Re-captured all four final scenes.

V2 systems: 38-second third-catch frenzy (2× bite rate and tier-weighted rarity), capped next-catch streak bonus, once-per-day quota payout, species-specific fight cadence/pull, directional steering, stamina, layered island parallax, depth gradient, light shafts, particles and fish liveries. These are used in ordinary play as well as exhibits. No rival race was added. The art remains stylized Canvas illustration; the full 48-card index still needs small labels. No new external rival-judge result is claimed.

Final V2 evidence: inspected all four final captures after the second fix pass. All four JPEGs remain under 256 KiB, including the detailed index. Nine full browser catches sold for 1,578 coins; quota paid 300, a rod and route were purchased, and all failure/restart/save paths recovered. Added explicit assertions for frenzy wait halving, streak cap/reset, directional tension effects and a once-only contract payout. The whole-species simulation lands all 48 with final gear; 100 reading bots win versus zero random or always-held wins. Starter encounters range 13.7–48.77 seconds depending on weight and behaviour. Some CDP browser launches intermittently failed before game navigation; successful runs had no game exceptions. Static verification confirms offline sources, permissions and two byte-identical dossiers. Vendor files are unchanged.

Commit blocker: the checkout remains on main, but this session mounts .git read-only. The authorized git add/commit attempt failed while creating .git/index.lock, before staging. The V2 working files and screenshots are complete and preserved, but no V2 commit was created. No push or submission occurred.

The owner requested self-review against four priorities: a complete visible fishing loop, depth, feel, and original tropical presentation. The final four images are real 1280×720 headless Chromium renders, not illustrations substituted for gameplay. The deterministic exhibitions use the same renderer, fish data, inventory transactions and UI as play. They never write staged progress to storage.

## Capture / fix round 1

Observed all four captures in full. Cover: large original Sunfoil Coral Comet, fisher, taut line, splash, species banner, coins and creel are visible. Failure: the catch banner covers part of the day-value label. Shop: nine real rods and six routes are visible, but its explanation runs beyond the panel. Index: all 48 species are present, but the ledger and secret hints overflow below the panel. The cover is rainy instead of the intended calm midday.

Fixes: moved the receipt below the catch card, shortened rod rows, compressed the index grid, enlarged the enclosing panel, selected a real calm/noon clock state for the cover, and replaced ellipse-only islands with authored ridges. Re-captured all four scenes.

## Capture / fix round 2

Observed all four captures again. The cover now displays the complete day receipt. Shop rows and the full index ledger stay within their panels. The large hero fish, tension meter and scene palette remain clear. Remaining gaps: six destinations read as disconnected cards, island scenes repeat the same palms, unknown index shapes are almost invisible against the panel, and fights take 37–53 seconds on starter gear.

Fixes: connected the route chart with a dashed sailing path and six original island emblems; added island-specific kites, wrecks, mangrove roots, coral and volcanic peaks; brightened unknown silhouettes; made rod upgrades physically change cast landing depth; added an inspectable creel; corrected high-tension advice; shortened fights with weight-dependent duration; added a landing rise/settle and scale pop. Re-captured all four scenes again.

## Final capture review

Observed the final four full-size images. Cover: water, line attached to fish, fisher, fish count, weight/value and today's total all visible; midday turquoise is distinct from the rival themes. Fight: rainy Kitebreak palette, bobber/splash, underwater silhouettes, large green/red meter, 84% tension and SURGE warning. Shop: all nine rods, equipped state, luck/reel/weight stats, prices, six connected destinations, three locked routes, bait and sell action visible. Index: all 48 cards, seven tier labels, 27 discovered species, best weights, sold/lifetime totals and exact secret hints.

Limits: this is stylized 2D illustration, not 3D. The thumbnail index naturally has small text; its large 27/48 total and fish colors communicate the collection, while the cover carries the complete fishing proof. Islands share the pier/habitat layout and differentiate by palettes, landmarks, prices and species ecology. No independent human listening pass or physical phone test was available.

## Play and logic evidence

- Chromium CDP dispatched real Enter/Space events to start and cast, then the explicit debug surface exercised nine complete read-the-fish encounters.
- Sold nine fish for 1,018 coins, bought the Citrus Whip, purchased a new route, and checked persistent data.
- Tested early nibble spooking, missed bite, snapped line, slack escape, day end and next-day recovery.
- Tested every secret gate at 5-second intervals across three days: 864 condition checks.
- All 48 species at maximum weight are landable with the final rod.
- Starter commons take about 14–17 seconds; the heaviest first-island epic takes 41 seconds on an undersized starter rod.
- Across 100 first-island encounters, the reading controller landed 100, random mashing landed zero, and continuous holding landed zero.
- Final-rod fights at maximum species weights take approximately 6–14 seconds.
- Browser exceptions and four-screen viewport overflow assertions passed.
- Packaging verification checks each JPEG, offline source references, syntax, permissions and byte-identical dossier generation from two independent output folders.

Human review still matters for sound balance, long-session progression pacing and taste. No push, deployment or bounty submission was performed.

