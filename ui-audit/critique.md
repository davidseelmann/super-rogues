# Super Rogues — Android Mobile UI/UX Visual Audit (`ui-audit/before/`)

> **Methodology:** Every critique below is written **strictly from rendered Android mobile screenshots** (`390×740` CSS px @ 2× DPR = `780×1480` px, portrait-primary). No layout, CSS, HUD, or JS code was inspected during Phase 1 or Phase 2.
> **Note on cold start / splash screen:** On cold load, the app opens immediately to `01-title.png` with no intermediate splash or loading screen.

---

## Cross-Cutting Systemic Issues Spotted Across Screens

1. **Floating tutorial tips & auto-equip toasts occlude critical UI:** Speech-bubble tips and `"Auto-equip put on your new gear"` banners sit directly on top of hero cards (`08-map-event-tip`), battlefield units (`09-deploy-hud`), shop items (`14b-item-shop-bought`), event titles/crests (`15-event-altar`), stat banners (`18-postrun-league`), and primary bottom buttons (`19-postrun-xp`).
2. **Stray cyan focus rings on non-focused touch controls:** Several screens show thick glowing cyan outlines around buttons/tabs/shields that a mobile touch player never tab-focused (`04-heroes-roster` "Tank", `07-map-path` shield icon, `16-gear-up` "Auto-equip ON" & bag slot, `20-crown-shop` "Perks", `21-ladder` "Player").
3. **Unlabeled glowing shield icon in the top bar:** On every in-run screen, the second top-bar item is a glowing cyan-ringed shield icon with zero label, counter, or state hint. A brand-new player has no idea whether it is armor, lives/hearts, a guild button, or a Ward charge.
4. **Yellow button discipline broken in spots:** On `16-gear-up.png`, both `Swap for Blade` and `Done` are solid yellow primary CTAs fighting for attention.
5. **Bottom sheets look like floating rounded boxes with drag handles:** Modals (`02-menu-settings`, `03-quests`, `04-heroes-roster`, `06-hero-details`, `16-gear-up`, `20-crown-shop`, `21-ladder`, `22-profile`) display an iOS/Android bottom-sheet grab bar at the top, yet float awkwardly off the bottom edge with inconsistent vertical placement and clipping (`21-ladder`, `22-profile`).
6. **Art-style clash inside hero thumbnails & enemy sprites:** Painted fantasy portraits (Aegir, Combat Medic, Phalanx, Solace, Talon, Mesmer, Vex) sit right beside crude flat vector/stick-figure thumbnails (Bramble, Rumble, Boulder, Phalanx icon on `04-heroes-roster`; Wolf and Grunt sprites on the map and battlefield). *(Note: UI layout/framing can unify how they are presented, though replacing bespoke art requires art assets.)*
7. **Text truncation, clipping, and dead voids:** Tight containers clip words (`RONT` instead of `FRONT`, `HEALER · R...`, `Tempered ...`, `+1 move spe...`, `Rar` behind a tooltip, clipped `Leagues` cards on `21-ladder`, clipped bottom button on `22-profile`), while several screens leave huge empty midnight-blue bottom voids (`12-battle-result`, `11-battle-paused`, `15-event-altar`, `20-crown-shop`).

---

## `01-title.png` — Main Menu / Home
- **First 5 seconds:** Clearly a colorful hero auto-battler home screen. Eyes go first to the 3 heroes on the hex pedestal, then down to the big yellow **PLAY** button. Primary action is unmistakable.
- **Simplicity & clutter:** Very clean overall, though the `"💡 Tap Play to start your journey."` bubble repeats the obvious right above the giant PLAY button, and `WIN STREAK: 0` sits glued directly to the top edge of PLAY like a speech bubble pointer.
- **Phone-size legibility & touch ergonomics:** Bottom nav icons (`Heroes`, `Quests`, `Shop`, `Ranks`) have comfortable spacing, **but `v1.23` sits below the bottom nav bar right in the Android system gesture-bar zone**, where it feels cramped and detached from the UI. The top-left `Lv. 1` meter is dark/low-contrast with no XP fraction. The top-right `0` crown + chest pill is ambiguous (is the bar XP, chest progress, or crown progress?).
- **Unclear elements:** Unlabeled chest icon inside the crown pill; empty progress bar under `Lv. 1` with no label; tiny `1` badge overlapping the bottom of the top-left avatar circle; `[0/3]` bracket style feels slightly dev-like compared to a clean pill/bar on `Daily Quests`.
- **AAA beauty & cohesion:** The painted hero sprites on the glossy green/slate hex pedestal look charming, **but the candy-colored playful `SUPER ROGUES` logo clashes slightly with the gritty illustrated fantasy heroes** and the flat dark navy background feels a bit empty/plain instead of atmospheric. Cards use thin yellow-gold wireframes with flat solid fills.
- **Top visual fixes:**
  - **Bottom edge:** Move discrete `v1.24` inside safe home chrome clear of the Android gesture bar.
  - **Above PLAY:** Quiet or remove the redundant `"Tap Play to start your journey."` bubble (or anchor it neatly without competing with `WIN STREAK: 0`).
  - **Top bar:** Clarify `Lv. 1` bar contrast and make the crown/chest pill clearly separated with readable contrast.
  - **Daily Quests strip:** Give it stronger surface depth, a visible progress bar track, and a cleaner `0/3` counter badge.
  - **Background & pedestal:** Add subtle radial spotlighting/vignette depth behind the squad pedestal and crisp gilded framing.

