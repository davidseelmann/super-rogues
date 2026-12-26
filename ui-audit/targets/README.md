# Arcane Tactical Crest — Unified AAA Android UI System & Target Guide

> **Art direction:** Cohesive dark-sapphire tactical RPG aesthetic (**"Arcane Tactical Crest"**) — deep midnight-sapphire atmospheric backdrops, sculpted navy-slate cards with warm gilded hairline borders (`#e5c176` at low–medium opacity), crisp inner top specular highlights, beveled diamond corner motifs, and strict visual restraint.
> **Implementation strategy:** Modular scalable **9-slice SVG/CSS kit** (`style-crest.css`) — reusable ornate gilded borders, diamond corners, winged crest banners, sculpted beveled gold/slate button skins, and gilded portrait sockets rendered via inline crisp SVG/CSS so **every asset scales cleanly across `360×640`, `390×740`, `412×915` (20:9), and desktop** with zero letterboxing, zero hitbox drift, and zero raster weight.
> **Complete target set:** All **23/23** full AAA visual target PNGs (`01-title.png` – `22-profile.png`, including `14b-item-shop-bought.png`) were generated via `generate_image` in exact 1:1 filename parity with `ui-audit/before/`.
> **Full Sliced WebP UI Kit (`v1.29`):** `art/ui/` holds 33 lightweight reusable WebP assets (~231 KB total): painted logo crest, winged gold banner, diamond victory crest, bronze tier shield, golden level shield, gauntlet tower, treasure chest, altar/fairy/bounty medallions, arcane backdrop, 9-slice gold/slate/bronze/crimson/arcane buttons, ornate gilded/crimson/arcane/notched card frames, arena border, portrait & loot tile frames, compass-star icon socket rings, OR/top-bar medallions, and pointed day/section ribbons — all layered cleanly over live HTML/CSS controls plus the painted mystical forest glade / boss arena on mobile.

---

## Core Design Tokens

| Token | Value | Usage |
|---|---|---|
| Backdrop Deep | `#080d1a` → `#131d38` | Full-bleed atmospheric radial vignette |
| Panel Surface | `#10172b` → `#192441` | Cards, sheets, HUD strips |
| Gilded Hairline | `rgba(229, 193, 118, 0.34)` | Primary card/modal trim, corner diamonds |
| Gilded Bright | `#f5c84c` → `#d98d0b` | **Strictly reserved** for the ONE primary CTA per screen + key rewards (`AGENTS.md`) |
| Primary CTA Ink | `#1a1104` | Crisp high-contrast label on gold CTAs |
| Secondary CTA | `#1a2644` → `#10182d` | Slate-sapphire sculpted buttons & nav controls |
| Emerald / Ready | `#28c97e` | Buffs, active Ward shield, unlocked/ready chips |
| Crimson / Danger | `#e5485d` | Elite threats, broken Ward, risk warnings, LIVE dot |
| Arcane / Epic | `#9b6bff` | Optional challenges, Random (+2 Gold), epic rarity |
| Focus Rings | Warm gold `:focus-visible` only | Zero stray cyan outlines on mobile touch controls |

---

## Generated AAA Target Images (23/23)

