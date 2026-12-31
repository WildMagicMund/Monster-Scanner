// Saving: keeps the collection on this device and makes backups. Used by index.html.
const Save = (() => {
  const version = 11;               // must match VERSION in index.html
  const FORMAT = 1;                // goes up only when the shape of a saved creature changes
  const APP = 'MonsterScanner';
  let opening;

  function open() {
    return opening ??= new Promise((ok, fail) => {
      const ask = indexedDB.open('monsterscanner', 2);
      ask.onupgradeneeded = () => {
        const have = ask.result.objectStoreNames;
        if (!have.contains('creatures')) ask.result.createObjectStore('creatures', { keyPath: 'id' });
        if (!have.contains('dex')) ask.result.createObjectStore('dex', { keyPath: 'name' });
      };
      ask.onsuccess = () => { ask.result.onversionchange = () => ask.result.close(); ok(ask.result); };
      ask.onerror = () => { opening = null; fail(ask.error); };
    });
  }

  // Runs one job on the saved creatures and finishes only when it is safely stored.
  async function run(mode, job, store = 'creatures') {
    const db = await open();
    return new Promise((ok, fail) => {
      const t = db.transaction(store, mode), result = job(t.objectStore(store));
      t.oncomplete = () => ok(result?.result);
      t.onerror = t.onabort = () => fail(t.error || new Error('Saving failed'));
    });
  }

  // Brings creatures saved by older versions up to date. Later stages add steps here.
  const upgrade = c => c;

  const all = async () => (await run('readonly', s => s.getAll())).map(upgrade)
    .sort((a, b) => b.found.localeCompare(a.found));
  const put = c => run('readwrite', s => s.put(c));
  const remove = ids => run('readwrite', s => { for (const id of ids) s.delete(id); });

  // ---------- Dex: one entry per species found. It outlives the creature, photo included. ----------
  const dex = () => run('readonly', s => s.getAll(), 'dex');
  const entryFor = c => ({ name: c.species, sci: c.sci, found: c.found, photo: c.photo, nick: c.nick, test: !!c.test });
  // A real find replaces a test one. Otherwise the earliest entry stays for good.
  const better = (now, old) => !old || (old.test && !now.test) || (old.test === now.test && now.found < old.found);

  async function record(entries) {
    const old = new Map((await dex()).map(e => [e.name, e])), add = new Map();
    for (const e of entries) if (better(e, add.get(e.name) ?? old.get(e.name))) add.set(e.name, e);
    if (add.size) await run('readwrite', s => { for (const e of add.values()) s.put(e); }, 'dex');
    return [...add.keys()].filter(name => !old.has(name) || old.get(name).test);
  }
  // Fills the dex from creatures already kept (needed once after updating, and after restoring).
  // "Some kind of bird" has no scientific name, so it does not count.
  const syncDex = async () => record((await all()).filter(c => c.sci).map(entryFor));
  // Keeps a creature and notes its species. Returns true when that species is new to the dex.
  async function keep(c) {
    await put(c);
    return c.sci ? (await record([entryFor(c)])).length > 0 : false;
  }
  const removeDex = names => run('readwrite', s => { for (const n of names) s.delete(n); }, 'dex');

  function create(fields) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    return { id, format: FORMAT, found: new Date().toISOString(), ...fields };
  }

  // Asks the browser not to clear the saves when the device runs low on space.
  async function protect() {
    try { return await navigator.storage.persisted() || await navigator.storage.persist(); } catch { return false; }
  }

  async function backup() {
    const creatures = await all(), found = await dex();
    const text = JSON.stringify({ app: APP, format: FORMAT, made: new Date().toISOString(), creatures, dex: found });
    return { count: creatures.length, species: found.length, blob: new Blob([text], { type: 'application/json' }) };
  }

  const usable = c => c && typeof c.id === 'string' && typeof c.found === 'string' && typeof c.nick === 'string' &&
    typeof c.species === 'string' && Number.isInteger(c.tier) && typeof c.look?.animal === 'string' &&
    Array.isArray(c.look.types) && typeof c.look.traits === 'object';

  // Adds what is missing. Creatures already here are left exactly as they are.
  async function restore(text) {
    let file;
    try { file = JSON.parse(text); } catch { throw new Error('That file is not a MonsterScanner backup.'); }
    if (file?.app !== APP || !Array.isArray(file.creatures)) throw new Error('That file is not a MonsterScanner backup.');
    if (file.format > FORMAT) throw new Error('That backup is from a newer version of the game. Update the game first.');
    const here = new Set((await all()).map(c => c.id));
    const good = file.creatures.filter(usable), fresh = good.filter(c => !here.has(c.id));
    await run('readwrite', s => { for (const c of fresh) s.put(c); });
    const usableEntry = e => e && typeof e.name === 'string' && typeof e.sci === 'string' && typeof e.found === 'string';
    if (Array.isArray(file.dex)) await record(file.dex.filter(usableEntry));
    await syncDex();
    return { added: fresh.length, already: good.length - fresh.length, damaged: file.creatures.length - good.length };
  }

  return { version, create, all, put, keep, remove, dex, syncDex, removeDex, protect, backup, restore };
})();
