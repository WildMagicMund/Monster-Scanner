# Wildholt

A personal creature-scanning game: scan real animals and plants, get pixel-art creatures.
Read `PLAN.md` (how it is built, what is next) and `DESIGN.md` (what the game should be) before starting work.

## Rules for working with the owner
- Always ask before editing anything. Until they say yes, treat an edit request as queued.
- Before every update, say whether switching to Opus is recommended, or whether a lesser model than the current one could safely do it. Say this before editing.
- A message sentence starting with `--` means "note this for the next update, don't do it yet". Add it to the queue in `PLAN.md` with the next approved change, and remind the owner of any not yet recorded.
- When they suggest something or bring an idea, give honest feedback, good or bad. Keep it brief unless more is worth it. Push back when warranted.
- They are a beginner with code and Git. Explain plainly, give exact steps for anything they must do, and don't talk down.
- Be concise. Don't guess; say when you don't know or haven't tested something.
- Free or nearly free only. No paid services.
- Priority for species: ones that can actually be scanned, especially in Ontario.

## Before changing code
- Follow "Rules that protect the collection" and the version-number rule in `PLAN.md`.
- The site is GitHub Pages. A change only goes live once it is on `main`. If you push a branch, tell the owner how to merge it.
- This repo is public. Never commit API keys or personal photos.

## Docs
- `DESIGN.md` and `PLAN.md` in this repo are the up-to-date copies. Update them (with permission) when decisions change.

## Where things stand (Jan 1, 2027)
- v14 (bird and plant second opinions) is on `main`. The owner said scanning seemed to work on the Pixel 7 in v13.
- v15 (the first grid fight test) is on `main`. The owner found it barebones and boring.
- v16 (the fight rebuilt with frog, moose and beaver) is built on a branch. Check whether it has been merged.
- Not tested yet: the bird helper's speed and memory on the phone, and Pl@ntNet with a real key.
- The owner doesn't want to hunt for things to scan. Test with public iNaturalist photos instead.
- Next: the owner plays the fight on the phone and says whether the setups are fun. Change or keep it from that before building expeditions, bosses or more moves. Opus.
- Visuals are parked: come back to art style and shape variety (see `DESIGN.md`). The style G prototype code is saved in the owner's Claude project as `art-style-G-prototype.md`; ask for it when that work starts.