## `02-menu-settings.png` — Menu & Settings Sheet
- **First 5 seconds:** Clearly a settings/navigation menu sheet. Eyes scan down the long uniform list of yellow-icon rows. No clear primary action (expected for a menu), though it's easy to find `Daily Quests`, `Profile`, `Crown Shop`, `Ladder`, and toggles.
- **Simplicity & clutter:** **Flat list dumps navigation, meta features, developer stats, and system settings together.** Putting `Balance stats` right next to `Tutorial: On` confuses everyday players (looks like a debug button). Top two pill buttons (`How to play`, `Heroes`) and bottom toggles (`SFX`, `Music`, `Haptics`) use completely inconsistent layouts—`Haptics` is a huge full-width row with an arrow `→` even though it's just an On/Off toggle!
- **Phone-size legibility & touch ergonomics:** Tap targets are generous and readable. Good contrast. Sheet floats slightly above the bottom with a drag handle that suggests dragging down.
- **Unclear elements:** `Haptics` shows a right arrow `→` instead of a toggle switch, implying it opens a sub-screen. `Balance stats` means nothing to a normal player. `Tutorial: On` uses plain text instead of a visual On/Off switch.
- **AAA beauty & cohesion:** Uniform dark navy slabs with bright yellow outline icons everywhere feels like an Android settings template from 2018 rather than a crafted game menu. Repeating the same bright yellow outline icons on every row washes out visual hierarchy.
- **Top visual fixes:**
  - **Group sections clearly:** Separate **Navigate** links from **Settings** controls (subtle section headers).
  - **Consistent toggles:** Convert `Tutorial`, `SFX`, `Music`, and `Haptics` into a cohesive 2×2 grid of tactile toggle tiles (eliminating the misleading `→` on `Haptics`).
  - **De-emphasize `Balance stats`:** Move/tuck it quietly as a subtle compact footer link beside `How to play` or keep it styled quietly so it doesn't compete with player-facing features.
  - **Sheet framing & footer:** Anchor cleanly as a refined dark-slate modal with crisp divider rhythm and clean `Super Rogues · v1.24` footer.

## `03-quests.png` — Daily Quests & Challenge Sheet
- **First 5 seconds:** Immediately understandable as Daily Quests + a Daily Challenge card at the bottom. Eyes jump straight to the bright yellow `Play Daily` button.
- **Simplicity & clutter:** Good information density—nothing wasted. However, the 7-day streak chips (`1`–`7`) look like plain flat buttons with zero reward cue or active "today" highlight, and the three quest progress bars are nearly invisible dark hairlines.
- **Phone-size legibility & touch ergonomics:** Text is legible and tap targets look great. The `Play Daily` button sits slightly tight beside the two-line subtitle `"Shared seed · Everyone gets the same path"`.
- **Unclear elements:** `"Shared seed"` is developer/roguelike jargon—normal players know it better as `"Same path for everyone"` (still preserve the info clearly). Day `1`–`7` streak pills don't visually show what's unlocked or which day is next, nor whether day 7 holds the chest.
- **AAA beauty & cohesion:** Better than the main menu, with nice blue accent on `Today's Challenge`. Still reads slightly boxy/flat: plain dark cards, thin hairlines, yellow `XP`/`crown` text slightly noisy across every card.
- **Top visual fixes:**
  - **7-Day Streak card:** Highlight the current/next day slot, add a subtle gift/chest icon on day `7`, and give the track clear visual progression.
  - **Quest cards:** Thicken and brighten the progress bar tracks so `0/3` looks clearly fillable; align reward badges (`+25 XP`, `👑 3`) cleanly inside compact tinted pills.
  - **Today's Challenge card:** Give the `"Glass Cannon"` modifier a crisp badge/icon and add breathing room between the description and `Play Daily`.
  - **Sheet framing:** Polish header, close button, and bottom-anchored rounding.

## `04-heroes-roster.png` — Heroes Collection / Roster Sheet
- **First 5 seconds:** Immediately reads as a hero collection filtered by class (`Tank`, `Melee`, `Magic`, `Ranged`, `Aid`). Eyes jump first to the bright painted Aegir portrait, then notice all the strange locked grey squares.
- **Simplicity & clutter:** Clean 4-column grid, 5 class filter pills. **Huge visual bug:** locked hero cards display the yellow `🔒 Lv 5` pill **right on top of the `???` text**, creating an ugly collision on every single locked card!
- **Phone-size legibility & touch ergonomics:** Thick glowing **cyan focus ring** around `Tank` looks like an accidental keyboard outline. Card sublabels (`Melee`, `Ranged`, `Locked`) are clear, though the sheet bottom floats high off the bottom edge with a weird 25% empty margin below it.
- **Unclear elements:** Players tapping `Heroes` don't know if `15/51` means unlocked heroes, total roster, or owned copies. Why do `Bramble`, `Rumble`, `Boulder`, and `Phalanx` look like flat cartoon stick-figures when `Aegir` is a gorgeous painted portrait?
- **AAA beauty & cohesion:** **Strongest "dev UI / unfinished" signal in the entire audit.** Mixing 1 painted portrait with 3 flat cartoon icons and 7 overlapping `Lv X / ???` grey boxes screams prototype.
- **Top visual fixes:**
  - **Locked hero cards:** Fix the collision between the `Lv X` lock pill and `???`—center the lock badge neatly inside the silhouette portrait frame, leaving `???` / `Locked` crisp underneath with zero overlap.
  - **Filter tabs:** Replace the glaring cyan outline ring with a clean active pill fill (subtle gold or sapphire-blue highlight, zero browser focus ring).
  - **Hero cards:** Give portrait frames subtle rarity/class tint headers and crisp bottom label bars so the grid looks cohesive even with mixed icon styles.
  - **Sheet spacing:** Improve vertical balance so the modal doesn't float awkwardly far above the bottom edge.

