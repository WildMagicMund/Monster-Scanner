# Wildholt

`DESIGN.md` decides what the game should be. This file covers how it is built and what comes next.

## Constraints
No money spent. Phone: Pixel 7. Testing mostly on PC. Web page on GitHub Pages, files uploaded by hand. Real play starts on the phone once the game is mostly built.

## Files
- index.html: the page, scanning, looks tiers, collection screen, dev tools
- save.js: stores the collection on the device, backup and restore
- creature-lab.html: looks test page with a filter by animal group. Reads creatures.js
- speed.html: times creature drawing on a device, for planning animation
- creatures.js: art engine, parts and elements
- species.js: the species list (one line per species), rarity lists and the protected-in-Ontario list
- helpers.js: second opinions for birds and plants, and how they are blended with the main model
- bird-vectors.bin: prepared bird names for the bird helper. Remake it with make-bird-vectors.py after adding or renaming a bird (ask Claude to do this)
- species-vectors.bin: prepared species names for faster loading. Remake it with the "Save species file" dev button after adding species

When a version changes, raise all of these together: the heading, `VERSION` and every `?v=` number in index.html, `version` in save.js and helpers.js, and the `?v=` numbers in speed.html and creature-lab.html. The page shows a warning if save.js or helpers.js doesn't match.

## Rules that protect the collection
- A creature saves its finished look, not just its random seed. New parts, elements and odds can't change it. Better drawings do show up on it.
- Never delete or rename a part, pattern, element or body in creatures.js once creatures may use it. A species' common name can change if its scientific name stays.
- The Dex is stored apart from the creatures and keyed by species name, so releasing a creature keeps its entry and photo.
- Looks tiers are saved as numbers 1 to 4, so their names can change at any time.
- If the shape of a saved creature changes, raise FORMAT in save.js and add a step to upgrade().
- Browser storage is shared by every site on wildmagicmund.github.io. The database is called "monsterscanner". That and the backup "app" name "MonsterScanner" are hidden leftovers of the old title. Never rename them: the collection would look empty and old backups would stop working.

## Looks tiers (looks only, never strength)
| Tier | Things that differ from the real animal | Odds |
|---|---|---|
| Plain | 0 or 1 | 65% |
| Unusual | 2 | 23% |
| Bizarre | 3 | 9% |
| Fabled | 4 or more | 3% |

## Stages
1. Collection, backup, looks tiers: built in v8
2. Phone speed test page, lab filter by group, Take photo button: done. Save photo button added in v10.
   Pixel 7 results (v9): 96px 57 ms a frame, 128px 123 ms, 160px 172 ms; 24 frames take 1.4 to 4.1 s and 94 to 170 KB. Background drawing works. Use 96px in the Haven
3. Dex, real-life rarity, rare reveal, first-find bonus, protected badge, species.js: built in v11.
   First find: the Dex keeps your own photo for good, and the creature comes out at least Unusual. Unfound species stay hidden.
   Rarity is a judgement call. The badge follows Ontario Regulation 60/26 (checked Dec 31, 2026), which replaced the old at-risk list and has no "special concern" class, so snapping turtle has no badge. Flashier reveal effects wait for the visuals pass
3b. Scanning help: built in v12. Lean toward common and in-season species (weights and season lists are judgement calls), search the list, up to 3 angles, identify later (database "wildholt-later", not in backups), miss log (localStorage, download from dev tools)
3c. Second opinions: built in v14. The main model (BioCLIP) decides the kind of thing; a helper only reorders species inside its own group, so non-birds can't become birds. The lean is applied once, after blending. Any trouble falls back to the main model.
   Birds: WingCLIP-0.3 by John Lian (CC BY-NC 4.0, non-commercial only, keep the credit on the page). About 39 MB, downloaded at the first likely bird, runs on the device.
   Plants: Pl@ntNet, only with the owner's key (localStorage "wildholt-plantnet-key", not in backups). 500 free a day. Their site says photos aren't stored or used for training (checked Jan 1, 2027).
   Photo test, Jan 1, 2027: 440 recent iNaturalist bird photos, half to set the blend, half to check it. On the checking half (220) the first guess was right 76% before and 89% after; top three 87% and 94%. 134 photos of other things came out the same as before. Both models learned from iNaturalist, so real life may be a little lower.
   The plant blend strength is a guess, tried only with made-up replies.
4. Simple Haven: built in v13. Home screen with four creatures (newest by default, swap from their card; choice kept in localStorage "wildholt-team", not in backups), bounce and blink, big Scan button, count of photos waiting
5. One small grid fight with 4 or 5 body types and still pictures. Opus
6. Emotes for bird and four-legged, three each, then plants, then the rest over time. Opus
7. Duplicates: keep it or take a piece, whole-body paint (Sonnet), then single-part paint (Opus)

After the fight test: expeditions first, then the rest of the design doc.

## Known facts for the emotes stage
- The engine zooms to fit each frame, so a creature shrinks when its wings open. Use one frame size for a whole animation.
- Markings are placed by position in space, so they slide when a limb moves. Look them up at the limb's resting position.
- Legs and folded bird wings aren't labelled. Ears, headgear, mouth, back, tail and wings can be labelled in buildRig.
- Eyes are stamped on last, so blinks and eye expressions cost almost nothing.
- Drawing works in a background worker.

## Ideas for later
Small element perks that are never simply stronger (Tide crosses water). Eggs and breeding, plant items, AI names and descriptions, habitats and seasons, trading codes.

## Remove before sharing
The "Dev tools" block in index.html.

## Queued
1. Plants that aren't on the list: let Pl@ntNet's answer make a creature, with looks built from the plant family and a few new plant shapes. Opus
2. Check the plant blend strength once there is a real key
