// Second opinions: a bird model on the device, and Pl@ntNet online for plants. Used by index.html.
// The main model decides what KIND of thing it is. A helper only changes the order inside its own group,
// so a bird helper can never turn a squirrel into a bird. No page code in here.
const Helpers = (() => {
  const version = 16;               // must match VERSION in index.html

  // How much each side counts: score = main * (main model) + helper * (log of the helper's score).
  // "bird" was set on real photos (see PLAN.md). "plant" is a guess until it is tried with a real key.
  const STRENGTH = { bird: { main: .3, helper: .75 }, plant: { main: .35, helper: 1 } };
  const FLOOR = Math.log(.002);      // for species the helper did not mention at all

  function softmax(scores) {
    const max = Math.max(...scores), e = scores.map(x => Math.exp(x - max)), sum = e.reduce((a, b) => a + b, 0);
    return e.map(x => x / sum);
  }

  // species: the list. raw: the main model's score for each. lean: a log weight for each (0 = no lean).
  // helper: null, or { group, scores: Map of scientific name to log score, off: share given to things not on the list }.
  // Returns every species with its chance, best first. "off" is the chance of the group without a listed species.
  function blend(species, raw, lean, helper = null, strength = STRENGTH[helper?.group]) {
    const before = softmax(raw.map((x, i) => x + lean[i]));
    const best = (p, ok = () => true) => p.reduce((b, x, i) => ok(i) && (b < 0 || x > p[b]) ? i : b, -1);
    const inGroup = i => species[i].group === helper.group;
    const sorted = p => species.map((s, i) => ({ ...s, p: p[i] })).sort((a, b) => b.p - a.p);
    if (!helper) return { ranked: sorted(before), off: 0, main: species[best(before)].name, second: null, agree: null };

    const members = species.map((_, i) => i).filter(inGroup);
    const mass = members.reduce((a, i) => a + before[i], 0), off = helper.off || 0;
    const said = i => helper.scores.get(species[i].sci) ?? FLOOR;
    const inside = softmax(members.map(i => strength.main * raw[i] + strength.helper * said(i) + lean[i]));
    const p = [...before];
    members.forEach((i, n) => p[i] = mass * (1 - off) * inside[n]);
    const ranked = sorted(p);

    const mainPick = species[best(before, inGroup)].name;
    const named = members.filter(i => helper.scores.has(species[i].sci));
    const top = named.reduce((b, i) => b < 0 || said(i) > said(b) ? i : b, -1);
    const second = top < 0 ? null : species[top].name;
    // When they disagree, both favourites stay among the three that are offered.
    if (second && second !== mainPick && species.find(s => s.name === ranked[0].name).group === helper.group) {
      const keep = [mainPick, second], head = ranked.slice(0, 3).map(r => r.name);
      for (const name of keep) {
        if (head.includes(name)) continue;
        const out = head.findLastIndex(n => !keep.includes(n));
        const [r] = ranked.splice(ranked.findIndex(x => x.name === name), 1);
        ranked.splice(out, 0, r);
        head.splice(out, 0, name); head.length = 3;
      }
    }
    return { ranked, off: mass * off, main: mainPick, second, agree: second ? second === mainPick : null };
  }

  // ---------- Birds: WingCLIP-0.3 by John Lian, CC BY-NC 4.0 ----------
  // bird-vectors.bin: 4 bytes of header length, a JSON header, 768 numbers per bird, then 768 for the bird check.
  function readBirds(data) {
    const size = new DataView(data).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size)));
    if (data.byteLength !== 4 + size + (head.sci.length + 1) * 3072) throw new Error('bird-vectors.bin has the wrong size');
    const row = i => new Float32Array(data.slice(4 + size + i * 3072, 4 + size + (i + 1) * 3072));
    return { sci: head.sci, rows: head.sci.map((_, i) => row(i)), probe: { ...head.probe, coef: row(head.sci.length) } };
  }
  const dot = (a, b) => { let d = 0; for (let j = 0; j < a.length; j++) d += a[j] * b[j]; return d; };

  // Turns what the bird model saw into scores. Null when its own check says this is no bird.
  function birdOpinion(seen, birds) {
    const size = Math.hypot(...seen), v = seen.map(x => x / size), { coef, bias, a, b, threshold } = birds.probe;
    if (1 / (1 + Math.exp(-(a * (dot(coef, v) + bias) + b))) < threshold) return null;
    return { group: 'bird', off: 0, scores: new Map(birds.sci.map((s, i) => [s, 100 * dot(birds.rows[i], v)])) };
  }

  // ---------- Plants: Pl@ntNet (my.plantnet.org), needs a free key and the internet ----------
  const ALSO = { 'lycopodium obscurum': 'dendrolycopodium obscurum' };   // their name: our name
  const tidy = name => { const n = name.toLowerCase().replace(/×/g, ' ').trim().split(/\s+/).slice(0, 2).join(' '); return ALSO[n] ?? n; };
  const SAME_GENUS = .3;             // credit for the right kind of plant but another species

  function plantOpinion(results, species) {
    const plants = species.filter(s => s.group === 'plant'), share = new Map();
    const add = (s, x) => share.set(s.sci, (share.get(s.sci) || 0) + x);
    let off = 0, unlisted = null;
    for (const [n, r] of results.entries()) {
      const name = tidy(r.species.scientificNameWithoutAuthor), genus = name.split(' ')[0];
      const exact = plants.find(s => tidy(s.sci) === name || s.sci.toLowerCase() === genus);
      if (exact) { add(exact, r.score); continue; }
      const kin = plants.filter(s => tidy(s.sci).split(' ')[0] === genus);
      for (const s of kin) add(s, r.score * SAME_GENUS / kin.length);
      off += r.score * (kin.length ? 1 - SAME_GENUS : 1);
      if (!n) unlisted = `${r.species.commonNames?.[0] ?? name} (${r.species.scientificNameWithoutAuthor})`;
    }
    return { group: 'plant', off: Math.min(off, 1), unlisted,
             scores: new Map([...share].map(([sci, x]) => [sci, Math.log(Math.max(x, .002))])) };
  }

  // photos: JPEG blobs of the same plant. Throws an Error with a message fit for the page.
  async function askPlantNet(photos, key, species) {
    const form = new FormData();
    photos.forEach((p, i) => form.append('images', p, `plant${i + 1}.jpg`));
    let res;
    try {
      res = await fetch(`https://my-api.plantnet.org/v2/identify/all?nb-results=10&lang=en&api-key=${encodeURIComponent(key)}`,
        { method: 'POST', body: form, signal: AbortSignal.timeout(15000) });
    } catch (e) {
      throw new Error(e.name === 'TimeoutError' ? 'Pl@ntNet took too long'
        : "Pl@ntNet could not be reached (no internet, or this site isn't allowed in your key's settings)");
    }
    if (res.status === 404) throw new Error("Pl@ntNet didn't see a plant");
    if (res.status === 401 || res.status === 403) throw new Error('Pl@ntNet refused the key');
    if (res.status === 429) throw new Error("today's free Pl@ntNet scans are used up");
    if (!res.ok) throw new Error(`Pl@ntNet had a problem (${res.status})`);
    const body = await res.json().catch(() => null);
    if (!Array.isArray(body?.results) || !body.results.length) throw new Error('Pl@ntNet sent no answer');
    return plantOpinion(body.results, species);
  }

  return { version, blend, readBirds, birdOpinion, plantOpinion, askPlantNet };
})();