1. **`01-title.png`** — Deep spotlight backdrop behind the hex pedestal, clean `Lv. 1` + separated crown/chest bar, redundant `"Tap Play..."` hint quieted, beveled gold `▶ PLAY`, thicker Daily Quests progress track + `0/3` pill, discrete `v1.29` cleanly tucked above the Android bottom gesture bar.
2. **`02-menu-settings.png`** — Grounded gilded bottom sheet grouping **Play & Account** rows cleanly above a **Settings** 2×2 tactile grid with real ON/OFF pill switches (removing the misleading `→` arrow on `Haptics`), subtle `Balance stats` footer link beside `Super Rogues · v1.29`.
3. **`03-quests.png`** — Connected 7-day milestone streak track (highlighting next day + golden chest on Day 7), high-contrast thick quest progress bars with tinted XP/crown pills, refined sapphire `Today's Challenge` card + beveled gold `Play Daily` CTA.
4. **`04-heroes-roster.png`** — Gilded active `Tank` filter pill (no cyan ring), `15/51 unlocked` header pill, sculpted class-tinted hero frames, and **fixed locked cards**: `🔒 Lv X` badge centered neatly inside the frosted silhouette box with zero collision over `??? / Locked`.
5. **`05-hero-draft.png`** — Soft top dark scrim behind `① Hero ② Fight!` and `Pick your first hero` over the stained-glass backdrop, confetti clear of hero faces, crisp `HP`/`ATK`/`RNG` stat pills, full single-word roles (`HEALER`, `MAGE`) on collapsed side cards (no `HEALER · R...` truncation).
6. **`06-hero-details.png`** — Gilded bottom sheet with sculpted Mesmer portrait, clean `Controller · Ranged` badge, crisp `Dreamspiral` card, interactive chevrons on Lv 2–5 power choices, and info-styled preview prompt at bottom.
7. **`07-map-path.png`** — Clean map node labels without redundant `(?)`, gilded/crimson `Medium Fight` vs `Hard Fight` cards with centered `OR` medallion, subtle top-bar Ward shield (no cyan ring), and a framed `Relics` micro-tray inside `Squad Dock`.
8. **`08-map-event-tip.png`** — Tutorial tip relocated **above** the choice cards in open map sky so `Fairy Ring`, `Bounty Board`, and the full unclipped `Rare` badge are 100% visible.
9. **`09-deploy-hud.png`** — `"Try moving your hero"` moved into a compact non-occluding banner **above** the hex board so zero heroes/enemies are covered; `FRONT · Tanks & Melee` and `BACK · Ranged & Healers` unclipped and unobstructed above trees; clarified placement pills; sculpted `Start Fight!` CTA.
10. **`10-battle-hud.png`** — Single merged combat header (`Medium Fight · 0:01 · LIVE · 1 foe` + controls) saving vertical space; MVP crown tucked neatly inside portrait corner; clear damage readout on hero cards; compact `ENEMIES` bar filling width cleanly.
11. **`11-battle-paused.png`** — Unmistakable translucent arena pause overlay with sculpted `PAUSED` crest and centered thumb-friendly gold `▶ Resume` CTA; illuminated Resume toggle in header.
12. **`12-battle-result.png`** — Balanced centered layout eliminating bottom dead void; ornate winged `BATTLE WON` crest banner; single clean `HERO PERFORMANCE` & `REWARDS` headings; visible scaled hero performance bars + numbers explaining `MVP`; secondary `Details` + primary gold `Proceed`.
13. **`13-levelup.png`** — Clean Frostbane portrait frame (no stray countdown/confetti), winged `LEVEL UP!` crest banner, right chevrons on the 2 power choice cards, **both** active `Lv 2` Power Path pills styled equally with warm-gold active borders (no cyan glow favoring the left option).
14. **`14-item-shop.png`** — Rarity left-accent bars + glowing circular/rounded icon sockets, crisp coin price pills, clean dark frosted footer with zero stray purple glow bleed behind `New 2` / `Continue →`.
15. **`14b-item-shop-bought.png`** — Unobstructed angled `SOLD` stamp on purchased slot; compact dark-emerald gilded toast (`Auto-equip put on your new gear`) docked cleanly to the right of `Item Shop` with zero overlap on text or stock cards.
16. **`15-event-altar.png`** — Top-docked compact `#toast` leaving the glowing circular altar medallion and `Uncommon` pill 100% unobstructed; sculpted crimson risk pills, subtle right chevron on interactive option cards, clean gilded tutorial tip beneath cards.
17. **`16-gear-up.png`** — **Single yellow CTA rule**: when an equip/swap card is open, `Swap for Blade` stays gold while `Done` switches to secondary slate. Crisp `DEF`/`SPD`/`RNG` micro-labels, filled hero portrait frame, zero cyan focus rings on `Auto-equip` or bag tiles.
18. **`17-gauntlet-gate.png`** — Glowing stone-and-gold tower crest with crown, spaced 3×2 champion squad portraits in gilded card, clearly styled `Your name on the ladder` input with right `✎` edit cue, slate `Skip` + gold `Enter the Gauntlet`.
19. **`18-postrun-league.png`** — Unobstructed `Fights Won · Win streak` summary pill, Bronze Tier shield card, single authoritative `LP` progress bar readout, balanced neutral note box (no cyan left stripe), and `.gtip` anchored cleanly in open space above `Next →`.
20. **`19-postrun-xp.png`** — Symmetric full-width top Account XP card (`LEVEL 2` crest + `+72 XP` header row + symmetric 2×2 breakdown pill grid — zero empty left void), centered glowing chest & loot tiles, slate `Home` + gold `▶ Play again`.
21. **`20-crown-shop.png`** — Gilded active `Perks` tab pill (no cyan ring), framed new-account note, legible disabled slate price pills (`👑 50`, `👑 100`), sculpted tinted perk icon badges.
22. **`21-ladder.png`** — Gilded active `Player` tab pill (no cyan ring), clean plain `Tester King` name (no dark pill box), compact 2-column XP legend grid, and complete unclipped `LEAGUES` cards + tier progress icon strip at bottom.
23. **`22-profile.png`** — Sculpted circular avatar with league shield badge, side-by-side `Change picture` + `Pick a taunt` row, balanced 3×2 stat grid, compact King's View & Ghost summary, and fully unclipped bottom `👑 Crown Shop · 40` button.
