# Production Brief: The Lost Train of Munnar (v4 Method)

## 0. Standing instructions (always on, every short)

| # | Instruction | Done? | Where it shows |
|---|---|---|---|
| 1 | Objects as close as possible to the originals | [x] | `src/train.tsx`, `src/world.tsx` |
| 2 | Inspiration taken from the web (real references) | [x] | Section 2 below |
| 3 | Built with Python + three.js, time taken (still-review rounds) | [x] | `tools/mix.py`, `colab_render.sh` (5-frame preview gate) |
| 4 | Detailed object renders | [x] | Multi-part Ewing wagon, 3D Zebu bullocks, 0-4-2T steam loco + rods, ropeway, Tata Tea office, Aluminium Bridge |
| 5 | Sky, trees and relevant objects properly rendered | [x] | `nature.ts` SkyDome clouds, terraced tea bushes, `buildTree` shola trees, `makeGrass` |
| 6 | Additional details in the background | [x] | Western Ghats ridges, Kottagudi plains, 2,200+ scatter stones per zone |
| 7 | Depth of field, always | [x] | `LightPost` with `fd` + `ap` on every camera key in `src/cues.ts` |
| 8 | Proper textures on every object | [x] | `src/kvrtex.ts` procedural colour + bump maps on all surfaces |

Extra instructions from the user for this short:
- [x] Use user-supplied Malayalam narration (`trainmoonnar.mp3`).
- [x] Render 5 key preview frames first for review before full render; push to GitHub/Google Colab since Android lacks Chromium.
- [x] Fix previous project issues: accurate character/vehicle placement, wide/drone shots alongside close-ups, no sliding/pasted characters, full 3D color/lighting/atmosphere.

---

## 1. Basics