## `05-hero-draft.png` — Starter Hero Draft
- **First 5 seconds:** Awesome concept! A normal player instantly knows they are picking 1 of 3 starter heroes. Eyes lock directly onto the huge painted **Phalanx** portrait, then down to `PICK PHALANX`.
- **Simplicity & clutter:** Really strong accordion layout, **but** tiny confetti rectangles are floating straight across Phalanx's spear/face/chest and Solace's torso (one looks like a white scratch/tear on Solace's arm!). The `① Hero  ② Fight!` stepper at the top is clear, though `"Pick your first hero"` sits directly over bright stained-glass window patterns with weak contrast.
- **Phone-size legibility & touch ergonomics:** Collapsed side cards truncate role tags awkwardly: `HEALER · R...` and `MAGE · RA...` (hard to read). Stat pills (`❤️ 1030`, `⚔️ 62`, `|↔| 2`) are small and the range symbol `|↔|` isn't immediately self-explanatory.
- **Unclear elements:** Unlabeled glowing cyan shield ring in top bar; tiny `(i)` button sits cleanly but looks slightly plain; `Random (+2 Gold)` purple button has good secondary differentiation, though players might wonder whether `Random` lets them undo or immediately starts the run.
- **AAA beauty & cohesion:** **One of the best screens in the game!** Gorgeous painted fantasy art. Elevated immediately if the header gets a dark scrim/gradient, stray confetti stops crossing faces, and collapsed side cards show clean full short tags (e.g., `Healer`, `Mage` instead of `HEALER · R...`).
- **Top visual fixes:**
  - **Top header over stained glass:** Add a soft dark radial/top gradient scrim behind `① Hero  ② Fight!` and `Pick your first hero` for crisp readability.
  - **Collapsed side cards:** Show clean single-word role labels or vertical micro-chips instead of truncated `HEALER · R...` / `MAGE · RA...`.
  - **Active card info & confetti:** Clear stray confetti specks off the hero portrait area; sharpen stat pill typography and subtle icon clarity (`HP`, `ATK`, `RNG` or clearer icons).
  - **Top bar:** Tame the glowing cyan ring around the shield icon.

## `06-hero-details.png` — Hero Info / Ability & Power Details Sheet
- **First 5 seconds:** Clearly a detailed hero ability sheet (`Mesmer`) showing stats, signature skill, and upgrade tree. Eyes hit the vibrant purple portrait, then the bold tagline `"Makes enemy groups attack each other"`.
- **Simplicity & clutter:** Surprisingly well-organized and compact! However, the bottom box `"Each level up you pick one of the two."` looks like an empty card/field waiting for tapped power details, leaving slight visual ambiguity until you notice `· tap one` in small grey text.
- **Phone-size legibility & touch ergonomics:** Fits cleanly without scrolling! Good readability throughout. Power pills (`Lv 2`–`Lv 5`) are generous thumb targets. Notice the italic `2.5s` and mixed inline keyword colors (orange `attack`, purple `magic damage`, gold `Dreamspiral`)—readable, just slightly busy.
- **Unclear elements:** The arrow icon `↗ attacks from afar` looks like an upward graph/stock icon rather than attack range. The scaling line `30% Magic → 30 magic (to the hypnotized group)` is slightly formulaic for a brand-new player.
- **AAA beauty & cohesion:** Good craft! Painted portrait looks great framed in crisp white-glow border. Upgrading the dark panel contrast, polishing the `POWERS IT CAN LEARN` header and subtle tier badges, and grounding the modal will make it look truly commercial.
- **Top visual fixes:**
  - **Power preview box:** Style the bottom hint container softly with a subtle info/tap icon so it reads as an interactive preview prompt rather than a blank box.
  - **Role & range badge:** Replace confusing arrow glyph styling with a clean crisp range chip and clearer spacing around `Defense` & `Magic`.
  - **Power tier buttons:** Add subtle chevron/selection affordance so players know tapping any power inspects it.
  - **Modal framing:** Clean up border polish, eliminate the top floating bar gap, and balance vertical margins.

## `07-map-path.png` — Run Map & Path Choice
- **First 5 seconds:** Instantly readable as a branching run map leading up to a dark castle, with a binary path choice (`Medium Fight` vs `Hard Fight`) right in the thumb zone. Eyes go to the two battle cards and their gold reward pills.
- **Simplicity & clutter:** Nice atmospheric castle background and winding path nodes! However, the top map area feels slightly disconnected from the two big dark choice cards below, and the bottom `Squad Dock` shows two icons (`drum`, `shield`) plus `+1` with zero explanation of what they are (relics? buffs? items?).
- **Phone-size legibility & touch ergonomics:** Very comfortable tap targets on both fight cards. Top bar still has the loud glowing cyan ring around the shield icon. The `Medium Fight` Wolf art looks like a flat doodle compared to the rich painted Phalanx avatar right above it.
- **Unclear elements:** What are the `drum`, `shield`, and `+1` icons in the bottom-right of `Squad Dock`? What does the glowing cyan ring around the top-bar shield mean? On the map, `Day 2 · Shop or Event (?)` repeats the `(?)` icon right next to the circular `?` node.
- **AAA beauty & cohesion:** Strong foundation! The twilight castle silhouette and glowing nodes look genuinely appealing. Refining the fight card borders (subtle gold/crimson bevels), removing redundant `(?)` text from map node labels, adding a clean gold reward pill style that doesn't imitate yellow primary buttons twice (wait—both `+9 Gold` and `+13 Gold` are brownish-gold reward buttons, actually nice differentiation!), and polishing the `Squad Dock` will elevate this dramatically.
- **Top visual fixes:**
  - **Map node labels:** Remove redundant `(?)` text beside the circular `?` badge (`Day 2 · Shop or Event`).
  - **Fight choice cards:** Upgrade card framing (depth gradient, crisp skull threat indicators, clean enemy portrait rings with unified contrast, stronger `Medium` vs `Hard` hierarchy).
  - **Squad Dock:** Clearly label/frame the relic tray (e.g., subtle tiny label/border grouping) so `drum`, `shield`, `+1` read as active relics/items rather than random buttons.
  - **Top bar:** Remove the jarring cyan focus halo on the shield icon and add clarity.

## `08-map-event-tip.png` — Run Map Rare Event & Tutorial Tip Overlay
- **First 5 seconds:** Shows a choice between two special events (`Fairy Ring` vs `Bounty Board`), **but a massive dark speech-bubble tutorial tip immediately blocks both event emblems AND slices off the word `Rare` into `Rar`!**
- **Simplicity & clutter:** The floating tooltip destroys the clean visual presentation of both choice cards—hiding the icon art, clipping the `Rare` badge, and forcing the player to read over obscured cards.
- **Phone-size legibility & touch ergonomics:** **Critical occlusion defect.** The tooltip covers ~45% of the upper card area directly where players look to identify the event.
- **Unclear elements:** What's the icon on `Fairy Ring`? Completely hidden! What's on `Bounty Board`? Completely hidden! Why is the pointer arrow aimed up at `CHOOSE YOUR PATH` while covering the cards *below* it?
- **AAA beauty & cohesion:** Both cards look great conceptually (`amber` rare vs `violet` challenge), with striped card headers—completely ruined by the giant overlapping tooltip box.
- **Top visual fixes:**
  - **Reposition tutorial tip:** Place the map tutorial tip cleanly as a compact non-overlapping banner *above* `DAY 2/16 · CHOOSE YOUR PATH` or in the empty map sky space so **zero pixels** of either choice card, badge, or emblem are ever covered!
  - **Badge safety:** Ensure `Rare` ribbon badge never clips inside the card header.
  - **Card polish:** Sharpen the event emblem rings and tighten the `"OR"` divider cleanly.

## `09-deploy-hud.png` — Battle Prep / Deploy HUD
- **First 5 seconds:** Shows a hex battle arena with heroes, an enemy Wolf, squad bar, and a big yellow `Start Fight!` button. Eyes hit the **giant floating blue-bordered tutorial popup (`Try moving your hero`) first**—which covers the entire top half of the battlefield including the Wolf and Phalanx's head!
- **Simplicity & clutter:** **Major visual chaos in the arena viewport.** The giant popup overlaps the enemy Wolf and player Tank, while the green map label `FRONT · Tanks & Melee` is **clipped on the left to `RONT · Tanks & Melee` by an apple tree sprite!** Above the arena, two tiny unexplained pills show `[shield] X` and `[bow] ✓`. The top bar + fight header + speed bar + synergy pills + arena + enemies + squad + Start Fight stack up to 7 stacked chrome bars on one phone screen!
- **Phone-size legibility & touch ergonomics:**
  - `FRONT · Tanks & Melee` is clipped to **`RONT · Tanks & Melee`** (looks broken!).
  - **`Try moving your hero`** completely hides Phalanx's head/torso and the Wolf.
  - Speed buttons (`1x`, `2x`, `4x`, lock) appear during **Prep** before battle has even started, adding clutter when players only care about positioning & fighting.
  - `[shield] X` and `[bow] ✓` pills sit orphaned in a half-empty row with zero text explanation.
- **Unclear elements:** What does `[shield] X` vs `[bow] ✓` mean? (A new player has no idea it's checking frontline/backline placement!) Why is there a cyan ring on the top-bar shield? Why are `1x / 2x / 4x` clickable during prep?
- **AAA beauty & cohesion:** Huge contrast clash between the flat bright cartoon sky/mountains/tree clip-art and the dark sci-fi navy UI chrome. The bright green/teal grid + dark brown enemy hexes + giant cyan tutorial box feel noisy and prototype-like.
- **Top visual fixes:**
  - **Tutorial banner:** Move `"Try moving your hero"` into a sleek compact non-occluding strip **above the battlefield** (or over the sky area only, never overlapping hex tiles, Phalanx, or enemies!).
  - **Clipped `FRONT` label:** Fix layering/anchoring so `FRONT · Tanks & Melee` and `BACK · Ranged & Healers` sit cleanly centered, unobscured by trees/obstacles, and never clipped!
  - **Header streamlining:** Quiet/compact the Prep header; clearly clarify the `[shield] X` / `[bow] ✓` placement indicators (e.g., short `Front` / `Back` micro-labels or clean status chip styling) so players instantly understand them.
  - **Arena presentation:** Refine arena frame border, softer drop shadows, crisp unit bar legibility, and polished `ENEMIES` / `YOUR SQUAD` strips.

## `10-battle-hud.png` — Active Combat HUD (Live Fight)
- **First 5 seconds:** Clearly a live auto-battle in progress! Eyes go to the bright painted heroes vs the Wolf on the hex board, then down to the live damage/HP/mana cards.
- **Simplicity & clutter:** **Redundant stacked headers:** `Medium Fight 0:01 [⏸][1x][2x][4x][skip]` sits directly above a second full-width bar containing `COMBAT LIVE` and `1 foe active`—burning ~44px of precious phone height just to say combat is live! Meanwhile, the bottom `ENEMIES` box is almost completely empty (one tiny Wolf circle floating in the top-left corner of a huge dark box).
- **Phone-size legibility & touch ergonomics:** Damage numbers (`72`, `27`) over health bars are legible and punchy. In the hero cards below, the ultra-thin orange/yellow bottom bar has no label (actually it's the damage share bar, wait or mana? Blue bar is mana next to `Phalanx`, thin orange bar below is...?).
- **Unclear elements:** In each hero card: green bar = HP (`1003/1030`), blue bar = energy/skill (`Phalanx` / `Dawnmend` / `Volley`), **but what is the unlabeled thin orange/gold bar underneath?** What is the tiny grey square icon beside `⚔ 72` on Phalanx's card? And why is there a bright yellow **crown** floating awkwardly off the top-left corner of Phalanx's portrait?
- **AAA beauty & cohesion:** Dark charcoal combat hexes actually make the colorful sprites pop better than the teal prep grid! However, the bright cartoon castle sky still clashes visually with the sleek dark UI below, and the empty black `ENEMIES` slab feels unbalanced.
- **Top visual fixes:**
  - **Merge combat header strips:** Combine `COMBAT LIVE` + `1 foe active` cleanly into a compact sleek status bar without burning redundant vertical chrome.
  - **Hero combat cards:** Clarify the bottom thin progress bar or integrate damage/MVP styling cleanly; align the MVP crown neatly inside a subtle portrait corner badge without clipping outside the card edge.
  - **Compact `ENEMIES` box:** Shrink empty horizontal/vertical dead space inside the `ENEMIES` panel and align the enemy HP bar cleanly beside its name/count.
  - **Top bar:** Remove the loud cyan focus halo on the shield icon.

## `11-battle-paused.png` — Active Combat Paused State
- **First 5 seconds:** **Players can barely tell the game is paused!** The battlefield looks frozen and live at the exact same time—the only cue is a tiny dark-blue `PAUSED` pill and the pause button changing to a tiny `▶` icon.
- **Simplicity & clutter:** Huge empty midnight-blue bottom half (because there's only 1 hero in this fight), making the screen look sparsely populated. Same redundant chrome height and half-empty `ENEMIES` box as `10-battle-hud.png`.
- **Phone-size legibility & touch ergonomics:** Resuming requires hitting the tiny `▶` icon (~32px wide) wedged in the top speed bar—terrible thumb ergonomics for a primary state toggle on a phone!
- **Unclear elements:** Is the game frozen/lagged or paused? Without a clear translucent pause overlay + bold `PAUSED` emblem + thumb-friendly `Tap to Resume` CTA centered on the board, a casual player might think the app hung.
- **AAA beauty & cohesion:** Zero visual drama or state separation between "live combat" and "paused".
- **Top visual fixes:**
  - **Clear Pause Overlay on the arena:** Add a soft dark scrim/blur over the battlefield when paused with a crisp, unmistakable **`PAUSED`** badge and a centered thumb-friendly **`Resume`** button (tapping either the overlay button or the header play icon resumes combat!).
  - **Highlight Play/Pause toggle:** Give the active Resume icon in the speed bar a crisp illuminated state so it pops visually.
  - **Balance lower section:** Keep `ENEMIES` compact and clean.

## `12-battle-result.png` — Post-Battle Victory Result
- **First 5 seconds:** Clearly a victory summary (`Battle Won`). Eyes go straight to the big yellow `Proceed` button.
- **Simplicity & clutter:** **Redundant dual headers on both sections:** Left says `STATS` while right says `HERO PERFORMANCE`; below, left says `RESULTS` while right says `REWARDS`! And the entire bottom **30% of the phone screen is completely blank dead space**.
- **Phone-size legibility & touch ergonomics:** `Details` and `Proceed` buttons are huge, clean, and thumb-friendly. Very readable font sizes.
- **Unclear elements:** **The tiny cyan horizontal bars under Phalanx, Solace, and Talon have ZERO numbers, percentages, or labels!** Is it damage? Healing? XP? Why is Talon `MVP` when all three cyan bars look almost the exact same tiny stubby length?
- **AAA beauty & cohesion:** Classic dev-UI flatness—generic dark card, flat sunburst banner stretched across the top, unlabeled tiny cyan bars, floating bottom void. Yellow `+9 gold` pill looks very sharp and properly signals a key reward!
- **Top visual fixes:**
  - **Remove redundant headers:** One crisp heading per section (`HERO PERFORMANCE` and `REWARDS`).
  - **Add readable performance bars & numbers:** Show actual scaled fill bars with concise numbers/labels (e.g., damage dealt / XP progress) so Talon's `MVP` badge immediately makes sense!
  - **Center & balance layout:** Vertically center/frame the result card cleanly so there isn't a giant empty black void beneath `Proceed`, keeping `Proceed` in the comfortable thumb zone.
  - **Celebration banner:** Elevate `Battle Won` with warm gold-rimmed framing and crisp radiant polish.

## `13-levelup.png` — Hero Level-Up & Power Specialization Path
- **First 5 seconds:** Very clear! `Level up!` on **Combat Medic**, pick one of 2 new powers, and see the 4-tier `POWER PATH` tree underneath. Eyes jump to the hero card and the two power choices.
- **Simplicity & clutter:** Really well structured overall! Minor clutter: a **random yellow confetti square is stuck directly over Combat Medic's chest/belt** (looks like a broken badge or missing icon). Also, the cyan glow ring around `Better Bandages` in the bottom tree makes it look already picked even before the player chooses!
- **Phone-size legibility & touch ergonomics:** Crisp, generous cards. Good readability on tag chips (`Heal`, `Damage`, `Control`). Very clean no-scroll fit.
- **Unclear elements:** In `POWER PATH`, `Better Bandages` has a glowing cyan outline while `Field Surgeon` has a thinner grey border—even though the player hasn't selected either yet (looks like a default focus ring bug!). Players might also wonder if picking a power immediately advances or opens a preview first.
- **AAA beauty & cohesion:** One of the cleaner screens in the game! Fixing the stray cyan outline, keeping confetti clear of the hero portrait, and elevating the card borders/bevels and connecting tree lines will make this shine.
- **Top visual fixes:**
  - **Power Path highlight:** Remove the misleading cyan outline on the left `Lv 2` option before selection—highlight both `Lv 2` choices neutrally as "Active Choice" with subtle gold border accents.
  - **Choice cards:** Add a crisp right chevron/tap affordance and subtle icon/glow styling so the two choices feel unmistakably tappable and distinct.
  - **Confetti layer:** Prevent confetti from sitting motionless over the hero portrait chest.
  - **Visual polish:** Upgrade `Level up!` header gleam, tree connectors, and card surface depth.

## `14-item-shop.png` — Item Shop
- **First 5 seconds:** Immediately recognizable as an Item Shop with 4 gear cards, a reroll button (`New 🟡 2`), and a big yellow `Continue →` CTA. Eyes go to the colored icon cards and prices.
- **Simplicity & clutter:** Clean vertical stack! All 4 items fit comfortably without scrolling. Slight text duplication/mismatch: **all three** top items say `✓ Fits Solace` even though a Tank (`Phalanx`) might also benefit from Trail Rations or Tempered Blade (slightly odd phrasing—worth checking visually without altering logic!).
- **Phone-size legibility & touch ergonomics:** Price pills (`🟡 3`, `🟡 4`) are clear and comfortable to tap. Note the tiny blue/purple gradient glow leaking awkwardly right behind `New 🟡 2` and `Continue →` at the bottom—looks like a CSS mask glitch.
- **Unclear elements:** On `Trail Rations`, `0.31% regen per second` feels overly granular/spreadsheet-like (exact numbers must stay intact per rules, just styled cleanly). Icon art sits inside heavy grey beveled white square-in-circle placeholders that look slightly clip-arty next to the painted heroes.
- **AAA beauty & cohesion:** Clean layout, but flat dark slabs with basic grey/green borders. The stray purple glow peeking under the bottom action bar looks unpolished.
- **Top visual fixes:**
  - **Bottom action bar:** Clean up the stray purple/blue glow bleed behind `New` and `Continue →`; give the footer bar a clean solid/frosted surface separation.
  - **Item cards:** Upgrade rarity framing (subtle left accent bar or tinted radial glow inside the icon badge instead of thick flat circles), tighten line spacing, and make price pills crisp tactile gold-accented buttons.
  - **Shop header:** Polish the `Item Shop` heading with clean alignment and subtle gold shop crest.

## `14b-item-shop-bought.png` — Item Shop (Post-Purchase State)
- **First 5 seconds:** Shows feedback right after buying the first item—**but a huge bright white-and-gold bubble (`Auto-equip put on your new gear`) crashes directly on top of the `SOLD` stamp and the `Seer's Prism` title**, while another dark tooltip box (`Spend gold on upgrades...`) pops up below `New 🟡 2`!
- **Simplicity & clutter:** **Double simultaneous popups + confetti + SOLD stamp + `-3` floating text = total visual pileup.** Way too many overlapping alerts firing at the exact same millisecond.
- **Phone-size legibility & touch ergonomics:** Both `"Auto-equip put on your new gear"` and the `SOLD` card underneath become unreadable mush.
- **Unclear elements:** Why is the toast white with a yellow border when every other banner/tooltip in the game is dark navy? Total style mismatch.
- **AAA beauty & cohesion:** Breaks visual cohesion hard—the giant white toast looks pasted from a different app.
- **Top visual fixes:**
  - **Restyle & reposition Auto-equip toast:** Make it a sleek, compact dark-emerald/navy pill toast docked cleanly at the very top safe band (or subtle bottom pill above the action bar) that **never** overlaps the `Item Shop` title, `SOLD` badge, or event crests!
  - **SOLD card polish:** Cleanly dim purchased cards with a crisp angled `SOLD` stamp that remains fully legible.

## `15-event-altar.png` — Event Encounter (Cursed Altar)
- **First 5 seconds:** An atmospheric risk/reward choice event (`Cursed Altar`). **Except the huge white `"Auto-equip put on your new gear"` bubble covers 80% of the altar icon emblem right at the top!**
- **Simplicity & clutter:** Good 3-card structure with clear crimson risk warning badges (`⚠ Enemies +30% Health next fight`, `⚠ A hero loses 10% max Health`). Notice `Take Wrathful Shade` and `Take King's Crown` are wordy—`Take Wrathful Shade` lacks a right chevron `>` whereas `Take King's Crown` has one, creating visual inconsistency!
- **Phone-size legibility & touch ergonomics:** Good text size and spacing. Risk pills are very legible. The bottom `💡 Event encounter: choose an option...` bubble points up at `Buy Soul Jar` unnecessarily and eats bottom space.
- **Unclear elements:** Why does `Take King's Crown` have a `>` chevron while `Take Wrathful Shade` doesn't? (Probably because King's Crown opens a target picker, though players wouldn't immediately know!) The altar icon behind the toast is totally hidden.
- **AAA beauty & cohesion:** The white toast completely wrecks the dark moody `Cursed Altar` atmosphere. Polishing the crimson risk borders, adding subtle mystical violet/crimson glow around the altar emblem, and quieting the tutorial tip will make this look stellar.
- **Top visual fixes:**
  - **Eliminate toast occlusion:** Same compact non-overlapping toast anchor so the `Uncommon` pill and altar emblem are 100% visible.
  - **Option cards:** Give the risk-reward cards subtle crimson/gold left accent bars, cleaner typographic separation between effect and downside, and consistent chevron/action cues.
  - **Tutorial hint:** Quiet or tuck the `"Event encounter"` hint neatly below without clipping onto card borders.

## `16-gear-up.png` — Gear Up / Squad Inventory Sheet
- **First 5 seconds:** Shows a hero (`Boulder`) with 4 equipped gear slots, a selected mythic weapon (`Horizon Cleaver`), and a 3-item bag. **Eyes get pulled in TWO directions at the bottom because BOTH `Swap for Blade` AND `Done` are giant bright yellow buttons!**
- **Simplicity & clutter:** Packed with data—almost everything fits impressively without scrolling! **However:**
  - **Dual yellow primary CTAs** (`Swap for Blade` and `Done`) directly violates color discipline (`AGENTS.md`: yellow reserved for THE main action button and key rewards).
  - The vertical panel holding Boulder's portrait has huge empty dark-blue gaps above and below the tiny square portrait.
  - Bag item names truncate awkwardly (`Starts fight...`, `+1 move spe...`).
- **Phone-size legibility & touch ergonomics:** Micro-stat icons below the main stat pills (`🛡 125  » 0.77  ↗ 1`) are tiny (~11px) and cryptic—everyday players won't recognize `»` as attack speed or `↗` as range without labels or clearer icons. The **`Auto-equip` button has a distracting thick cyan focus ring**!
- **Unclear elements:** What do `✦ 135`, `» 0.77`, and `↗ 1` mean? What does `4/4` in the hero tabs mean (equipped slots, or item level)? Notice the bag tile says `Cleaver`, `Light`, `Treads` (just the last word of each item name), causing weird labels like **`Light`** for *Shield of First Light*!
- **AAA beauty & cohesion:** Very functional layout with nice mythic crimson glow on `Horizon Cleaver`. Fixing the dual yellow CTA, removing the cyan ring on `Auto-equip`, filling the dead space around Boulder's portrait, and adding crisp micro-labels (`DEF`, `SPD`, `RNG`) will turn this into an AAA RPG inventory screen!
- **Top visual fixes:**
  - **Fix dual yellow CTAs:** Keep `Swap for Blade` as the radiant yellow primary action (or `Done` as the yellow primary when no swap is selected, demoting `Done` to a clean secondary slate button while a comparison card is open—Wait: let's check both clearly so **only one yellow button** appears at any time!).
  - **Remove cyan focus halo** on `Auto-equip` and selected bag item (use subtle gold/rarity selection frame instead).
  - **Micro-stat clarity:** Add crisp micro-labels or larger readable chips for `DEF`, `ATK SPD`, and `RNG` so players never guess what `» 0.77` means.
  - **Portrait card & Bag labels:** Expand/frame the hero portrait nicely inside its vertical slot to remove empty padding; tighten bag card sublabels so they don't chop mid-word (`Starts fight...`, `+1 move spe...`).

## `17-gauntlet-gate.png` — The Gauntlet Gate (with Current Champion)
- **First 5 seconds:** Exciting endgame reveal! `The Gauntlet` explains climbing a tower of player ghost squads, shows the `Current champion` card (`Champ Long Name` + 6 hero icons), and presents a big yellow `Enter the Gauntlet` CTA.
- **Simplicity & clutter:** Clean vertical hierarchy. The tiny 1-floor tower graphic looks a little lonely/plain with lots of dark empty air above and beside it. Notice the `"Your name on the ladder"` button looks like a flat grey rectangle with no edit/pencil icon or border cue indicating it's tappable (or is it an input box?).
- **Phone-size legibility & touch ergonomics:** Great spacing and large tap targets. Notice the two stacked blue cards (`Tiered Glory`, `Zero Risk`) are wordy and slightly dense, though readable.
- **Unclear elements:** `"Your name on the ladder"` has no input placeholder or pencil icon—players may not realize they can tap/type to edit their name. In the champion card, the 6 portraits overlap slightly into a cramped 3×2 grid with no spacing/border contrast. What is the difference between `4 floors climbed · 12 stopped`? (`stopped` is vague—means players defeated / stopped by this champion.)
- **AAA beauty & cohesion:** Good foundation! Elevating the tower pedestal illustration (glowing floor beacons, stronger crown aura), giving the Champion card refined gilded framing and spaced 3×2 mini-portraits, and adding a clean pencil/edit cue to the name field will make this feel truly prestigious.
- **Top visual fixes:**
  - **Tower visual:** Give the tower emblem richer glowing depth, subtle crown radiance, and stronger visual presence.
  - **Champion card:** Polish the 3×2 squad grid spacing, add gilded crown framing, and clarify `12 stopped` phrasing/presentation.
  - **Name input/button:** Give `"Your name on the ladder"` clear input styling with a subtle edit icon so interactivity is unmistakable.
  - **Rules pills:** Add tighter icon alignment and clean card separation for `Tiered Glory` and `Zero Risk`.

## `18-postrun-league.png` — Post-Run League Progress
- **First 5 seconds:** Shows victory rank progress (`Perfect victory!`, `BRONZE TIER`, `+31 LP`, `RANK PROTECTION`). **Immediately marred by a giant translucent tutorial tooltip (`League points: earn LP to climb tiers from Bronze to Master.`) stamped straight over the `0 Fights Won · 1 Win streak · best 1` pill!**
- **Simplicity & clutter:** **Duplicate readout bug:** `0/100 LP` appears **twice**—once inside the top `BRONZE TIER` card and again right above the `League Progress` bar! Also, notice it says **`0 Fights Won`** right beneath **`Perfect victory! No fight lost`** (test data artifact, though the UI renders it awkwardly alongside the streak).
- **Phone-size legibility & touch ergonomics:** **Critical tooltip occlusion** destroys readability of the streak pill! Also the empty top-left void next to the hamburger menu looks slightly bare.
- **Unclear elements:** Why is `League Progress` still showing `0/100 LP` while the bronze bar is partially filled (~28%) and big text says **`+31 LP`**? (Mid-animation count-up vs static label mismatch!) And the bottom callout `"Beat other players' teams at the top of the Gauntlet"` sits in a flat box with a tiny random cyan left-edge stripe looking like a half-rendered border.
- **AAA beauty & cohesion:** Too many flat nested dark boxes with inconsistent border colors (gold top card, blue protection card, thin brown progress bar, cyan-tipped bottom bar).
- **Top visual fixes:**
  - **Reposition tutorial tip:** Move the `"League points"` tooltip cleanly *below* the `League Progress` bar or into a dedicated non-overlapping banner so it NEVER overlaps the win streak pill!
  - **Remove duplicate `0/100 LP`:** Keep one clear progress readout tied to the LP bar.
  - **Polish hierarchy:** Give `+31 LP` bold celebratory prominence, refine the `BRONZE TIER` emblem glow, cleanly integrate the breakdown chips (`PvE finished +20`, `Run complete +25`, etc.), and replace the random cyan left border on the Gauntlet hint with proper balanced framing.

## `19-postrun-xp.png` — Post-Run Account XP & Loot Chest
- **First 5 seconds:** Celebratory level-up chest opening with confetti and a diamond reward! **Two glaring flaws immediately jump out:**
  1. **The floating tooltip `"Account XP: level up to unlock new heroes, items and powers."` directly covers the bottom `Home` and `Play again` buttons!**
  2. **The top XP card has a huge empty dead void on the left side** beneath `LEVEL 2 · ACCOUNT XP` while all 4 breakdown pills (`Played +6`, `2 bosses +30`, `Run complete +18`, `Firsts +18`) cram into the narrow right column!
- **Simplicity & clutter:** Awkward two-column imbalance in the top card; mysterious floating empty grey shield outline slot floating low-left in the chest area (`□` with faint shield icon—looks broken or unfinished while other slots appear).
- **Phone-size legibility & touch ergonomics:** **CRITICAL:** The tutorial tooltip blocks both `Home` and the main yellow `Play again` button at the bottom of the screen!
- **Unclear elements:** What is the faint empty shield box next to the diamond? What did the diamond actually unlock? (No label under the loot icon!)
- **AAA beauty & cohesion:** The confetti + sunburst chest idea is fun, **but** the unbalanced top card, unlabeled floating chest reward, and blocked bottom buttons make it feel unpolished.
- **Top visual fixes:**
  - **Unblock bottom buttons immediately:** Move the `"Account XP"` tooltip cleanly *above* the button row (or neatly inside the empty left-side gap of the XP card / bottom of chest card!) so `Home` and `Play again` are 100% visible and tappable.
  - **Rebalance top XP card:** Arrange the 4 XP breakdown pills in a crisp symmetric 2×2 grid spanning full width beneath the Level 2 header—eliminating the awkward empty left void!
  - **Loot chest framing:** Align revealed reward tiles neatly centered in a balanced row beneath the chest with clear subtle labels/rarities.

## `20-crown-shop.png` — Crown Shop
- **First 5 seconds:** Clean premium currency shop (`0 crowns`, `Season 4 · 24 days left`, 5 tabs, 2 perk cards). Easy to understand.
- **Simplicity & clutter:** Very clean, **but** the modal has a thick empty backdrop top/bottom and the `Perks` tab only shows 2 items leaving slightly awkward empty margin below. The active `Perks` tab has a harsh bright **cyan focus ring**!
- **Phone-size legibility & touch ergonomics:** All 5 tabs (`Perks`, `Style`, `King`, `Earn`, `Invite`) fit cleanly on one row with good thumb size. Text is legible and crisp. Notice the disabled price pills (`👑 50`, `👑 100`) are quite dim/low-contrast grey-on-dark-grey.
- **Unclear elements:** `"Your account starts when your first game ends..."` is clear, though the subtle phrasing could feel cleaner as a compact tinted info banner instead of raw centered text floating between the wallet and tabs.
- **AAA beauty & cohesion:** Solid foundation—the golden-framed wallet banner looks nice! Removing the cyan tab ring, upgrading the price pill contrast (still clearly locked/unaffordable, just readable!), and polishing the tab strip into a cohesive segmented bar will make this look sharp.
- **Top visual fixes:**
  - **Active tab styling:** Replace the harsh cyan browser-style outline with a sleek gilded/illuminated active pill tab.
  - **Disabled price pills:** Raise text/icon contrast slightly so `50` and `100` stay crisp and effortless to read while clearly communicating insufficient crowns.
  - **Info note:** Frame the `"Your account starts..."` note subtly inside a clean compact pill/strip for better visual rhythm.
  - **Card icons:** Give `Double XP` and `Skip fights` crisp tinted circular/squircle icon badges to match the rest of the UI.

## `21-ladder.png` — Ladder (Player Progression & Leagues Tab)
- **First 5 seconds:** Shows the player's rank, account level, unlock road, XP rules legend, and a strip of league badges. **Overwhelmingly tall and dense—the bottom `LEAGUES` row is sliced straight in half at the bottom edge of the screen!**
- **Simplicity & clutter:** **Major wall of text!** The 7-line emoji-heavy XP rules paragraph (`Every game: 🎮 +6 for playing · ⚔ +5 per fight won...`) is way too dense to scan on a phone. And **`Tester King` has a weird dotted underline AND a rounded pill background colliding together**!
- **Phone-size legibility & touch ergonomics:**
  - **`LEAGUES` badges at the bottom are clipped right down the middle**, cutting off league names and tiers!
  - Thick **cyan focus ring** on `Player` tab.
  - Good tap targets on `My profile` and `Crown Shop`, though the rewards rail (`Lv 10`, `Lv 11`, `Lv 12`) squeezes horizontal cards close to the dense paragraph below.
- **Unclear elements:** Why does `Tester King` have a dotted white border under it? (Looks like a broken CSS link underline or editable field!) The faint `Lv 9` edge peeking on the left is clipped tightly against the modal frame.
- **AAA beauty & cohesion:** The unlocked green `Lv 10 Flint` card and locked dashed `Lv 11 Deadeye` card actually look awesome! Everything below them collapses into a cramped text wall and half-clipped badges.
- **Top visual fixes:**
  - **Fix bottom clipping:** Tighten vertical spacing and condense the XP formula wall into compact scannable micro-chips/two-column rows so the entire `LEAGUES` banner row renders cleanly without getting sliced off!
  - **Clean up `Tester King` name:** Remove the clunky dotted underline pill artifact (use clean crisp text with optional subtle edit/profile cue).
  - **Active tab:** Replace the cyan focus ring on `Player` with a sleek active pill style.
  - **Account level bar:** Polish the level badge + XP bar rhythm so it breathes cleanly above the unlock road.

## `22-profile.png` — Player Profile (King's View)
- **First 5 seconds:** A rich player profile showing avatar, rank, stats grid, most-played heroes, and ghost record. **Good personality, immediately undermined by the clipped bottom button peeking out of the bottom edge!**
- **Simplicity & clutter:** Slightly busy vertically: 2 stacked action pills (`Change picture`, `Pick a taunt (Crown Shop)`), a 3×2 stat tile grid, `KING'S VIEW` gold header, 3 hero tiles, `BEST WIN RATE` empty message, `GHOSTS` record, footnote `"Games = finished runs and duels."`, AND **a half-clipped yellow-bordered button (`Crown Shop`?) cut off at the bottom border!**
- **Phone-size legibility & touch ergonomics:** **Critical clipping defect:** the bottom action button is sliced clean off at the modal bottom edge (only the top ~30% is visible!). The tiny bronze shield overlay on the avatar looks sharp, though `Change picture` and `Pick a taunt (Crown Shop)` take up lots of vertical room stacked on top of each other.
- **Unclear elements:** What is the clipped bottom button? What does `over 2 ghosts` mean to a new player? Why is `BEST WIN RATE (3+ GAMES)` taking up vertical height just to say `"Not enough games yet."`?
- **AAA beauty & cohesion:** Good stat tile rhythm and warm gold King's View identity! Placing the two profile action buttons neatly side-by-side (2 compact pills on one row), tightening vertical padding, and framing the whole card cleanly so **zero elements clip** will make this screen look truly AAA.
- **Top visual fixes:**
  - **Eliminate bottom clipping completely:** Put `Change picture` & `Pick a taunt` cleanly on a single compact row (or tighten margins throughout the sheet) so every single section and button—including the bottom action button—fits cleanly inside the visible sheet with comfortable padding!
  - **Consolidate stats & King's View:** Keep `BEST WIN RATE` compact inline if empty so it doesn't waste a tall block, and polish the 3×2 stat tiles with subtle depth and crisp hierarchy.
  - **Ghosts clarity:** Keep `"0 wins · 0 losses defending, over 2 ghosts"` cleanly formatted in a compact pill/card.
  - **Modal anchoring:** Refine sheet padding, bottom-safe spacing, and gilded King's View accent border.
