# Arcane Tactical Crest — Unified AAA Android UI System & Target Guide

> **Art direction:** Cohesive dark-sapphire tactical RPG aesthetic (**"Arcane Tactical Crest"**) — deep midnight-sapphire atmospheric backdrops, sculpted navy-slate cards with warm gilded hairline borders (`#e5c176` at low–medium opacity), crisp inner top specular highlights, beveled diamond corner motifs, and strict visual restraint.
> **Implementation strategy:** Modular scalable **9-slice SVG/CSS kit** (`style-crest.css`) — reusable ornate gilded borders, diamond corners, winged crest banners, sculpted beveled gold/slate button skins, and gilded portrait sockets rendered via inline crisp SVG/CSS so **every asset scales cleanly across `360×640`, `390×740`, `412×915` (20:9), and desktop** with zero letterboxing, zero hitbox drift, and zero raster weight.
> **Quota transparency:** 12 full AAA visual target PNGs (`01-title.png` – `12-battle-result.png`) were generated via `generate_image`. Screens `13-levelup.png` – `22-profile.png` (plus `14b-item-shop-bought.png`) hit the `gemini-nano-banana-3` quota limit (~4.5h cooldown), so their design specifications are documented below following the exact same **Arcane Tactical Crest** visual language.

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

## Generated AAA Target Images (12/23)

1. **`01-title.png`** — Deep spotlight backdrop behind the hex pedestal, clean `Lv. 1` + separated crown/chest bar, redundant `"Tap Play..."` hint quieted, beveled gold `▶ PLAY`, thicker Daily Quests progress track + `0/3` pill, discrete `v1.24` cleanly tucked above the Android bottom gesture bar.
2. **`02-menu-settings.png`** — Grounded gilded bottom sheet grouping **Play & Account** rows cleanly above a **Settings** 2×2 tactile grid with real ON/OFF pill switches (removing the misleading `→` arrow on `Haptics`), subtle `Balance stats` footer link beside `Super Rogues · v1.24`.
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

---

## Remaining Screens — Design Specifications (Same System, Quota Hit)

13. **`13-levelup.png`** — Clean portrait frame (no stray confetti), right chevrons on the 2 power choice cards, **both** active `Lv 2` Power Path pills styled equally with warm-gold active borders (no misleading cyan outline favoring the left option).
14. **`14-item-shop.png` & `14b-item-shop-bought.png`** — Rarity left-accent bars + soft radial icon glow, clean frosted footer with zero stray purple glow bleed behind `New` / `Continue →`. `#toast` (`Auto-equip put on your new gear`) restyled as a compact dark-emerald gilded pill docked safely beneath `#top` so `SOLD` stamps and shop cards stay 100% unobstructed.
15. **`15-event-altar.png`** — Top-docked compact `#toast` keeps `Uncommon` pill and altar crest 100% visible; sculpted crimson risk pills, consistent subtle chevrons on interactive option cards, non-occluding tutorial hint.
16. **`16-gear-up.png`** — **Single yellow CTA rule**: when an equip/swap card is open, `Swap for ...` stays gold while `Done` switches to secondary slate (when closed, `Done` is gold). Crisp micro-labels (`DEF`, `SPD`, `RNG`) on secondary stats, filled portrait frame, no cyan focus ring on `Auto-equip` or bag tiles, cleaner bag sublabels.
17. **`17-gauntlet-gate.png`** — Enriched glowing tower crest, spaced 3×2 champion squad portraits with gilded border, clearly styled `#tname` input with edit cue (`Your name on the ladder`), non-occluding tutorial tip.
18. **`18-postrun-league.png`** — Single authoritative `LP` readout on the progress bar (removed duplicate `0/100 LP`), clean balanced framing on the Gauntlet hint (no random cyan left stripe), `.gtip` placed cleanly outside the Win Streak pill.
19. **`19-postrun-xp.png`** — Rebalanced full-width top XP card (header row + symmetric 2×2 breakdown chip grid — zero empty left void), centered loot cards under chest, `.gtip` repositioned strictly above bottom `Home` / `Play again` buttons.
20. **`20-crown-shop.png`** — Sleek gilded active tab pill (no cyan ring), higher-contrast readable disabled price pills (`👑 50`, `👑 100`), compact framed new-account note, sculpted tinted perk icon badges.
21. **`21-ladder.png`** — Clean active tab pill (no cyan ring), removed dotted underline box artifact on `.plink`, tightened Player tab vertical rhythm + compact XP legend grid so **all `LEAGUES` badges render cleanly unclipped** at `390×740` and `360×640`.
22. **`22-profile.png`** — Compact side-by-side `Change picture` + `Pick a taunt` row, inline compact empty `Best win rate`, tightened King's View & stats rhythm so **zero clipping** occurs on the bottom `👑 Crown Shop` button at `390×740` and `360×640`.