- **Topic:** History of the Kundala Valley Railway (1902 Ewing bullock monorail → 1908 2 ft steam railway → Kottagudi ropeway → 1924 Great Flood of '99 → modern heritage landmarks)
- **Story type / length:** Historical Mechanism / Mini-Documentary · 76.0 s (2,280 frames @ 30 fps)
- **Era, place, season:** Present day, 1902, 1908, July 1924 · Munnar & Top Station, Kerala / Tamil Nadu border
- **Voice:** User Malayalam narration (`voice/voice.mp3`, aligned in `src/words.json`)
- **Output file:** `KundalaValley_Railway_v1.mp4`

---

## 2. Hero objects: reference research

| Object | References looked at | Real size | Parts to model | Materials & textures (with bump) | Period details | Changed for the story |
|---|---|---|---|---|---|---|
| Ewing System Monorail Wagon & Bullocks | Wikipedia (Ewing System, Kundala Valley Railway), `sriramv.com`, `douglas-self.com` | Small rail wheels 15–30" (modeled 0.44m dia); big road balance wheel 36–60" (modeled 1.36m dia); ~1.65m track-to-wheel gauge | Single steel I-rail on timber sleepers, 2 double-flanged iron wheels, steel spine frame, outrigger beam, helical suspension spring, 14-spoke road wheel, timber deck, K.D.H.P. tea chests, yoked 3D Zebu bullocks | Blued/oiled steel (`rough 0.36, metal 0.85`), weathered timber (`rough 0.88`), laterite earth (`rough 0.92`), stenciled tea chest wood | Double flanges on rail wheel; 95% load on rail, ~5% on road balance wheel | None |
| 1908 0-4-2T Steam Tank Locomotive | Wikipedia archival photo (G.S. Gilles / KVR light railway), British 2 ft gauge industrial tank locomotives | 2 ft (610 mm) gauge (modeled 0.65m), ~5.2m loco length | Red buffer beams, cowcatcher, riveted green boiler & saddle tanks, brass bands & steam dome, copper-capped chimney, headlamp, open cab, 6 spoked wheels, linked coupling rods, 2 tea boxcars | Brunswick green (`rough 0.42, metal 0.45`), polished brass (`rough 0.24, metal 0.92`), black iron, timber planks | Brass boiler trim, copper chimney cap, coupled boxcars | Slightly widened gauge (0.65m) for visual clarity |
| Top Station Ropeway Terminal | `munnarinfo.in`, `thesouthfirst.com`, `explorebees.com` | 5 km drop to Kottagudi (Bottom Station) | Coursed granite plinth, timber A-frame gantry, spinning horizontal bull-wheel sheave, twin steel cables, 7 suspended tea-chest cradles | Coursed granite (`rough 0.90`), timber (`rough 0.88`), steel cable (`rough 0.42, metal 0.76`) | Gravity-assisted aerial cableway descending steep Western Ghats cliff | Valley compressed to 240m drop distance for vertical 9:16 framing |
| Tata Tea Regional Office (Old Munnar Station) | `explorebees.com`, `lonelyplanet.com`, `onmanorama.com` | ~12m × 6.4m single-story colonial building | Stone plinth, pale-yellow stucco walls, steeply pitched red-clay tile gable roof, verandah columns, white-trimmed windows, repurposed iron rail gateposts, sign | Yellow stucco (`rough 0.84`), clay roof tiles (`rough 0.74`), rusted iron rails | Pale-yellow colonial facade, sloped monsoon roof, iron rail gateposts | Simplified window mullions |
| Aluminium (Arulmani) Bridge | `nalapatarchitects.com`, `onmanorama.com` | ~20m single-span river bridge | Stone abutments, asphalt road deck, twin silver-grey riveted Pratt-truss steel girders, overhead portal bracing, bridge sign | Riveted truss steel (`rough 0.42, metal 0.76`), stone (`rough 0.90`) | Early 20th-century steel girder bridge later converted for road traffic | Modeled with classic Pratt-truss overhead bracing |

---

## 3. Sets: sky, trees, background (`SETS.md`)

- **Zone A (S1–S2):** Present-day overgrown Munnar tea valley & ghost rail
- **Zone B (S3–S6):** 1902 Kannan Devan mountain cart road, construction depot & monorail ridge
- **Zone C (S7):** 1908 narrow-gauge river gorge & Mattupetty valley
- **Zone D (S8):** Top Station cliff escarpment overlooking Kottagudi plains
- **Zone E (S9–S10):** 1924 Great Flood of '99 torrential river gorge & landslide mountain
- **Zone F (S11):** Present-day Munnar heritage route (Tata Tea office, Aluminium Bridge, Top Station ruins)

---

## 4. Shot list with camera, DOF & lighting

| # | Time | Words | Camera start → end (pos / look / fov) | `fd` | `ap` | Light source & set-up |
|---|---|---|---|---|---|---|
| 1 | 0.00–5.45s | ഇന്ന് നമ്മൾ... നിങ്ങൾക്കറിയാമോ | Low rail → high sweeping tea-valley drone (`66° → 62°`) | 8.5 → 22 | 8–9 | Golden dawn sun (`dusk`, rim 0.55) |
| 2 | 5.45–10.30s | ആരും അറിയാതെ... കഥയാണിത് | Low rail-skimming track along mossy sleepers & milestone (`64° → 60°`) | 4.5 → 2.2 | 12–14 | Golden dawn sun (`dusk`, rim 0.55) |
| 3 | 10.30–20.45s | 1902-ലാണ്... നിർമ്മിച്ചത് | Medium on planter & workers → wide mountain crane (`64° → 62°`) | 4.8 → 18 | 8.5–12 | 1902 midday sun + shed lantern (`day`, rim 0) |
| 4 | 20.45–28.60s | തുടക്കത്തിൽ... ആയിരുന്നു അത് | Bullock-level tracking → 3/4 aerial drone (`64° → 60°`) | 4.1 → 10 | 8.5–11.5 | 1902 midday sun (`day`, rim 0) |
| 5 | 28.60–36.30s | ബാലൻസ്... ആയിരുന്നു ഇതിന് | Tight low wheel orbit: small rail wheel → big road wheel (`58°`) | 2.1 → 2.5 | 14 | 1902 midday sun (`day`, rim 0) |
| 6 | 36.30–38.50s | അന്ന് പലരും... ചിരിച്ചു | Roadside medium two-shot on laughing villagers (`62° → 56°`) | 3.1 → 2.5 | 14–15 | 1902 midday sun (`day`, rim 0) |
| 7 | 38.50–47.55s | പിന്നീട് 1908-ൽ... പാഞ്ഞു | Low wheel/rod tracking → sweeping drone chase over bridge (`64° → 60°`) | 3.8 → 17 | 8.5–12 | 1908 morning sun + brass headlamp (`dusk`, rim 0.6) |
| 8 | 47.55–53.75s | അവിടെ നിന്ന്... ഇറക്കിയിരുന്നത് | Cliff-edge gantry → high aerial overlooking Kottagudi plains (`66° → 64°`) | 8.5 → 45 | 8–10 | Afternoon mountain sun (`day`, rim 0.15) |
| 9 | 53.75–62.85s | പക്ഷേ 1924-ലെ... ഒലിച്ചുപോയി | Stormy gorge drone + decaying landslide impact jolt (`66° → 64°`) | 12.5 → 16 | 9–10 | Storm overcast + cloud break (`storm`, rim 0.25) |
| 10 | 62.85–65.90s | പിന്നീട് ആ പാത... പുനർനിർമ്മിച്ചില്ല | Quiet misty pull-back past lone bent broken rail (`60° → 62°`) | 4.8 → 8.5 | 11–13 | Overcast dawn mist (`dusk`, rim 0.3) |
| 11 | 65.90–76.00s | ഇന്നും ടാറ്റാ... കഥ പറയുന്നു | 3 landmark reveals (Tata Tea → Aluminium Bridge → Top Station ruins → panoramic drone finale) | 9.5 → 45 | 8–11 | Golden heritage sun + verandah lamp (`dusk`, rim 0.55) |

---

## 5. Still-review log (5-preview gate)

| Round | Frames | Status | Notes |
|---|---|---|---|
| Preview 1 | `95, 710, 960, 1310, 1785` | Pending Colab GPU render | Verify framing, bullock/train/rail contact, wheel close-up, drone depth, flood landslide |
