# Set & Effect Sheets: Kundala Valley Railway (`SETS.md`)

## Part 1. Set Sheets (Zones A–F)

| Set | Shots | Place, Time, Weather | Story Props (5-layer dressing) | Traces & Weather | Lights & Signs | Far Layers & Scatter |
|---|---|---|---|---|---|---|
| **Zone A: Munnar Tea Valley** | S1–S2 | Present day, misty golden dawn | Terraced tea bushes, rusted half-buried single rail, mossy sleepers, milestone post, two tea pluckers w/ koodai baskets | Bent rail, moss & soil creeping over timber sleepers, morning valley mist | Dawn sun (`#FFDCA8`), milestone `MUNNAR - TOP STATION 35 KM` | Western Ghats ridges, shola trees, 2,600 grass tufts, 2,200 scatter stones |
| **Zone B: 1902 Cart Road & Monorail** | S3–S6 | 1902, crisp bright morning | Timber loading shed, K.D.H.P. tea chests, single steel rail, red-laterite road, Ewing wagon, yoked Zebu bullocks | Wheel ruts in laterite dirt road, dusty shoulder | Midday sun + shed lantern (`#FFB868`), sign `KUNDALA VALLEY RAILWAY · 1902` | Tea terraces climbing hill, valley drop-off, shola trees, 2,200 pebbles |
| **Zone C: 1908 Steam Gorge** | S7 | 1908, low amber morning | Masonry bridge piers, steel plate girders, 2 ft twin rails, 0-4-2T green/brass locomotive + 2 tea boxcars | Steam & coal smoke plumes drifting downwind, sparkling river water | Low amber sun + brass headlamp (`#FFD588`) | River valley gorge, distant tea ridges, shola shade trees |
| **Zone D: Top Station Cliff** | S8 | 1908–1924, high mountain afternoon | Granite masonry platform, timber A-frame gantry, spinning bull-wheel, twin steel cables, 7 hanging tea cradles | Cable wear, stacked shipping crates | Mountain sun (`#FFF0D4`) | Sheer 85m cliff plunge, distant Kottagudi Tamil Nadu valley floor & hills |
| **Zone E: 1924 Flood Gorge** | S9–S10 | July 1924 ('99 flood), monsoon deluge → misty dawn | Stone abutments, timber-and-steel railway bridge, twin rails, churning muddy river, 42 tumbling boulders | Mudslide tongue scarring hillside, snapped center bridge span, lone bent rail | Storm overcast sky (`#485064`), torrential rain streaks | Mist-shrouded river banks, flooded gorge |
| **Zone F: Heritage Landmarks** | S11 | Present day, golden late afternoon | Pale-yellow Tata Tea office (pitched tile roof, rail gateposts), silver steel truss Aluminium Bridge, weathered Top Station stone pillars | Weathered stone & moss on ruins, asphalt road deck on bridge | Golden sun + verandah lamp, signs `K.D.H.P. REGIONAL OFFICE` & `ALUMINIUM BRIDGE` | Panoramic Western Ghats ridges & misty valleys |

## Part 1b. Effect Sheet

| Event | Word / Time | Cause | Travel | Impact Layers | Where Debris Lands | Slowed? | Sound Layers |
|---|---|---|---|---|---|---|---|
| **Ewing Wheel Roll** | `20.45–38.50s` | Bullock pull | Continuous (`1.62 m/s`) | Small wheel spins 3.1x faster than big road wheel; helical spring flexes | Wheels stay locked to rail top & dirt road | No | Rhythmic wooden cart creak & rail hum |
| **1908 Steam Chuff & Whistle** | `38.50–47.55s` | Piston & crank (`θ = dist/0.4`) | Coupled side rods + 20 rising steam puffs | Steam plumes expand & drift downwind | Dissipates cleanly above valley | No | Rhythmic steam chuffs + dual-chime brass whistle |
| **1924 Landslide & Bridge Collapse** | `T.landslide` (`59.47s`) / `T.washedAway` (`60.87s`) | Saturated hillside collapse | Mudflow tongue + 42 boulders cascade down left slope (`x: 986→1000`) | Center bridge span snaps, tilts & sweeps downstream; decaying camera jolt (`1.8s`) | Boulders settle in muddy riverbed; bent rail remains | No | Monsoon rain bed + deep mudslide rumble + timber/steel crash |

## Part 2. Realism Effects Enabled
- [x] **2. Particles:** 1,400 monsoon rain streaks (S9–S10), 20 volumetric steam puffs (S7), 42 landslide boulders (S9), 16 floodwater foam crests (S9).
- [x] **4. Weight in machines:** Mathematically linked steam coupling rods (`θ = dist/0.4`), Ewing wheel ratios (`ω_small / ω_big = 3.09`), helical suspension flex, articulated 4-leg Zebu bullock walk cycles.
- [x] **7. Glow:** `LightPost` linear half-float bloom (lanterns, headlamp, sun disc, windows).
- [x] **10. Damage that stays:** Washed-out bridge center span & lone bent rail persist cleanly into S10.
- [x] **12. Impact jolt:** Decaying camera shake at `t = 59.5s` when the landslide hits.
- [x] **15. Depth of field:** Enabled on every shot via `LightPost`.
