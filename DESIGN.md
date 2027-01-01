# Wildholt design doc

Working title since Dec 31, 2026, possibly permanent. The GitHub repo has the same name.

From the brainstorm of Dec 30-31, 2026. A starting point, not a locked spec.

## The idea
Scan real animals (and plants) to get pixel-art creatures. Collect them, care about them, and optionally fight with them. Mainly a personal game, so balance and cheat-proofing are low priority and it should not be very competitive.

Two sides, connected but separate: collecting works on its own; strategy is there for when it's wanted.

## Settled

**Collecting**
- A dex to fill, rewarding the search for new species. First find of a species: the dex keeps your own photo for good, to feed the collector's urge not to cheat, and that creature comes out at least Unusual. Species not yet found stay hidden; the dex shows a count per group.
- Finding a rare real-life animal should feel good, mainly on the collecting side. Rare animals are not strictly stronger.
- A duplicate scan gives a choice each time: keep it as a second creature, or take a piece of its look (crest, tail, pattern) for the one you have. Parts stay within the same species. If it has no new piece, it gives paint instead.
- A small copy of the photo is saved with each creature.
- Collectables: decorations, sets, paints (whole creature or single part), items that change how a creature plays, and a few accessories (go easy, the modular art is already busy).

**Rarity and stats** (replaces the v7 Common/Rare/Mythic roll and its stat boost)
- Species rarity comes from real life, as how hard the animal is to find around Ontario: Everyday, Uncommon or Rare. A rare animal gets the special reveal and dex bonus. A tiger counts as Rare.
- Being protected in Ontario is only a badge, because it doesn't mean hard to find. It follows O. Reg. 60/26 (March 2026), which replaced the old at-risk list and drops "special concern", so snapping turtle no longer counts.
- The random roll affects looks only, in four tiers. Each guarantees how many things differ from the real animal: Plain (0-1), Unusual (2), Bizarre (3), Fabled (4 or more).
- Elements (Ember, Tide and so on) are looks only for now, since they vary within a species. Maybe a small perk for each later, never simply stronger.
- Static stats: every creature of a species plays the same. They differ through looks, bond, unlocked moves and items.
- Animals differ by how they play more than by bigger numbers, so a fly stays usable next to a lion.

**Creatures and care**
- Care is optional, never a chore. No penalty for not opening the app.
- Bad things can happen, but no permanent loss.
- A new creature shouldn't feel far behind a long-held one; catching up isn't a grind.
- No big stat levels. Creatures unlock a few alternative moves within a handful of fights.

**Expeditions and world**
- Send creatures out to bring back collectables.
- A world to explore, spreading out from the Haven.

**The Haven (home)**
- The name for home: an animal sanctuary, somewhere the creatures are kept safe.
- Stardew-style opening: you inherit it, perhaps from a legendary explorer who set out to find new places and animals and could come back later.
- Story stays small, in the background now and then.
- A main front area for your four, plus other areas (pond, stables and so on) that can double as places to do things. A handful of fitting reserves hang out in each.

**Animation**
- Creatures visibly move (legs, wings) and show facial expressions.
- Every body type has its own emotes for different emotions, among other behaviours.
- Proposed approach (checked against the v7 code): creatures are built from 3D shapes by 19 body builders in `creatures.js`, so pose those shapes per body type and pre-draw the frames. No hand-drawn art needed. Speed on the phone is untested for full animation.
- Emotes are written once per body type and cover every creature with that body. All 19 are wanted, one step at a time: three each for bird and four-legged, then plants, then the rest. Until then a creature bounces, blinks and changes its eyes.
- Each creature's frames are drawn once, saved and replayed like a flipbook, then redrawn only when its parts or paint change.

**Bond**
- A relationship level, separate from fighting. Unlocked moves are the big milestones; bond is gradual, mostly cosmetic growth along the way.

**Tactics**
- Turn-based grid with movement and placement (Into the Breach is the reference). Teams of 4 (the v16 fight test uses 3 fixed pets, just for that test).
- Animal type shapes how a creature moves and targets.
- Small random fights are fine.
- Habitat bosses with personality and a little story (e.g. a swamp heron): aggressive animals to be subdued, never killed. Puzzle-like, so switching your four is rewarding but not required.
- A roguelike gauntlet: several fights with the same four, knocks carry over, pick a perk between rounds. Survivors earn marks or titles.

**Home screen**
- The four main creatures playing and interacting.
- A big central Scan button, quick to reach. Take the photo first, identify after.

## Open questions
1. **Bond details (proposal):** grows from doing things together, never drops, shows as behaviour and looks at the Haven.
2. **Haven areas:** which ones. Suggested: water, meadow, woods, barn and yard, night corner. Every creature needs one.
3. **Puzzle bosses vs. favourites:** swapping teams pulls against getting attached. Boss puzzles need more than one solution.
4. **Winter:** what there is to do when little can be scanned outside.
5. **Restoration (proposal):** the Haven starts shabby and gets fixed up, with every area usable from the start. The explorer could send postcards, and subdued bosses could visit.

## Build order (approved Dec 31, 2026)
1. Collecting, saving, backup and the four looks tiers.
2. Phone speed test page, plus the test-lab filter by animal group.
3. Dex, real-life rarity, special reveal, first-find bonus.
4. A simple Haven with a big Scan button.
5. One small grid fight to test whether movement is fun.
6. Emotes for bird and four-legged.
7. Duplicate pieces and paint.

After the fight test, expeditions come first (Claude's suggestion). Details for each stage are in `PLAN.md`.

Real play starts once the game is mostly built, on the phone. Until then everything made is test data.

## Come back to: art style and shape variety (important, parked)

**Style G chosen, not built.** HD pixel art with soft texture and half-cute proportions.
- Settings: 160px (96px in the Haven), 10 shades (`q:10`), texture strength `bump:.45`, highlight `spec:.8`, edge light `rim:.8`, contrast `con:1.12`, natural-style eyes, outlines kept. Proportions: head x1.17, legs x0.82, eyes x1.05.
- Estimated Pixel 7 time for one 24-frame creature: about 6 s at 160px, about 2 s at 96px (worked out from desktop timing, not measured on the phone).
- Fabled creatures get an upgrade: style I's warm edge light (`rim:1.9`, colour 255,206,140).
- Also fix: raccoon eyes lost in the mask, owl glowing eyes looking like goggles.
- Prototype code: `art-style-G-prototype.md` in the Claude project. Saved creatures will redraw in the new style, so nothing is lost by waiting.

**Sameness (raised by the owner, not yet solved).** Something still feels off: circle heads, circle eyes. The code agrees: nearly every body type builds its head as one ball, and eyes are placed by one shared rule. Style G changes shading, not shapes, and its bigger heads and eyes could make this more noticeable. Ideas (Claude's, not approved), smallest job first:
1. Eyes: almond, slanted, tiny dots, tall ovals, heavy lids and brows; forward-facing for predators, side-set for prey.
2. Heads built from a few pieces: fox wedge, lynx cheek ruffs, flat frog face, snake taper.
3. More variety in body stance and build (the biggest job).

1 and 2 are best done before emotes, which are posed on these shapes. A before-and-after sample (lynx, jay, turtle, fox) was offered and not yet made; Opus recommended.

**Owner's call: visuals come later. Work on parts that don't depend on them first.**
