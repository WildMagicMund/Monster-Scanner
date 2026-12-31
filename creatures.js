// Creature generator: art engine, parts, types and species. Used by index.html.
/* ===== 1. ENGINE: turns soft 3D shapes into pixel art. Rarely needs changing. ===== */
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const norm = v => { const l = Math.hypot(...v) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

function rngFrom(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const f = () => {
    h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  f(); f();
  f.pick = list => list[Math.floor(f() * list.length)];
  f.range = (a, b) => a + f() * (b - a);
  return f;
}
const hash3 = (x, y, z) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u*u*(3-2*u); v = v*v*(3-2*v); w = w*w*(3-2*w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash3(i,j,k), hash3(i+1,j,k), u), L(hash3(i,j+1,k), hash3(i+1,j+1,k), u), v),
           L(L(hash3(i,j,k+1), hash3(i+1,j,k+1), u), L(hash3(i,j+1,k+1), hash3(i+1,j+1,k+1), u), v), w);
}
function cells(x, y, z) {            // distance to nearest and second nearest random dot
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let a = 9, b = 9;
  for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++) {
    const X = i+dx, Y = j+dy, Z = k+dz;
    const d = Math.hypot(X + hash3(X,Y,Z) - x, Y + hash3(X+91,Y,Z) - y, Z + hash3(X,Y+57,Z) - z);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return [a, b];
}

// Colours: OKLCH keeps every ramp evenly bright whatever the hue.
function hexToLch(hex) {
  const c = [1,3,5].map(i => parseInt(hex.slice(i, i+2), 16) / 255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055) ** 2.4);
  const l = Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]);
  const m = Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]);
  const s = Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]);
  const a = 1.9779984951*l-2.428592205*m+.4505937099*s, b = .0259040371*l+.7827717662*m-.808675766*s;
  return [.2104542553*l+.793617785*m-.0040720468*s, Math.hypot(a, b), Math.atan2(b, a) * 360 / TAU];
}
function lchToRgb([L, C, H]) {
  for (;;) {
    const a = C * Math.cos(H*TAU/360), b = C * Math.sin(H*TAU/360);
    const l = (L+.3963377774*a+.2158037573*b)**3, m = (L-.1055613458*a-.0638541728*b)**3, s = (L-.0894841775*a-1.291485548*b)**3;
    const c = [4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.707614701*s];
    if (C < .01 || c.every(v => v > -.002 && v < 1.002))
      return c.map(v => Math.round(255 * clamp(v <= .0031308 ? 12.92*v : 1.055 * clamp(v)**(1/2.4) - .055)));
    C *= .93;
  }
}
const toward = (h, t, k) => h + ((((t - h) % 360) + 540) % 360 - 180) * k;
// Six shades: outline, deep shadow, shadow, base, light, highlight. Shadows lean blue, lights lean yellow.
function ramp([L, C, H], kind) {
  L = clamp(L, .26, .93);
  if (kind === 'glow') return [[L-.3,C,toward(H,30,.2)],[L-.12,C*1.1,H],[L-.04,C*1.1,H],[L+.04,C,H],[L+.12,C*.8,toward(H,95,.3)],[.97,C*.35,toward(H,95,.4)]].map(lchToRgb);
  const g = kind === 'metal' ? 1.5 : 1, up = (.985 - L), dn = Math.min(1, L / .55);
  return [
    [Math.max(.13, L*.32), C*.6+.012, toward(H,285,.35)], [L-.25*g*dn, C*.9+.01, toward(H,285,.24)],
    [L-.125*g*dn, C*1.02, toward(H,285,.11)], [L, C, H],
    [L+Math.min(.085*g, up*.6), C*.95, toward(H,95,.12)], [L+Math.min(.17*g, up*.95), C*.72, toward(H,95,.22)],
  ].map(lchToRgb);
}

// A Rig is just a list of shapes. x = forward, y = up, z = sideways, ground is y = 0.
class Rig {
  constructor() { this.p = []; this.eyes = []; this.lines = []; }
  add(o) { this.p.push(o); return o; }
  // soft ball: centre, radii, optional [long axis, width axis]
  ball(m, k, c, r, axes) {
    let A = [1,0,0], B = [0,1,0];
    if (axes) { A = norm(axes[0]); const N = norm(cross(A, axes[1])); B = cross(N, A); }
    return this.add({ t: 0, m, k, c, r, A, B, N: cross(A, B), mid: c, R: Math.max(...r) });
  }
  // tapering limb; flat = [direction, how many times thinner]
  limb(m, k, a, b, ra, rb, flat) {
    const mid = a.map((v, i) => (v + b[i]) / 2);
    return this.add({ t: 1, m, k, a, b, ra, rb, n: flat ? norm(flat[0]) : null, f: flat ? flat[1] : 1,
      mid, R: Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]) / 2 + Math.max(ra, rb) });
  }
  chain(m, k, pts, r0, r1, flat, bulge = 0) {
    const n = pts.length - 1, R = i => (r0 + (r1 - r0) * i / n) + bulge * Math.sin(Math.PI * i / n);
    for (let i = 0; i < n; i++) this.limb(typeof m === 'function' ? m(i, n) : m, k, pts[i], pts[i+1], R(i), R(i+1), flat);
  }
  // faceted gem / spike
  gem(m, c, dir, len, w, k = 0) {
    const A = norm(dir), B0 = Math.abs(A[1]) > .9 ? [1,0,.3] : [0,1,0];
    const N = norm(cross(A, B0)), B = cross(N, A);
    return this.add({ t: 2, m, k, c, r: [len, w, w], A, B, N, mid: c, R: Math.max(len, w), g: Math.hypot(1/len, 1/w, 1/w) });
  }
  both(f) { f(1); f(-1); }
}

function dist(o, x, y, z) {
  if (o.t === 1) {
    const a = o.a, b = o.b;
    let px = x-a[0], py = y-a[1], pz = z-a[2], q = 0;
    const bx = b[0]-a[0], by = b[1]-a[1], bz = b[2]-a[2];
    if (o.n) { q = (px*o.n[0]+py*o.n[1]+pz*o.n[2]) * (o.f-1); px += o.n[0]*q; py += o.n[1]*q; pz += o.n[2]*q; }
    const h = clamp((px*bx+py*by+pz*bz) / (bx*bx+by*by+bz*bz+1e-9));
    const d = Math.sqrt((px-bx*h)**2+(py-by*h)**2+(pz-bz*h)**2) - (o.ra+(o.rb-o.ra)*h);
    if (!o.n) return d;
    return Math.max(d / o.f, Math.sqrt((x-o.mid[0])**2+(y-o.mid[1])**2+(z-o.mid[2])**2) - o.R);
  }
  const X = x-o.c[0], Y = y-o.c[1], Z = z-o.c[2], A = o.A, B = o.B, N = o.N, r = o.r;
  const u = (X*A[0]+Y*A[1]+Z*A[2])/r[0], v = (X*B[0]+Y*B[1]+Z*B[2])/r[1], w = (X*N[0]+Y*N[1]+Z*N[2])/r[2];
  if (o.t === 2) return (Math.abs(u)+Math.abs(v)+Math.abs(w)-1) / o.g;
  const k0 = Math.sqrt(u*u+v*v+w*w), k1 = Math.sqrt((u/r[0])**2+(v/r[1])**2+(w/r[2])**2);
  return k1 < 1e-6 ? -Math.min(...r) : k0*(k0-1)/k1;
}
let hitPrim = null;
function field(list, x, y, z) {
  let D = 99, best = 99; hitPrim = null;
  for (let i = 0; i < list.length; i++) {
    const o = list[i], d = dist(o, x, y, z);
    if (d < best) { best = d; hitPrim = o; }
    if (o.k > 0) { const h = Math.max(o.k - Math.abs(d-D), 0) / o.k; D = Math.min(D, d) - h*h*o.k*.25; }
    else if (d < D) D = d;
  }
  return D;
}
function extent(o, v) {               // how far a shape reaches along direction v
  const dot = a => a[0]*v[0]+a[1]*v[1]+a[2]*v[2];
  if (o.t === 1) return [Math.min(dot(o.a)-o.ra, dot(o.b)-o.rb), Math.max(dot(o.a)+o.ra, dot(o.b)+o.rb)];
  const e = [o.r[0]*dot(o.A), o.r[1]*dot(o.B), o.r[2]*dot(o.N)];
  const s = o.t === 2 ? Math.max(...e.map(Math.abs)) : Math.hypot(...e), c = dot(o.c);
  return [c-s, c+s];
}

/* Draw a rig. opt: size, view (front/side/back), style (pixel/smooth), look (colours, skin, pattern) */
function renderRig(rig, look, opt) {
  const size = opt.size, smooth = opt.style === 'smooth';
  const th = ({ front: 63, side: 14, back: -50 }[opt.view || 'front']) * TAU/360, ph = 13 * TAU/360;
  const flip = opt.view === 'back' ? -1 : 1;
  const V0 = [Math.sin(th), 0, Math.cos(th)], R = [-Math.cos(th)*flip, 0, Math.sin(th)*flip];
  const V = [V0[0]*Math.cos(ph), Math.sin(ph), V0[2]*Math.cos(ph)], U = [-V0[0]*Math.sin(ph), Math.cos(ph), -V0[2]*Math.sin(ph)];
  const P = size < 56 ? rig.p.filter(o => !o.fine) : rig.p, dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const o of P) {
    const a = extent(o, R), b = extent(o, U), c = extent(o, V);
    o.b = o.t === 1 ? o.b : null; o.box = [a[0], a[1], b[0], b[1], c[0], c[1]];
    x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[1]); y0 = Math.min(y0, b[0]); y1 = Math.max(y1, b[1]);
  }
  const pad = smooth ? size*.02+2 : 2, s = (size - pad*2) / Math.max(x1-x0, y1-y0, .4);
  const ox = size/2 - (x0+x1)/2*s, oy = size - pad + y0*s;            // stand on the bottom edge
  const N = size*size, lev = new Float32Array(N), dep = new Float32Array(N).fill(-99), mat = new Array(N).fill(null);
  const Lc = norm([-.5*1, .78, .5]), Lw = [0,1,2].map(i => R[i]*Lc[0]+U[i]*Lc[1]+V[i]*Lc[2]);
  const px = 1/s, T = 8;
  for (let ty = 0; ty < size; ty += T) for (let tx = 0; tx < size; tx += T) {
    const ax = (tx-1-ox)/s, bx = (tx+T+1-ox)/s, by = (oy-ty+1)/s, ay = (oy-ty-T-1)/s;
    const list = P.filter(o => o.box[1]+o.k > ax && o.box[0]-o.k < bx && o.box[3]+o.k > ay && o.box[2]-o.k < by);
    if (!list.length) continue;
    const near = Math.max(...list.map(o => o.box[5]+o.k)), far = Math.min(...list.map(o => o.box[4]-o.k));
    for (let y = ty; y < Math.min(ty+T, size); y++) for (let x = tx; x < Math.min(tx+T, size); x++) {
      const sx = (x+.5-ox)/s, sy = (oy-y-.5)/s;
      let t = near, d = 9, X, Y, Z;
      for (let i = 0; i < 70 && t > far; i++) {
        X = R[0]*sx+U[0]*sy+V[0]*t; Y = R[1]*sx+U[1]*sy+V[1]*t; Z = R[2]*sx+U[2]*sy+V[2]*t;
        d = field(list, X, Y, Z);
        if (d < px*.22) break;
        t -= Math.max(d*.88, px*.1);
      }
      if (d >= px*.3) continue;
      const o = hitPrim, e = Math.max(.006, px*.5);
      const g = field(list,X,Y,Z);
      let n = norm([field(list,X+e,Y,Z)-g, field(list,X,Y+e,Z)-g, field(list,X,Y,Z+e)-g]);
      const i = y*size+x;
      let m = look.surface(o, X, Y, Z, n) || o.m, glow = look.kinds[m] === 'glow', v = dot(n, Lw)*.5+.5;
      let occ = 1;
      for (const q of [.09,.22,.42]) occ = Math.min(occ, .35 + clamp(field(P, X+n[0]*.03+Lw[0]*q, Y+n[1]*.03+Lw[1]*q, Z+n[2]*.03+Lw[2]*q)/q*1.5)*.65);
      v = v * (.55+.45*occ) + look.grain(o, m, X, Y, Z, n, s);
      if (glow) v = .45 + v*.5;
      lev[i] = v; dep[i] = t; mat[i] = m;
    }
  }
  // shade -> palette step
  const out = new Uint8ClampedArray(N*4), cut = [.27,.47,.69,.885], step = new Int8Array(N);
  for (let i = 0; i < N; i++) if (mat[i]) { let q = 1; for (const c of cut) if (lev[i] > c) q++; step[i] = q; }
  if (!smooth) for (let pass = 0; pass < 2; pass++) for (let y = 1; y < size-1; y++) for (let x = 1; x < size-1; x++) {
    const i = y*size+x; if (!mat[i]) continue;                         // tidy lone stray pixels
    const nb = [i-1,i+1,i-size,i+size];
    if (nb.every(j => mat[j] && (mat[j] !== mat[i] || step[j] !== step[i]))) { const j = nb[pass]; mat[i] = mat[j]; step[i] = step[j]; }
  }
  const put = (i, c, a = 255) => { out[i*4] = c[0]; out[i*4+1] = c[1]; out[i*4+2] = c[2]; out[i*4+3] = a; };
  const W = smooth ? Math.max(1, Math.round(size/150)) : 1, gap = .13 * look.unit;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y*size+x, near = [];
    for (let w = 1; w <= W; w++) { if (x>=w) near.push(i-w); if (x<size-w) near.push(i+w); if (y>=w) near.push(i-w*size); if (y<size-w) near.push(i+w*size); }
    if (!mat[i]) { const j = near.find(j => mat[j]); if (j !== undefined) put(i, look.ramps[mat[j]][0]); continue; }
    const r = look.ramps[mat[i]];
    if (near.some(j => mat[j] && dep[j] - dep[i] > gap)) { put(i, r[size < 56 ? 1 : 0]); continue; }  // line where one part overlaps another
    if (smooth) {
      const f = clamp(1 + (lev[i]-.15)/.85*4, 1, 4.99), a = Math.floor(f), c = r[a].map((v, q) => v + (r[Math.min(5,a+1)][q]-v)*(f-a)); put(i, c);
    } else put(i, r[step[i]]);
  }
  const at = p => [ox + dot(p,R)*s, oy - dot(p,U)*s, dot(p,V)];
  const blit = (x, y, c, depth, tol) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = y*size+x; if (!mat[i] || dep[i] > depth + tol) return; put(i, c);
  };
  // thin drawn lines such as mouths
  for (const l of rig.lines) {
    if (size < 56) break;
    for (let k = 1; k < l.pts.length; k++) {
      const a = at(l.pts[k-1]), b = at(l.pts[k]), n = Math.ceil(Math.hypot(a[0]-b[0], a[1]-b[1]))*2+1;
      for (let q = 0; q <= n; q++) for (let w = 0; w < W; w++) {
        const f = q/n; blit(Math.floor(a[0]+(b[0]-a[0])*f), Math.floor(a[1]+(b[1]-a[1])*f)+w, look.ramps[l.m || 'main'][0], a[2]+(b[2]-a[2])*f, l.tol);
      }
    }
  }
  const image = shut => {
    const keep = out.slice();
    for (const e of rig.eyes) stampEye(e, shut);
    const img = { size, data: out.slice() }; out.set(keep); return img;
  };
  function stampEye(e, shut) {
    const nv = dot(e.n, V); if (nv < .12) return;
    const [cx, cy, cz] = at(e.p), ry = Math.max(size < 56 ? 1.5 : 1.7, e.r*s), rx = Math.max(size < 56 ? 1.1 : 1.2, ry * clamp(nv*1.12, .42, 1) * (e.w || .88));
    const inn = e.mid ? Math.sign(at(e.mid)[0]-cx) || 1 : 0, st = e.style, I = look.ramps.eye, dark = look.ramps.dark, rim = Math.max(1, ry*.16)/ry;
    const lookX = -dot(e.n, R)*.12 + (opt.view === 'back' ? .2 : -.12);
    for (let y = Math.floor(cy-ry-1); y <= cy+ry+1; y++) for (let x = Math.floor(cx-rx-1); x <= cx+rx+1; x++) {
      const u = (x+.5-cx)/rx, v = (y+.5-cy)/ry, q = Math.hypot(u, v); if (q > 1.02) continue;
      let c;
      if (ry < 2.7 && !shut) { blit(x, y, st === 'glow' ? I[4] : v < -.15 && u*(e.mid?1:0) < -.1 ? [255,255,255] : dark[0], cz, e.tol); continue; }
      if (shut) { c = Math.abs(v-.2+u*u*-.25) < 1.1/ry ? dark[0] : look.ramps[e.skin || 'main'][2]; blit(x,y,c,cz,e.tol); continue; }
      const lid = st === 'fierce' ? -.38 + u*inn*.5 : st === 'sleepy' ? -.08 : -2;
      const pu = u - lookX, pv = v - .06;
      if (v < lid) c = v > lid - 1.3/ry ? dark[0] : look.ramps[e.skin || 'main'][2];
      else if (q > 1-rim) c = dark[0];
      else if (st === 'beady') c = dark[v > .3 ? 2 : 1];
      else if (st === 'compound') c = I[((x + (y>>1)) % 2 ? 2 : 3) + (v < -.2 ? 1 : v > .5 ? -1 : 0)];
      else if (st === 'glow') c = I[q < .3 ? 5 : q < .62 ? 4 : 3];
      else {
        const slit = st === 'slit', iris = Math.hypot(pu, pv);
        if (slit) c = Math.abs(pu) < Math.max(.2*(1-Math.abs(pv)), .9/rx) ? dark[0] : I[v < -.1 ? 3 : 4];
        else if (iris < .42) c = dark[0]; else if (iris < .74) c = I[v < 0 ? 2 : 4]; else c = v < -.35 ? [205,212,226] : [250,250,246];
      }
      if (st !== 'glow' && v >= lid && ry > 2.4) { if (Math.hypot(u+.3, v+.36) < Math.max(.27, .75/ry)) c = [255,255,255]; else if (ry > 5 && Math.hypot(u-.3, v-.42) < .16) c = I[5]; }
      blit(x, y, c, cz, e.tol);
    }
  }
  return { open: image(false), shut: image(true) };
}
/* ===== 2. PARTS: every list here can grow. Add an entry and it shows up in the menus. =====
   S holds the "sockets" a body offers: head, back points, tail base, wing base and overall unit size. */
const PARTS = {
  ears: {
    none() {},
    round(r, S) { const h = S.head; r.both(s => { r.ball('main', .06, [h.x-.1*h.r, h.y+.82*h.r, s*.62*h.r], [.3*h.r,.34*h.r,.14*h.r], [[0,1,s*.4],[1,0,0]]); r.ball('belly', .02, [h.x+.02*h.r, h.y+.84*h.r, s*.66*h.r], [.19*h.r,.2*h.r,.1*h.r], [[0,1,s*.4],[1,0,0]]); }); },
    pointed(r, S) { ear(r, S, .85, .34, [-.1,1,.42]); },
    tufted(r, S) { ear(r, S, .85, .36, [-.1,1,.45]); const h = S.head; r.both(s => r.limb('dark', .02, [h.x-.18*h.r, h.y+1.35*h.r, s*.8*h.r], [h.x-.25*h.r, h.y+1.8*h.r, s*.95*h.r], .07*h.r, .015)); },
    long(r, S) { ear(r, S, 1.75, .27, [-.35,1,.22], .12); },
    huge(r, S) { ear(r, S, 1.3, .62, [-.15,.9,.75]); },
    floppy(r, S) { const h = S.head; r.both(s => r.chain('second', .05, [[h.x-.1*h.r,h.y+.75*h.r,s*.6*h.r],[h.x-.05*h.r,h.y+.55*h.r,s*1.05*h.r],[h.x+.05*h.r,h.y-.25*h.r,s*1.15*h.r]], .2*h.r, .26*h.r, [[.2,0,s],2.2])); },
    side(r, S) { const h = S.head; r.both(s => r.chain('main', .05, [[h.x-.3*h.r,h.y+.45*h.r,s*.8*h.r],[h.x-.4*h.r,h.y+.62*h.r,s*1.35*h.r],[h.x-.45*h.r,h.y+.55*h.r,s*1.75*h.r]], .22*h.r, .05*h.r, [[1,.4,0],2.4], .06*h.r)); },
    leafy(r, S) { const h = S.head; r.both(s => leaf(r, 'leaf', [h.x-.1*h.r,h.y+.75*h.r,s*.5*h.r], [-.2,.8,s*.8], h.r*1.2, h.r*.35, [1,.2,0])); },
    gills(r, S) { const h = S.head; r.both(s => [0,1,2].forEach(i => { const e = [h.x-(.55+.1*i)*h.r, h.y+(1.05-.6*i)*h.r, s*(1.45+.1*(i%2))*h.r]; r.chain('accent', .03, [[h.x-.35*h.r,h.y+(.35-.25*i)*h.r,s*.75*h.r], e], .1*h.r, .05*h.r); for (const q of [.5,.75,1]) r.ball('accent', .02, [h.x-.35*h.r+(e[0]-h.x+.35*h.r)*q, h.y+(.35-.25*i)*h.r+(e[1]-h.y-(.35-.25*i)*h.r)*q+.09*h.r, s*.75*h.r+(e[2]-s*.75*h.r)*q], [.1*h.r,.13*h.r,.1*h.r]); })); },
  },
  headgear: {
    none() {},
    antlers(r, S) { const h = S.head, R = h.r; r.both(s => { const b = [h.x-.15*R,h.y+.8*R,s*.35*R], m = [h.x-.5*R,h.y+1.5*R,s*.95*R], t = [h.x-.25*R,h.y+2.3*R,s*1.25*R];
      r.chain('horn', .03, [b, m, t], .13*R, .05*R); r.limb('horn', .03, m, [h.x+.15*R,h.y+2*R,s*.85*R], .09*R, .04*R); r.limb('horn', .03, [h.x-.38*R,h.y+1.9*R,s*1.1*R], [h.x-.75*R,h.y+2.4*R,s*1.5*R], .08*R, .03*R); r.limb('horn', .03, [h.x-.3*R,h.y+1.1*R,s*.6*R], [h.x+.25*R,h.y+1.4*R,s*.6*R], .08*R, .03*R); }); },
    palms(r, S) { const h = S.head, R = h.r; r.both(s => { r.limb('horn', .03, [h.x-.2*R,h.y+.7*R,s*.4*R], [h.x-.3*R,h.y+1.05*R,s*1.2*R], .13*R, .13*R);
      r.limb('horn', .06, [h.x-.3*R,h.y+1.15*R,s*1.25*R], [h.x-.4*R,h.y+1.55*R,s*1.95*R], .3*R, .34*R, [[1,.2,0],3]); [[.35,1.75,1.15],[.05,2.15,1.55],[-.2,2.25,2],[-.3,1.95,2.5],[-.1,1.35,2.6]].forEach(q => r.limb('horn', .04, [h.x-.35*R,h.y+1.5*R,s*1.75*R], [h.x+q[0]*.4*R,h.y+q[1]*R,s*q[2]*R], .13*R, .04*R)); }); },
    horns(r, S) { const h = S.head, R = h.r; r.both(s => r.chain('horn', .03, [[h.x-.05*R,h.y+.75*R,s*.4*R],[h.x-.05*R,h.y+1.2*R,s*.75*R],[h.x+.1*R,h.y+1.65*R,s*.7*R]], .16*R, .03*R)); },
    ram(r, S) { const h = S.head, R = h.r; r.both(s => { const p = []; for (let i = 0; i < 9; i++) { const a = 1.9-i*.62, q = R*(.62-.035*i); p.push([h.x-.35*R+Math.cos(a)*q, h.y+.3*R+Math.sin(a)*q, s*(.75+.06*i)*R]); } r.chain((i) => i % 2 ? 'horn' : 'horn2', .02, p, .23*R, .06*R); }); },
    unicorn(r, S) { const h = S.head, R = h.r; r.chain(i => i % 2 ? 'horn2' : 'horn', .01, [0,1,2,3,4,5].map(i => [h.x+(.45+.13*i)*R, h.y+(.7+.24*i)*R, 0]), .17*R, .03*R); },
    crest(r, S) { const h = S.head, R = h.r; for (let i = 0; i < 4; i++) leaf(r, 'accent', [h.x+(.2-.25*i)*R,h.y+.75*R,0], [-.5-.25*i,1-.12*i,0], R*(1.05-.1*i), R*.17, [1,1,0]); },
    antennae(r, S) { const h = S.head, R = h.r; r.both(s => { const t = [h.x+.75*R,h.y+1.75*R,s*.95*R]; r.chain('dark', .02, [[h.x+.35*R,h.y+.7*R,s*.35*R],[h.x+.4*R,h.y+1.35*R,s*.6*R],t], .06*R, .05*R); r.ball('accent', .02, t, [.14*R,.14*R,.14*R]); }); },
    feathery(r, S) { const h = S.head, R = h.r; r.both(s => leaf(r, 'accent', [h.x+.3*R,h.y+.65*R,s*.3*R], [.25,1,s*.75], R*1.35, R*.3, [1,-.2,0])); },
    clubbed(r, S) { const h = S.head, R = h.r; r.both(s => { r.chain('dark', .02, [[h.x+.45*R,h.y+.5*R,s*.45*R],[h.x+.7*R,h.y+.95*R,s*.95*R],[h.x+1.05*R,h.y+.95*R,s*1.2*R]], .07*R, .07*R); r.ball('dark', .02, [h.x+1.15*R,h.y+.95*R,s*1.25*R], [.19*R,.12*R,.1*R]); }); },
    lure(r, S) { const h = S.head, R = h.r, t = [h.x+1.25*R,h.y+1.4*R,0]; r.chain('main', .04, [[h.x+.1*R,h.y+.85*R,0],[h.x+.35*R,h.y+1.6*R,0],[h.x+.95*R,h.y+1.75*R,0],t], .1*R, .05*R); r.ball('glow', 0, t, [.24*R,.24*R,.24*R]); },
    nosehorn(r, S) { const R = S.head.r, m = S.muzzle; r.chain('horn', .03, [[m.x-.05*R,m.y+.35*R,0],[m.x+.3*R,m.y+.8*R,0],[m.x+.2*R,m.y+1.35*R,0]], .22*R, .03*R); r.limb('horn', .02, [m.x-.4*R,m.y+.55*R,0], [m.x-.35*R,m.y+1*R,0], .13*R, .02*R); },
    sprout(r, S) { const h = S.head, R = h.r; r.limb('leaf', .03, [h.x,h.y+.85*R,0], [h.x-.05*R,h.y+1.35*R,0], .07*R, .06*R); r.both(s => leaf(r, 'leaf', [h.x-.05*R,h.y+1.3*R,0], [.15,.55,s*1], R*.85, R*.27, [1,0,0])); },
    flower(r, S) { const h = S.head, R = h.r, c = [h.x-.05*R,h.y+1.1*R,s0(h)]; for (let i = 0; i < 6; i++) { const a = i*TAU/6; r.ball('accent', .02, [c[0]+.1*R,c[1]+Math.sin(a)*.32*R,c[2]+Math.cos(a)*.32*R], [.12*R,.2*R,.2*R]); } r.ball('horn', 0, [c[0]+.18*R,c[1],c[2]], [.12*R,.17*R,.17*R]); },
  },
  mouth: {
    none() {},
    trunk(r, S) { const R = S.head.r, m = S.muzzle; r.chain('main', .06, [[m.x-.2*R,m.y+.25*R,0],[m.x+.35*R,m.y-.1*R,0],[m.x+.5*R,m.y-.75*R,0],[m.x+.4*R,m.y-1.35*R,0],[m.x+.75*R,m.y-1.55*R,0]], .36*R, .13*R); r.both(s => r.chain('horn', .02, [[m.x-.2*R,m.y-.1*R,s*m.w],[m.x+.25*R,m.y-.6*R,s*(m.w+.1*R)],[m.x+.85*R,m.y-.55*R,s*(m.w+.1*R)]], .12*R, .03*R)); },
    tusks(r, S) { const h = S.head, R = h.r, m = S.muzzle; r.both(s => r.chain('horn', .02, [[m.x-.1*R,m.y-.18*R,s*m.w*.8],[m.x+.08*R,m.y-.12*R,s*(m.w*1.05+.12*R)],[m.x+.12*R,m.y+.32*R,s*(m.w*1.05+.14*R)]], .12*R, .03*R)); },
    fangs(r, S) { const R = S.head.r, m = S.muzzle; r.both(s => r.limb('white', 0, [m.x-.08*R,m.y-.12*R,s*m.w*.55], [m.x-.02*R,m.y-.55*R,s*m.w*.58], .095*R, .02*R)); },
    buckteeth(r, S) { const R = S.head.r, m = S.muzzle; r.both(s => r.limb('white', 0, [m.x-.02*R,m.y-.16*R,s*.085*R], [m.x+.0*R,m.y-.46*R,s*.085*R], .1*R, .085*R, [[1,0,0],1.6])); },
    mandibles(r, S) { const h = S.head, R = h.r; r.both(s => { r.chain('horn', .03, [[h.x+.6*R,h.y+.05*R,s*.4*R],[h.x+1.0*R,h.y+.35*R,s*1.05*R],[h.x+1.6*R,h.y+1.15*R,s*1.15*R],[h.x+1.75*R,h.y+1.95*R,s*.6*R]], .2*R, .05*R); r.limb('horn', .03, [h.x+1.4*R,h.y+.9*R,s*1.12*R], [h.x+1.6*R,h.y+1.05*R,s*.6*R], .12*R, .03*R); }); },
    beard(r, S) { const R = S.head.r, m = S.muzzle; [-1,0,1].forEach(q => leaf(r, 'belly', [m.x-.35*R,m.y-.25*R,q*.18*R], [-.05,-1,q*.2], R*(.9-.2*Math.abs(q)), R*.17, [0,0,1])); },
    whiskers(r, S) { const R = S.head.r, m = S.muzzle, n = r.p.length; r.both(s => [0,1].forEach(i => r.chain('white', 0, [[m.x-.1*R,m.y+.02*R,s*m.w*.8],[m.x-.1*R,m.y+(.08-.2*i)*R,s*(m.w+.55*R)],[m.x-.3*R,m.y+(.0-.4*i)*R,s*(m.w+1*R)]], .035*R, .02*R))); r.p.slice(n).forEach(o => o.fine = 1); },
  },
  back: {
    none() {},
    spines(r, S) { S.back.forEach((b, i) => r.gem('horn', [b.x,b.y+.04*S.u,0], [-.35,1,0], S.u*(.3-.035*Math.abs(i-1.5)), S.u*.09)); },
    quills(r, S) { S.back.forEach((b, i) => [-2,-1,0,1,2].forEach(q => { const n = norm([-.95,.95,q*.55]); const a = [b.x+(q%2)*.05*S.u,b.y-.05*S.u*Math.abs(q)-.03*S.u,q*b.r*.36]; const e = a.map((v,j)=>v+n[j]*S.u*.46); r.limb('second', .02, a, e, .055*S.u, .035*S.u); r.limb('white', 0, e, e.map((v,j)=>v+n[j]*S.u*.12), .035*S.u, .012*S.u); })); },
    plates(r, S) { S.back.forEach((b, i) => leaf(r, 'accent', [b.x,b.y-.08*S.u,(i%2?.07:-.07)*S.u], [-.2,1,i%2?.15:-.15], S.u*(.5-.05*Math.abs(i-1.5)), S.u*.19, [1,0,0])); },
    mane(r, S) { const h = S.head, R = h.r; for (let i = 0; i < 13; i++) { const a = i/13*TAU; leaf(r, 'second', [h.x-.45*R,h.y+Math.sin(a)*.62*R,Math.cos(a)*.62*R], [-.28,Math.sin(a),Math.cos(a)], R*(.95+.12*(i%2)), R*.3, [0,Math.cos(a),-Math.sin(a)], .05); } },
    shell(r, S) { const b = S.back, c = b[1], e = b[2], x = (c.x+e.x)/2, w = c.r; r.ball('shell', .02, [x,(c.y+e.y)/2-w*.35,0], [Math.abs(c.x-e.x)+w*.95,w*.95,w*1.18]); },
    spiral(r, S) { const b = S.back[2], R = S.u*.5, p = []; for (let i = 0; i < 17; i++) { const a = -2.3+i*.62, q = R*(1-i*.052); p.push([b.x+Math.cos(a)*q*.62, b.y+R*.72+Math.sin(a)*q*.62, 0]); } r.chain('shell', .03, p, R*.5, R*.2); },
    sail(r, S) { const n = S.back.length-1; S.back.forEach((b, i) => { r.limb('horn', 0, [b.x,b.y-.05*S.u,0], [b.x-.08*S.u,b.y+S.u*(.62-.09*Math.abs(i-1.5)),0], .035*S.u, .02*S.u); if (i < n) { const c = S.back[i+1]; r.limb('accent', .03, [(b.x+c.x)/2,b.y,0], [(b.x+c.x)/2-.05*S.u,(b.y+c.y)/2+S.u*.3,0], .19*S.u, .17*S.u, [[0,0,1],7]); } }); },
    mushrooms(r, S) { S.back.forEach((b, i) => { const s = S.u*[.2,.27,.2,.15][i%4], z = [.12,-.05,.16,-.1][i%4]*S.u; r.limb('white', .03, [b.x,b.y-.06*S.u,z], [b.x,b.y+s*.8,z*1.3], s*.32, s*.28); r.ball('tcol', 0, [b.x,b.y+s*.95,z*1.3], [s*.85,s*.5,s*.85]); r.ball('white', 0, [b.x+s*.35,b.y+s*1.28,z*1.3+s*.3], [s*.2,s*.13,s*.2]); }); },
    crystals(r, S) { S.back.forEach((b, i) => { const l = S.u*[.36,.5,.4,.28][i%4]; r.gem('tcol', [b.x,b.y+l*.42,0], [-.3+.12*i,1,.05], l, l*.27); r.both(s => r.gem('tcol', [b.x+.05*S.u,b.y+l*.12,s*.15*S.u], [-.15,1,s*.75], l*.62, l*.18)); }); },
    leaves(r, S) { S.back.forEach((b, i) => r.both(s => leaf(r, 'leaf', [b.x,b.y-.05*S.u,s*.04*S.u], [-.35,.8,s*.6], S.u*(.5-.05*i), S.u*.13, [1,.3,0]))); },
    flames(r, S) { S.back.forEach((b, i) => flame(r, [b.x,b.y-.05*S.u,0], S.u*[.36,.52,.44,.32][i%4])); },
    rocks(r, S) { S.back.forEach((b, i) => { r.gem('tcol', [b.x,b.y+.02*S.u,.07*S.u], [.5,.6,.35*(i%2?1:-1)], S.u*.25, S.u*.2); r.gem('tcol', [b.x-.06*S.u,b.y-.02*S.u,-.14*S.u], [-.3,.7,-.6], S.u*.2, S.u*.15); }); },
    clouds(r, S) { const h = S.head; for (let i = 0; i < 9; i++) { const a = i/9*TAU, q = Math.max(.7*h.r, .22*S.u); r.ball('tcol', .06, [S.neck.x,S.neck.y+Math.sin(a)*q*.8,Math.cos(a)*q], [q*.42,q*.42,q*.42]); } },
  },
  tail: {
    none() {},
    stub(r, S) { const t = S.tail; r.ball('second', .06, [t.x-.06*S.u,t.y+.05*S.u,0], [.13*S.u,.13*S.u,.12*S.u]); },
    puff(r, S) { const t = S.tail; r.ball('white', .04, [t.x-.08*S.u,t.y+.05*S.u,0], [.17*S.u,.17*S.u,.17*S.u]); },
    paddle(r, S) { const t = S.tail, u = S.u; r.chain('dark', .06, [[t.x+.05*u,t.y,0],[t.x-.25*u,t.y+.12*u,.1*u]], .13*u, .12*u); r.limb('paddle', .07, [t.x-.42*u,t.y+.3*u,.16*u], [t.x-.62*u,t.y+.72*u,.22*u], .25*u, .29*u, [[1,.45,-.25],3.6]); },
    bushy(r, S) { const t = S.tail, u = S.u; r.chain((i,n) => i >= n-2 ? S.tip : 'main', .1, curve([t.x+.05*u,t.y,0],[t.x-.55*u,t.y-.05*u,.12*u],[t.x-.6*u,t.y+.75*u,.2*u],7), .1*u, .07*u, null, .17*u); },
    ringed(r, S) { const t = S.tail, u = S.u; r.chain(i => i % 2 ? 'dark' : 'main', .05, curve([t.x+.05*u,t.y,0],[t.x-.55*u,t.y-.1*u,.15*u],[t.x-.65*u,t.y+.65*u,.22*u],8), .13*u, .09*u, null, .05*u); },
    curl(r, S) { const t = S.tail, u = S.u; r.chain(i => i > 4 ? 'second' : 'main', .08, [[0,0],[-.25,-.02],[-.45,.18],[-.5,.5],[-.32,.75],[-.1,.7],[-.08,.52],[-.2,.46]].map(q => [t.x+q[0]*u,t.y+q[1]*u,.05*u]), .13*u, .16*u, null, .06*u); },
    long(r, S) { const t = S.tail, u = S.u; r.chain('main', .06, curve([t.x+.05*u,t.y,0],[t.x-.65*u,t.y-.25*u,.15*u],[t.x-.75*u,t.y+.6*u,.3*u],8), .11*u, .045*u); },
    tufted(r, S) { PARTS.tail.long(r, S); const t = S.tail, u = S.u; leaf(r, 'second', [t.x-.75*u,t.y+.5*u,.28*u], [-.1,1,.1], .35*u, .13*u, [1,0,0], .05); },
    lizard(r, S) { const t = S.tail, u = S.u; r.chain('main', .1, curve([t.x+.1*u,t.y,0],[t.x-.6*u,t.y-.12*u,-.1*u],[t.x-.95*u,Math.max(.1*u,t.y-.05*u),.6*u],8), .22*u, .035*u); },
    club(r, S) { const t = S.tail, u = S.u, e = [t.x-.75*u,t.y+.42*u,.2*u]; r.chain('main', .07, curve([t.x+.08*u,t.y,0],[t.x-.6*u,t.y-.2*u,.1*u],e,6), .15*u, .1*u); r.ball('horn', .04, e, [.2*u,.2*u,.2*u]); for (const d of [[-1,.3,0],[0,1,0],[-.3,0,1],[-.3,.1,-1],[.6,.8,.3]]) r.gem('horn', e.map((v,i)=>v+norm(d)[i]*.17*u), d, .17*u, .08*u); },
    fin(r, S) { const t = S.tail, u = S.u; r.limb('main', .1, [t.x+.12*u,t.y,0], [t.x-.25*u,t.y+.03*u,0], .2*u, .1*u); [[-.75,.8],[-1,.15],[-.75,-.6]].forEach(d => leaf(r, 'accent', [t.x-.18*u,t.y+.03*u,0], [d[0],d[1],0], .68*u, .19*u, [d[1],-d[0],0], .05)); },
    feathers(r, S) { const t = S.tail, u = S.u; [-1,-.5,0,.5,1].forEach(q => leaf(r, q % 1 ? 'main' : 'second', [t.x+.08*u,t.y,q*.06*u], [-1,.12,q*.28], .62*u, .1*u, [0,.1,1], .03)); },
    fan(r, S) { const t = S.tail, u = S.u; for (let i = -4; i <= 4; i++) { const a = i*.33, d = [-.3,Math.cos(a),Math.sin(a)]; leaf(r, i % 2 ? 'second' : 'main', [t.x+.05*u,t.y,0], d, .95*u, .15*u, [0,-Math.sin(a),Math.cos(a)], .02); r.ball('accent', 0, [t.x+.09*u+d[0]*.86*u,t.y+d[1]*.9*u,d[2]*.9*u], [.05*u,.08*u,.08*u]); } },
    stinger(r, S) { const t = S.tail, u = S.u; const p = [[0,0],[-.3,.08],[-.5,.35],[-.48,.68],[-.25,.9]].map(q => [t.x+q[0]*u,t.y+q[1]*u,0]); r.chain(i => i % 2 ? 'second' : 'main', .02, p, .15*u, .12*u); r.ball('main', .03, [t.x-.18*u,t.y+.95*u,0], [.14*u,.13*u,.13*u]); r.limb('tcol', .02, [t.x-.1*u,t.y+.95*u,0], [t.x+.16*u,t.y+.8*u,0], .07*u, .01*u); },
    flame(r, S) { const t = S.tail, u = S.u; r.chain('main', .06, curve([t.x+.05*u,t.y,0],[t.x-.55*u,t.y-.2*u,.1*u],[t.x-.62*u,t.y+.35*u,.2*u],6), .11*u, .06*u); flame(r, [t.x-.62*u,t.y+.3*u,.2*u], .6*u); },
  },
  wings: {
    none() {},
    bird(r, S) { const w = S.wing, u = S.u; r.both(s => { [0,1,2,3,4].forEach(i => leaf(r, i < 2 ? 'second' : 'main', [w.x-.03*u*i,w.y,s*w.z], [-.45-.22*i,1-.24*i,s*(1-.05*i)], u*(1.15-.12*i), .15*u, [-1,-.3,0], .03)); r.ball('main', .08, [w.x,w.y+.05*u,s*w.z*1.15], [.16*u,.14*u,.14*u]); }); },
    bat(r, S) { const w = S.wing, u = S.u; r.both(s => { const a = [w.x,w.y,s*w.z*.8], e = [w.x-.1*u,w.y+.62*u,s*(w.z+.5*u)]; r.limb('main', .04, a, e, .07*u, .05*u); [[.05,.55,1.35],[-.1,-.05,1.2],[-.2,-.38,.75]].forEach(q => { const t = [w.x+q[0]*u,w.y+q[1]*u,s*(w.z*.7+q[2]*u)]; r.limb('main', .02, e, t, .04*u, .02*u); }); [[.0,.2,.95],[-.08,.02,.72],[-.05,.12,.4]].forEach(q => r.ball('accent', .1, [w.x-.07*u+q[0]*u,w.y+q[1]*u,s*(w.z*.7+q[2]*u)], [.27*u,.3*u,.03*u], [[0,0,1],[0,1,0]])); }); },
    clear(r, S) { const w = S.wing, u = S.u; r.both(s => { leaf(r, 'clear', [w.x,w.y,s*w.z*.6], [-.45,.8,s*.85], 1.05*u, .22*u, [1,.5,0], .02); leaf(r, 'clear', [w.x-.12*u,w.y-.02*u,s*w.z*.6], [-.95,.35,s*.8], .75*u, .17*u, [.7,.7,0], .02); }); },
    dragonfly(r, S) { const w = S.wing, u = S.u; r.both(s => { leaf(r, 'clear', [w.x+.05*u,w.y,s*w.z*.5], [.12,.42,s], 1.02*u, .13*u, [1,.2,0], .02); leaf(r, 'clear', [w.x-.2*u,w.y,s*w.z*.5], [-.45,.25,s], .95*u, .15*u, [1,.2,0], .02); }); },
    butterfly(r, S) { const w = S.wing, u = S.u; r.both(s => { r.limb('wing', .05, [w.x-.03*u,w.y+.05*u,s*.12*u], [w.x-.2*u,w.y+.62*u,s*.78*u], .12*u, .42*u, [[1,.12,0],7]); r.limb('wing', .05, [w.x-.08*u,w.y-.03*u,s*.12*u], [w.x-.2*u,w.y-.28*u,s*.62*u], .1*u, .33*u, [[1,-.1,0],7]); }); },
    luna(r, S) { const w = S.wing, u = S.u; PARTS.wings.butterfly(r, S); r.both(s => r.chain('wing', .06, [[w.x-.2*u,w.y-.4*u,s*.68*u],[w.x-.22*u,w.y-.8*u,s*.6*u],[w.x-.2*u,w.y-1.12*u,s*.78*u]], .16*u, .06*u, [[1,0,0],4])); },
    leaf(r, S) { const w = S.wing, u = S.u; r.both(s => { leaf(r, 'leaf', [w.x,w.y,s*w.z*.7], [-.3,.8,s*.9], u, .24*u, [1,.2,0]); leaf(r, 'leaf', [w.x-.08*u,w.y-.05*u,s*w.z*.7], [-.6,.1,s*.9], .7*u, .18*u, [1,.2,0]); }); },
    fins(r, S) { const w = S.wing, u = S.u; r.both(s => [0,1,2].forEach(i => leaf(r, 'accent', [w.x-.03*u*i,w.y-.08*u,s*w.z*.8], [-.55-.2*i,.55-.4*i,s*.85], u*(.72-.1*i), .14*u, [1,.4,0], .05))); },
  },
};
const s0 = () => 0;
function leaf(r, m, a, dir, len, w, wide, k = .03) {           // flat pointed blade
  const d = norm(dir), n = norm(cross(d, wide)), at = q => a.map((v, i) => v + d[i]*len*q);
  r.limb(m, k, at(0), at(.45), w*.45, w, [n, 3.5]); r.limb(m, k, at(.45), at(1), w, w*.12, [n, 3.5]);
}
function flame(r, a, l) {
  const at = (x,y) => [a[0]+x*l,a[1]+y*l,a[2]];
  r.limb('tcol', .05, at(0,.12), at(-.12,.62), .24*l, .12*l); r.limb('tcol', .05, at(-.12,.62), at(.02,1.15), .13*l, .015*l);
  r.limb('tcol', .05, at(-.15,.2), at(-.42,.75), .15*l, .015*l); r.ball('glow', 0, [a[0]+.07*l,a[1]+.27*l,a[2]+.1*l], [.17*l,.25*l,.18*l]);
}
function ear(r, S, len, w, d, back = 0) {
  const h = S.head, R = h.r;
  r.both(s => { const D = norm([d[0],d[1],d[2]*s]), a = [h.x-.12*R,h.y+.58*R,s*.48*R], e = a.map((v,i)=>v+D[i]*len*R); e[0] -= back*R;
    r.limb('main', .07, a, e, w*R, .07*R, [[1,.1,s*.25],2.2]); const f = [.13*R,0,.03*s*R]; r.limb('inner', 0, a.map((v,i)=>v+D[i]*.12*R+f[i]), a.map((v,i)=>v+(e[i]-v)*.72+f[i]), w*R*.55, .04*R, [[1,.1,s*.25],2.2]); });
}
function curve(a, b, c, n) { return Array.from({ length: n+1 }, (_, i) => { const t = i/n; return a.map((v, j) => (1-t)*(1-t)*v*1 + 2*t*(1-t)*b[j] + t*t*c[j]); }); }

/* ----- BODIES: each builds a base and returns its sockets. o = proportions (all optional). ----- */
const addEyes = (r, h, o, d = [.84,.24,.48]) => r.both(s => { const n = norm([d[0],d[1],d[2]*s]);
  r.eyes.push({ p: [h.x+n[0]*h.r*.98,h.y+n[1]*h.r*.98,(h.z||0)+n[2]*h.r*.98], n, r: h.r*.3*(o.eye||1), mid: [h.x+h.r,h.y,0], tol: h.r*.4 }); });
const smile = (r, x, y, w, rr, tol, m) => r.lines.push({ m, tol, pts: [-1,-.6,-.25,0,.25,.6,1].map(q => [x-Math.abs(q)**2*rr*.7, y+(Math.abs(q)*.22-.1)*rr, q*w]) });

const BODIES = {
  quad(r, o) {
    const g = .34*o.bulk, L = .72*o.len, lg = .42*o.leg, y = lg+g*.85, lr = .1*o.bulk*(o.thin||1), hr = .33*o.head;
    r.ball('main', .2, [-L/2,y,0], [g*1.1,g*(o.hip||1),g*.95]); r.ball('main', .25, [L/2,y+.03,0], [g,g*(o.chest||1),g*.92]);
    r.ball('main', .25, [0,y,0], [L*.6,g*.88,g*.85]); r.ball('belly', .08, [L*.12,y-g*.3,0], [L*.62,g*.68,g*.7]);
    const h = { x: L/2+g*.55+.2*o.neck, y: y+g*.55+.38*o.neck, r: hr };
    r.limb('main', .18, [L/2,y+g*.2,0], [h.x-.12,h.y-.08,0], g*.72, hr*.68);
    r.both(s => {
      const z = s*g*.62, foot = x => o.hoof ? r.limb('dark', .01, [x+.02,.1,z], [x+.04,.035,z], lr*.95, lr*1.25) : r.ball('feet', .04, [x+.06,lr*.72,z], [lr*1.55,lr*.8,lr*1.25]);
      r.chain('main', .09, [[L/2+.02,y-.02,z*.95],[L/2-.02,lg*.55,z],[L/2+.02,lr*.8,z]], lr*1.55, lr*.95); foot(L/2+.02);
      r.ball('main', .1, [-L/2-.02,y-g*.28,z*.95], [g*.62,g*.7,g*.42]);
      r.chain('main', .08, [[-L/2-.02,y-g*.4,z],[-L/2-.14,lg*.5,z],[-L/2-.05,lr*.8,z]], lr*1.5, lr*.9); foot(-L/2-.05);
    });
    r.ball('main', .1, [h.x,h.y,0], [hr*1.02,hr*.94,hr*.98]).head = h;
    const ml = hr*.62*o.snout, mw = hr*(o.muzz||.5), mx = h.x+hr*.62+ml*.6, my = h.y-hr*.28;
    r.limb(o.muzMat||'belly', .1, [h.x+hr*.45,my,0], [mx,my-.02,0], mw*1.1, mw*.82);
    if (o.pig) { r.limb('nose', .02, [mx+mw*.45,my,0], [mx+mw*.85,my+.02,0], mw*.8, mw*.78); r.both(s => r.lines.push({ m:'dark', tol:.1, pts: [[mx+mw*1.6,my+.05,s*mw*.3],[mx+mw*1.6,my-.03,s*mw*.3]] })); }
    else r.ball('nose', .01, [mx+mw*.62,my+mw*.42,0], [mw*.36,mw*.3,mw*.42]);
    smile(r, mx+mw*.62, my-mw*.32, mw*.85, mw, .12, o.muzMat||'belly');
    addEyes(r, h, o, [.82,.32,.48]);
    return { u: 1*Math.sqrt(o.bulk), head: h, muzzle: { x: mx+mw*.3, y: my-mw*.3, w: mw }, neck: { x: L/2+g*.4, y: (h.y+y)/2 }, tail: { x: -L/2-g*.95, y: y+g*.2 },
      back: [.42,.12,-.2,-.5].map((q,i) => ({ x: q*L*1.05, y: y+g*[.93,.86,.86,.86][i], r: g })), wing: { x: L*.22, y: y+g*.6, z: g*.6 } };
  },
  biped(r, o) {                       // upright, rodent or bear cub style
    const g = .38*o.bulk, lg = .16*o.leg, y = lg+g*1.05, hr = .36*o.head, lr = .11*o.bulk;
    r.ball('main', .15, [0,y,0], [g*.95,g*1.12*o.len,g]); r.ball('belly', .04, [g*.3,y-.04,0], [g*.74,g*.92*o.len,g*.76]);
    const h = { x: .1, y: y+g*.95*o.len+hr*.55+.2*o.neck, r: hr }; r.limb('main', .15, [0,y+g*.5,0], [h.x,h.y-hr*.3,0], g*.7, hr*.7);
    r.both(s => { r.ball('main', .08, [.05,lg+g*.35,s*g*.72], [g*.52,g*.55,g*.4]); r.ball('feet', .05, [.24,lr*.7,s*g*.68], [lr*2,lr*.8,lr*1.25]);
      r.chain('main', .07, [[.05,y+g*.55*o.len,s*g*.78],[.2,y+g*.1,s*g*1.08],[.42,y+g*.12,s*g*.72]], lr*1.25, lr*.85); r.ball('feet', .04, [.46,y+g*.13,s*g*.64], [lr,lr*.95,lr*.95]); });
    r.ball('main', .1, [h.x,h.y,0], [hr*1.02,hr*.94,hr]).head = h;
    const mw = hr*(o.muzz||.46), mx = h.x+hr*.72+hr*.2*o.snout, my = h.y-hr*.26;
    r.ball(o.muzMat||'belly', .08, [mx,my,0], [hr*.4*o.snout,mw*.82,mw*1.1]); r.ball('nose', .01, [mx+hr*.34*o.snout,my+mw*.42,0], [mw*.36,mw*.3,mw*.42]);
    smile(r, mx+hr*.34*o.snout, my-mw*.25, mw*.8, mw, .12, 'belly'); addEyes(r, h, o, [.82,.28,.5]);
    return { u: .95*Math.sqrt(o.bulk), head: h, muzzle: { x: mx+hr*.2, y: my-mw*.25, w: mw }, neck: { x: .03, y: h.y-hr*.85 }, tail: { x: -g*.85, y: lg+g*.55 },
      back: [.9,.55,.15,-.25].map((q,i) => ({ x: -g*[.55,.82,.9,.85][i], y: y+q*g*o.len, r: g*.8 })), wing: { x: -g*.45, y: y+g*.55, z: g*.6 } };
  },
  bird(r, o) {
    const g = .36*o.bulk, lg = .38*o.leg, y = lg+g*.85, hr = .28*o.head, up = o.up||.5;
    const ax = norm([1,up,0]); r.ball('main', .15, [0,y,0], [g*1.28*o.len,g*.95,g*.95], [ax,[0,0,1]]); r.ball('belly', .06, [g*.42,y-g*.1,0], [g*.85,g*.8,g*.78]);
    const h = { x: g*.75+.32*o.neck, y: y+g*.85+.62*o.neck, r: hr }, m0 = [g*.6,y+g*.35,0];
    if (o.neck > .6) r.chain('main', .08, curve(m0, [m0[0]+.5*o.neck,(m0[1]+h.y)/2-.1,0], [h.x-.05,h.y,0], 7).map((p,i)=>[p[0]-Math.sin(i/7*TAU)*.09*o.neck,p[1],0]), g*.5, hr*.62); else r.limb('main', .18, m0, [h.x,h.y,0], g*.72, hr*.8);
    r.ball('main', .08, [h.x,h.y,0], [hr*1.02,hr*.96,hr*.98]).head = h; const bx = h.x+hr*.85, by = h.y-hr*.12, bk = o.beak||'cone';
    if (bk === 'cone') { r.limb('beak', .02, [bx-.02,by,0], [bx+hr*.85,by-hr*.1,0], hr*.36, .015); }
    if (bk === 'crow') { r.limb('beak', .02, [bx-.02,by,0], [bx+hr*1.25,by-hr*.16,0], hr*.32, .02); }
    if (bk === 'hook') { r.chain('beak', .02, [[bx-.02,by+hr*.05,0],[bx+hr*.42,by+hr*.03,0],[bx+hr*.55,by-hr*.42,0]], hr*.34, .015); }
    if (bk === 'long') { r.limb('beak', .02, [bx-.03,by,0], [bx+hr*2.4,by-hr*.35,0], hr*.27, .012); }
    if (bk === 'flat') { r.limb('beak', .02, [bx-.03,by,0], [bx+hr*.95,by-hr*.18,0], hr*.34, hr*.36, [[.2,1,0],2.1]); }
    r.both(s => { r.limb(o.disc?'belly':'main', .06, [g*.2,y+g*.3,s*g*.78], [g*.2,y+g*.3,s*g*.78], .01, .01);
      [0,1,2].forEach(i => leaf(r, i ? 'second' : 'main', [g*(.45-.12*i),y+g*(.38-.2*i),s*g*.82], [-1,-.32+.1*i,-s*.04], g*(1.75-.15*i), g*(.4-.06*i), [.25,1,s*.12], .02));
      if (o.disc) r.ball('belly', .03, [h.x+hr*.52,h.y+hr*.12,s*hr*.42], [hr*.5,hr*.58,hr*.52]);
      const z = s*g*.42; r.chain('legs', .03, [[-.02,lg+g*.25,z],[-.06,lg*.6,z],[.0,.05,z]], .055*Math.sqrt(o.bulk), .038); if (lg > .2) r.ball('main', .06, [-.02,lg+g*.12,z], [.12,.15,.11]);
      if (o.web) r.limb('legs', .02, [0,.03,z], [.2,.03,z], .05, .13, [[0,1,0],4]); else { [-.45,0,.45].forEach(a => r.limb('legs', .01, [0,.04,z], [Math.cos(a)*.22,.03,z+Math.sin(a)*.22], .036, .02)); r.limb('legs', .01, [0,.04,z], [-.13,.03,z], .034, .018); } });
    addEyes(r, h, o, o.disc ? [.88,.18,.46] : [.76,.26,.58]);
    return { u: .95*Math.sqrt(o.bulk), head: h, muzzle: { x: bx+.02, y: by, w: hr*.28 }, neck: { x: (m0[0]+h.x)/2, y: (m0[1]+h.y)/2 }, tail: { x: -g*1.05*o.len, y: y-g*.42*up },
      back: [.45,.15,-.2,-.6].map(q => ({ x: q*g*1.1, y: y+g*(.82+q*.35), r: g })), wing: { x: .02, y: y+g*.55, z: g*.62 } };
  },
  serpent(r, o) {
    const w = .15*o.bulk, p = []; for (let i = 0; i <= 26; i++) { const a = -2.2+i*.36, q = .58*o.len*(1-i*.012); p.push([Math.cos(a)*q*.95-.12, w+i*.009*(1+i*.02), Math.sin(a)*q]); }
    r.chain('main', .04, p, .03, w); const e = p[26], H = .85+.35*o.neck, n = [[e[0]*.6,e[1]+.14,e[2]*.6],[-.16,.45,.02],[-.1,.72*H,0],[.08,H,0]];
    r.chain('main', .06, [e, ...n], w, w*1.02); const hr = .24*o.head, h = { x: .24, y: H+.12, r: hr };
    r.chain('belly', .03, [[-.06,.45,.02],[.0,.72*H,0],[.16,H-.04,0]], w*.78, w*.72);
    if (o.hood) r.both(s => r.ball('main', .08, [.0,H*.86,s*.16], [.05,.26,.2], [[0,0,1],[0,1,0]]));
    r.ball('main', .08, [h.x,h.y,0], [hr*1.25,hr*.8,hr*1.05]).head = h; r.ball('main', .08, [h.x+hr*.85,h.y-hr*.12,0], [hr*.75,hr*.55,hr*.78]);
    r.chain('tongue', 0, [[h.x+hr*1.4,h.y-hr*.35,0],[h.x+hr*2.1,h.y-hr*.6,0]], .024, .02); r.both(s => r.limb('tongue', 0, [h.x+hr*2.1,h.y-hr*.6,0], [h.x+hr*2.45,h.y-hr*.55,s*.07], .02, .012));
    smile(r, h.x+hr*1.5, h.y-hr*.3, hr*.95, hr*.9, .12); addEyes(r, h, o, [.76,.44,.5]);
    return { u: .85, head: h, muzzle: { x: h.x+hr*1.35, y: h.y-hr*.3, w: hr*.5 }, neck: { x: .02, y: H-.1 }, tail: { x: -.62*o.len, y: .16 }, back: [.95,.72,.48,.25].map((q,i) => ({ x: [-.07,-.22,-.3,-.42][i], y: H*q, r: w })), wing: { x: -.12, y: .72*H, z: .1 } };
  },
  lizard(r, o) {
    const g = .23*o.bulk, y = .24*o.leg+g*.5, L = .62*o.len, hr = .27*o.head, lr = .075*Math.sqrt(o.bulk);
    r.ball('main', .15, [-L*.45,y,0], [g*1.1,g*.85,g*1]); r.ball('main', .15, [L*.45,y+.02,0], [g*1.05,g*.88,g*1.02]); r.ball('main', .15, [0,y,0], [L*.65,g*.86,g*1.05]); r.ball('belly', .04, [.03,y-g*.32,0], [L*.75,g*.62,g*.85]);
    const h = { x: L*.5+g*.8+.1+.12*o.neck, y: y+.2+.25*o.neck, r: hr }; r.limb('main', .14, [L*.45,y+.05,0], [h.x-.08,h.y-.03,0], g*.8, hr*.7);
    r.ball('main', .1, [h.x,h.y,0], [hr*1.1,hr*.82,hr*1.02]).head = h; const sn = hr*.7*o.snout; r.ball('main', .1, [h.x+hr*.45+sn*.6,h.y-hr*.17,0], [hr*.4+sn*.6,hr*.5,hr*.76]);
    r.both(s => [[L*.45,.16],[-L*.45,-.02]].forEach(([x,f]) => { r.chain('main', .06, [[x,y,s*g*.7],[x-.04,y+.04,s*(g+.2)],[x+f,.05,s*(g+.26)]], lr*1.3, lr*.85); [-.5,0,.5].forEach(a => r.limb('feet', .02, [x+f,.045,s*(g+.26)], [x+f+Math.cos(a)*.15,.035,s*(g+.26)+Math.sin(a)*.15], lr*.55, lr*(o.pads?.6:.25))); }));
    smile(r, h.x+hr*.85+sn*1.2, h.y-hr*.28, hr*.95, hr*1.1, .14); addEyes(r, h, o, [.74,.42,.52]);
    return { u: .85*Math.sqrt(o.bulk), head: h, muzzle: { x: h.x+hr*.6+sn, y: h.y-hr*.3, w: hr*.5 }, neck: { x: L*.5+g*.4, y: y+.12 }, tail: { x: -L*.5-g*.7, y }, back: [.6,.2,-.2,-.6].map(q => ({ x: q*L, y: y+g*.8, r: g })), wing: { x: L*.25, y: y+g*.5, z: g*.7 } };
  },
  turtle(r, o) {
    const g = .5*o.bulk, y = .17*o.leg+.16, hr = .24*o.head, lr = .12*o.bulk;
    r.ball('shell', 0, [0,y+.05,0], [g*1.12*o.len,g*.78,g*1]).dome = 1; r.ball('rim', .02, [0,y+.05,0], [g*1.22*o.len,g*.17,g*1.1]); r.ball('belly', .03, [0,y-.02,0], [g*1.02,g*.24,g*.9]);
    const h = { x: g*1.25+.14+.15*o.neck, y: y+.26+.25*o.neck, r: hr }; r.limb('main', .06, [g*.8,y+.02,0], [h.x-.05,h.y-.04,0], hr*.62, hr*.66);
    r.ball('main', .08, [h.x,h.y,0], [hr*1.05,hr*.9,hr*.92]).head = h; r.ball('main', .06, [h.x+hr*.6,h.y-hr*.2,0], [hr*.55,hr*.48,hr*.6]);
    r.both(s => [[g*.72,.12],[-g*.72,-.02]].forEach(([x,f]) => { r.limb('main', .05, [x,y-.02,s*g*.72], [x+f,lr*.8,s*g*.95], lr*1.2, lr); [-.35,.0,.35].forEach(a => r.limb('horn', 0, [x+f+lr*.7,lr*.45,s*g*.95+a*lr*1.6], [x+f+lr*1.4,.03,s*g*.95+a*lr*2.2], lr*.24, .01)); }));
    smile(r, h.x+hr*1.1, h.y-hr*.34, hr*.6, hr*.9, .1); addEyes(r, h, o, [.78,.32,.52]);
    return { u: .85*o.bulk, head: h, muzzle: { x: h.x+hr, y: h.y-hr*.35, w: hr*.4 }, neck: { x: g*1.05, y: y+.15 }, tail: { x: -g*1.1, y }, back: [.55,.2,-.2,-.55].map(q => ({ x: q*g, y: y+.05+g*.78*Math.sqrt(1-q*q*.8), r: g*.7 })), wing: { x: .05, y: y+g*.55, z: g*.7 } };
  },
  frog(r, o) {
    const g = .42*o.bulk, lr = .09*o.bulk, y = .16+g*.6, hr = .4*o.head;
    r.ball('main', .15, [-.12,y,0], [g*1.15*o.len,g*.78,g*.95], [[1,.42,0],[0,0,1]]); r.ball('belly', .05, [.14,y-.04,0], [g*.85,g*.66,g*.8]);
    const h = { x: .24, y: y+g*.52+.15*o.neck, r: hr }; r.ball('main', .12, [h.x,h.y,0], [hr*1.02,hr*.68,hr*1.12]).head = h; r.ball('belly', .04, [h.x+.05,h.y-hr*.3,0], [hr*.93,hr*.45,hr*1]);
    r.both(s => { const e = [h.x+hr*.18,h.y+hr*.55,s*hr*.62]; r.ball('main', .06, e, [hr*.36,hr*.36,hr*.36]); const n = norm([.85,.2,s*.42]); r.eyes.push({ p: e.map((v,i)=>v+n[i]*hr*.34), n, r: hr*.29*(o.eye||1), mid: [h.x+hr,h.y,0], tol: .16 });
      r.ball('main', .08, [-.25,.24,s*g*.95], [g*.62,g*.4,g*.3], [[1,.5,0],[0,1,0]]); r.chain('main', .05, [[-.4,.14,s*g*1.05],[.05,.08,s*g*1.22]], lr*1.1, lr*.8); [-.45,0,.45].forEach(a => { const t = [.05+Math.cos(a)*.24,.04,s*g*1.22+Math.sin(a)*.24]; r.limb('feet', .03, [.03,.05,s*g*1.22], t, .045, .04); r.ball('feet', .01, t, [.055,.04,.055]); });
      r.chain('main', .05, [[.2,y-.03,s*g*.72],[.24,.2,s*g*.95],[.36,.06,s*g*.78]], lr*1.05, lr*.7); [-.5,0,.5].forEach(a => r.limb('feet', .02, [.36,.05,s*g*.78], [.36+Math.cos(a)*.15,.035,s*g*.78+Math.sin(a)*.15], .04, .04)); });
    smile(r, h.x+hr*1.04, h.y-hr*.08, hr*1.08, hr*1.05, .2);
    return { u: .9*Math.sqrt(o.bulk), head: { x: h.x-.05, y: h.y-.02, r: hr*.85 }, muzzle: { x: h.x+hr*.95, y: h.y-hr*.12, w: hr*.42 }, neck: { x: .05, y: y+.1 }, tail: { x: -.12-g, y: y-g*.35 }, back: [.0,-.2,-.4,-.58].map((x,i) => ({ x: x-.06, y: y+g*[.95,.72,.42,.1][i], r: g*.8 })), wing: { x: -.1, y: y+g*.45, z: g*.65 } };
  },
  fish(r, o) {
    const g = .42*o.bulk, y = .75, L = .62*o.len, hr = g*.82;
    r.ball('main', .12, [0,y,0], [L,g*.92,g*.56]); r.ball('main', .15, [L*.42,y-.01,0], [L*.55,g*.76,g*.54]); r.ball('belly', .06, [L*.15,y-g*.28,0], [L*.75,g*.62,g*.47]);
    r.ball('main', .05, [L*.92,y-g*.12,0], [g*.2,g*.25,g*.25]); r.ball('mouthin', 0, [L*.92+g*.17,y-g*.12,0], [g*.06,g*.13,g*.13]);
    [[.35,.72],[.05,.92],[-.25,.78]].forEach(([x,l]) => leaf(r, 'accent', [x*L,y+g*.7,0], [-.6,1,0], g*l*1.05, g*.3, [1,.6,0], .05)); [[-.35,.55]].forEach(([x,l]) => leaf(r, 'accent', [x*L,y-g*.62,0], [-.7,-.9,0], g*l, g*.22, [1,-.6,0], .04));
    r.both(s => leaf(r, 'accent', [L*.25,y-g*.22,s*g*.5], [-.8,-.35,s*.75], g*1, g*.28, [.2,1,0], .04));
    const h = { x: L*.52, y: y+g*.12, r: hr*.8 }; r.both(s => { const n = norm([.42,.12,s*.9]); r.eyes.push({ p: [L*.6,y+g*.16,s*g*.42], n, r: g*.25*(o.eye||1), mid: [L,y,0], tol: .2 }); });
    return { u: .9*Math.sqrt(o.bulk), head: h, muzzle: { x: L*.95, y: y-g*.2, w: g*.2 }, neck: { x: L*.2, y }, tail: { x: -L*.86, y }, back: [.4,.12,-.18,-.45].map(q => ({ x: q*L, y: y+g*.86*Math.sqrt(1-q*q), r: g*.5 })), wing: { x: .05, y: y+.05, z: g*.5 }, floats: 1 };
  },
  beetle(r, o) {
    const g = .42*o.bulk, y = .26*o.leg+.1+g*.35, hr = .25*o.head, L = .5*o.len;
    r.ball('main', 0, [-.22*o.len,y+.02,0], [L*1.05,g*.82,g*.95]).split = 1; r.ball('dark', .02, [-.15,y-.1,0], [L*1.02,g*.55,g*.84]);
    r.ball('second', .02, [L*.72,y+.02,0], [g*.52,g*.62,g*.78]); const h = { x: L*.72+g*.5+hr*.4, y: y+.02, r: hr };
    r.ball(o.headMat||'second', .03, [h.x,h.y,0], [hr*.95,hr*.86,hr*1.05]).head = h; legs6(r, y-.08, g*.7, [.3*L*2,.02,-.36], .05*Math.sqrt(o.bulk), o);
    addEyes(r, h, o, [.76,.3,.56]); smile(r, h.x+hr*.95, h.y-hr*.35, hr*.5, hr*.7, .1, 'second');
    return { u: .9*Math.sqrt(o.bulk), head: h, muzzle: { x: h.x+hr*.85, y: h.y-hr*.2, w: hr*.45 }, neck: { x: L*.95, y }, tail: { x: -.22*o.len-L*.95, y }, back: [.45,.1,-.25,-.55].map(q => ({ x: -.22*o.len+q*L*1.2, y: y+g*.8*Math.sqrt(1-q*q*.8), r: g*.8 })), wing: { x: .05, y: y+g*.6, z: g*.35 } };
  },
  bug(r, o) {                         // ants, bees, wasps, crickets: three-part insects
    const g = .3*o.bulk, y = (o.fly ? .55 : .3*o.leg+.12), hr = .27*o.head, L = .5*o.len;
    r.ball('main', .03, [-L*.95,y-.02+(o.fly?-.08:.05),0], [L*.85,g*1.05,g*1.02], [[1,o.fly?.35:-.12,0],[0,0,1]]).band = 1; r.ball(o.fuzz ? 'accent' : 'main', .06, [0,y+.05,0], [g*.9,g*.88,g*.88]);
    const h = { x: g*.85+hr*.75, y: y+.13, r: hr }; r.ball('main', .04, [h.x,h.y,0], [hr*.95,hr*.98,hr*1.02]).head = h; legs6(r, y-.05, g*.5, [.16,.0,-.15], .045, o);
    if (o.jump) r.both(s => { r.limb('main', .03, [-.2,y,s*g*.7], [-.72,y+.52,s*(g*.7+.14)], .14, .06); r.chain('main', .02, [[-.72,y+.52,s*(g*.7+.14)],[-.82,.04,s*(g*.7+.2)],[-.62,.03,s*(g*.7+.22)]], .05, .035); });
    addEyes(r, h, o, [.76,.22,.58]); smile(r, h.x+hr*.95, h.y-hr*.4, hr*.55, hr*.75, .1);
    return { u: .85*Math.sqrt(o.bulk), head: h, muzzle: { x: h.x+hr*.85, y: h.y-hr*.25, w: hr*.45 }, neck: { x: g*.7, y: y+.08 }, tail: { x: -L*1.7, y: y-(o.fly?.2:0) }, back: [.05,-.3,-.65,-1].map(q => ({ x: q*L*1.3, y: y+g*.95, r: g*.8 })), wing: { x: 0, y: y+g*.75, z: g*.4 }, floats: o.fly };
  },
  flutter(r, o) {                     // butterflies, moths, dragonflies
    const y = .95, hr = .2*o.head, g = .13*o.bulk, L = .62*o.len; r.ball(o.fuzz?'belly':'main', .05, [0,y,0], [g*1.25,g*1.35,g*1.2]);
    r.chain(i => i % 2 ? 'second' : 'main', .02, Array.from({length:7},(_,i)=>[-.08-i*L*.075,y-.08-i*L*.12,0]), g*1.05, g*.4);
    const h = { x: g*1.1+hr*.5, y: y+g*.9+hr*.4, r: hr }; r.ball('main', .04, [h.x,h.y,0], [hr*.98,hr*.95,hr]).head = h;
    r.both(s => [.08,0,-.06].forEach((x,i) => r.chain('dark', .01, [[x,y-.08,s*g*.7],[x+.08,y-.3,s*g*1.8],[x+.02,y-.44,s*g*1.6]], .024, .016))); addEyes(r, h, o, [.78,.14,.58]); smile(r, h.x+hr*.95, h.y-hr*.42, hr*.5, hr*.7, .1);
    return { u: .85, head: h, muzzle: { x: h.x+hr*.8, y: h.y-hr*.3, w: hr*.4 }, neck: { x: .06, y: y+.08 }, tail: { x: -.08-L*.5, y: y-.1-L*.75 }, back: [.05,-.05,-.12,-.2].map((x,i) => ({ x: x-.08, y: y+g-.09*i, r: g })), wing: { x: -.05, y: y+.06, z: g }, floats: 1 };
  },
  mantis(r, o) {
    const g = .15*o.bulk, hr = .25*o.head, y = .5*o.leg; r.ball('main', .06, [-.42,y+.02,0], [.5*o.len,g*1.15,g*1.2], [[1,.18,0],[0,0,1]]); r.both(s => leaf(r, 'second', [-.12,y+.16,s*.07], [-1,-.1,s*.08], .85*o.len, g*1, [0,1,s*.8], .02));
    r.limb('main', .06, [-.02,y+.08,0], [.22,y+.68,0], g*.85, g*.7); const h = { x: .32, y: y+.86, r: hr }; r.ball('main', .05, [h.x,h.y,0], [hr*.75,hr*.8,hr*1.15]).head = h;
    r.both(s => { const z = s*g*.8; r.chain('main', .03, [[.18,y+.58,z],[.42,y+.32,s*.27],[.66,y+.66,s*.25]], .085, .1); r.chain('second', .03, [[.66,y+.66,s*.25],[.84,y+.28,s*.21]], .08, .015); [.3,.5,.7].forEach(q => r.gem('horn', [.42+.24*q+.05,y+.32+.34*q-.04,s*.25], [.8,-.6,0], .08, .025)); [[-.1,.22],[-.4,-.35]].forEach(([x,f]) => r.chain('main', .02, [[x,y,z],[x+f*.5,y+.22,s*.42],[x+f,.03,s*.55]], .05, .025)); });
    addEyes(r, h, { eye: (o.eye||1)*1.3 }, [.55,.35,.85]); smile(r, h.x+hr*.7, h.y-hr*.42, hr*.35, hr*.5, .1);
    return { u: .85, head: h, muzzle: { x: h.x+hr*.6, y: h.y-hr*.4, w: hr*.35 }, neck: { x: .2, y: y+.62 }, tail: { x: -.9*o.len, y: y-.08 }, back: [.05,-.2,-.45,-.7].map(x => ({ x, y: y+.2, r: g })), wing: { x: -.05, y: y+.2, z: g } };
  },
  crawler(r, o) {                     // caterpillars, centipedes, worms
    const n = Math.round(8*o.len), w = .19*o.bulk, hr = .26*o.head, lift = o.legs === 'long' ? .16 : .02, p = [];
    for (let i = 0; i < n; i++) { const t = i/(n-1); p.push([.45-t*1.5*o.len*.85, w+lift+Math.max(0,.28-t)*1.35*(1-(o.flat||0))+(o.legs==='stub'?Math.sin(t*5)*.06:0), Math.sin(t*5.5)*.2*o.len]); }
    p.forEach((q, i) => { const rr = w*(i > n-3 ? .85 : 1); r.ball(o.band && i % 2 ? 'second' : 'main', .05, q, [rr*(o.seg||.95),rr,rr*1.02]); if (o.legs === 'none') return;
      r.both(s => o.legs === 'long' ? r.chain('legs', .01, [[q[0],q[1],q[2]+s*w*.7],[q[0]-.02,q[1]+.1,q[2]+s*(w+.2)],[q[0]-.06,.02,q[2]+s*(w+.36)]], .04, .018) : q[1] < w*1.6+.1 && r.ball('feet', .02, [q[0],.05,q[2]+s*w*.62], [.065,.07,.06])); });
    const h = { x: p[0][0]+.2, y: p[0][1]+.12, r: hr, z: p[0][2] }; r.ball(o.headMat||'main', .06, [h.x,h.y,h.z], [hr*.98,hr*.95,hr]).head = h; addEyes(r, h, o, [.76,.16,.6]); smile(r, h.x+hr*.97, h.y-hr*.35, hr*.55, hr*.8, .1);
    return { u: .75, head: h, muzzle: { x: h.x+hr*.85, y: h.y-hr*.25, w: hr*.42 }, neck: { x: p[1][0]+.1, y: p[1][1]+.05 }, tail: { x: p[n-1][0]-w*.6, y: p[n-1][1] }, back: [1,2,4,6].map(i => p[Math.min(i,n-1)]).map(q => ({ x: q[0], y: q[1]+w*.85, r: w })), wing: { x: p[1][0], y: p[1][1]+w*.5, z: w*.6 } };
  },
  spider(r, o) {
    const g = .4*o.bulk, y = .36*o.leg+.08, hr = .3*o.head; r.ball('main', .03, [-.34*o.len,y+.12,0], [g*1.05,g*.95,g]).abd = 1; const h = { x: .2, y: y+.05, r: hr }; r.ball('main', .05, [.2,h.y,0], [hr*1.08,hr*.88,hr*1.02]).head = h;
    r.both(s => { [[.62,.95],[.22,1.12],[-.25,1.12],[-.68,.95]].forEach(([x,z], i) => r.chain(k => k === 1 && o.sock ? 'second' : 'main', .02, [[.16-.08*i,y+.02,s*hr*.7],[.16+x*.5,y+.42*o.leg,s*z*.58],[.14+x*.95,y*.55,s*z*.9],[.14+x*1.08,.02,s*z*.98]], .075*Math.sqrt(o.bulk), .025)); r.chain('second', .02, [[h.x+hr*.8,h.y-hr*.3,s*.1],[h.x+hr*1.3,h.y-hr*.35,s*.13],[h.x+hr*1.35,h.y-hr*.85,s*.09]], .07, .045); });
    r.both(s => { const E = (a,b,c,q) => { const n = norm([a,b,c*s]); r.eyes.push({ p: [h.x+n[0]*hr,h.y+n[1]*hr*.88,n[2]*hr], n, r: hr*q*(o.eye||1), mid: [h.x+hr,h.y,0], tol: .15 }); }; E(.92,.2,.32,.3); E(.6,.42,.76,.17); E(.62,.86,.34,.13); });
    return { u: .85*Math.sqrt(o.bulk), head: h, muzzle: { x: h.x+hr*.95, y: h.y-hr*.45, w: hr*.35 }, neck: { x: .0, y: y+.08 }, tail: { x: -.34*o.len-g*.95, y: y+.05 }, back: [.35,.05,-.3,-.62].map(q => ({ x: -.34*o.len+q*g, y: y+.12+g*.92*Math.sqrt(1-q*q), r: g*.8 })), wing: { x: -.05, y: y+.2, z: hr*.5 } };
  },
  crab(r, o) {
    const g = .4*o.bulk, y = .3*o.leg+.1, hr = .3*o.head; r.ball('main', .06, [0,y+.05,0], [g*.95,g*.62,g*1.2]); r.ball('belly', .03, [.06,y-.06,0], [g*.88,g*.45,g*1.05]); if (o.len > 1.1) r.chain('main', .02, [[-.3,y,0],[-.55,y-.02,0],[-.78,y-.08,0],[-.98,y-.02,0]], .24, .13);
    const h = { x: g*.35, y: y+.18, r: hr }; r.ball('main', .08, [h.x,h.y,0], [hr*.95,hr*.7,hr*1.15]).head = h;
    r.both(s => { [.18,-.05,-.28].forEach((x,i) => r.chain('main', .02, [[x,y,s*g*.9],[x*1.4,y+.18,s*(g+.4)],[x*1.8,.02,s*(g+.55)]], .06, .022)); r.chain('main', .04, [[.2,y+.02,s*g*.9],[.42,y+.05,s*(g+.32)],[.68,y+.18,s*(g+.2)]], .09, .1); const c = [.82,y+.3,s*(g+.14)]; r.ball('accent', .04, c, [.24,.17,.15], [[.8,.6,-s*.15],[0,0,1]]); r.limb('accent', .02, [c[0]+.08,c[1]+.1,c[2]], [c[0]+.32,c[1]+.33,c[2]-s*.02], .1, .025); r.limb('accent', .02, [c[0]+.12,c[1]-.02,c[2]], [c[0]+.4,c[1]+.12,c[2]-s*.04], .08, .02);
      const e = [h.x+hr*.55,h.y+hr*1.15,s*hr*.5]; r.limb('main', .03, [h.x+hr*.4,h.y+hr*.4,s*hr*.45], e, .05, .06); const n = norm([.9,.1,s*.35]); r.ball('main', .02, e, [.1,.1,.1]); r.eyes.push({ p: e.map((v,i)=>v+n[i]*.09), n, r: .11*(o.eye||1), mid: [h.x+hr,h.y,0], tol: .12 }); });
    smile(r, h.x+hr*.95, h.y-hr*.12, hr*.6, hr*.8, .12); return { u: .85, head: h, muzzle: { x: h.x+hr*.8, y: h.y-hr*.2, w: hr*.4 }, neck: { x: .1, y: y+.1 }, tail: { x: -g*.85-(o.len>1.1?.65:0), y }, back: [.2,-.05,-.22,-.36].map((x,i) => ({ x, y: y+.05+g*[.52,.6,.52,.4][i], r: g })), wing: { x: -.05, y: y+.2, z: g*.6 } };
  },
  slug(r, o) {
    const w = .2*o.bulk, hr = .25*o.head, L = .8*o.len; r.chain('main', .1, [[-L*.95,.07,0],[-L*.5,w*.9,0],[0,w,0],[L*.45,w*1.05,0]], .06, w*1.05); r.limb('belly', .05, [-L*.8,.05,0], [L*.55,.06,0], w*.85, w*1.15, [[0,1,0],2.6]);
    const h = { x: L*.62+.05, y: .42+.2*o.neck, r: hr }; r.limb('main', .14, [L*.42,w,0], [h.x,h.y,0], w*1, hr*.8); r.ball('main', .08, [h.x,h.y,0], [hr*.95,hr*.92,hr*.95]).head = h;
    r.both(s => { const e = [h.x+hr*.25,h.y+hr*1.75,s*hr*.75]; r.limb('main', .06, [h.x+.02,h.y+hr*.6,s*hr*.4], e, .065, .055); const n = norm([.88,.1,s*.45]); r.ball('main', .03, e, [.105,.105,.105]); r.eyes.push({ p: e.map((v,i)=>v+n[i]*.095), n, r: .115*(o.eye||1), mid: [h.x+hr,h.y,0], tol: .12 }); r.limb('main', .03, [h.x+hr*.75,h.y-.02,s*.09], [h.x+hr*1.25,h.y-.02,s*.15], .04, .035); });
    smile(r, h.x+hr*.95, h.y-hr*.35, hr*.6, hr*.8, .1); return { u: .9, head: h, muzzle: { x: h.x+hr*.8, y: h.y-hr*.3, w: hr*.4 }, neck: { x: L*.5, y: .32 }, tail: { x: -L*.9, y: .1 }, back: [.32,.02,-.22,-.5].map(q => ({ x: q*L, y: w*1.85-(q<-.3?.08:0), r: w })), wing: { x: .1, y: w*1.5, z: w*.7 } };
  },
  clam(r, o) {                        // mussels and clams
    const g = .5*o.bulk, L = o.len, hr = .34*o.head, y = g*.95+.14;
    [1,-1].forEach(s => { r.ball('main', .02, [-.2,y+.02,s*g*.34], [g*1.3*L,g,g*.34]); r.ball('second', .02, [-.34,y+.1,s*g*.5], [g*.85*L,g*.62,g*.22]); });
    const h = { x: g*.75*L, y: y-.04, r: hr }; r.ball('belly', .04, [h.x,h.y,0], [hr,hr*.92,hr*.95]).head = h; r.limb('belly', .08, [-.1,y-g*.6,0], [h.x-.1,.07,0], .17, .1); addEyes(r, h, o, [.86,.2,.42]); smile(r, h.x+hr*.98, h.y-hr*.35, hr*.55, hr*.7, .1);
    return { u: .8, head: h, muzzle: { x: h.x+hr*.85, y: h.y-hr*.3, w: hr*.35 }, neck: { x: h.x-.2, y }, tail: { x: -.2-g*1.3*L, y }, back: [.4,.1,-.25,-.55].map(q => ({ x: -.2+q*g, y: y+g*.9, r: g*.5 })), wing: { x: -.1, y: y+g*.4, z: g*.6 } };
  },
  jelly(r, o) {                       // jellyfish
    const g = .5*o.bulk, y = .95+.3*o.len, h = { x: .02, y, r: g };
    r.ball('main', .06, [0,y,0], [g,g*.82,g]).head = h; r.ball('second', .03, [0,y-g*.45,0], [g*1.12,g*.3,g*1.12]); r.ball('belly', .03, [0,y+g*.55,0], [g*.55,g*.35,g*.55]);
    for (let i = 0; i < 8; i++) { const a = i/8*TAU+.4, x = Math.cos(a)*g*.8, z = Math.sin(a)*g*.8; r.chain('accent', .015, [[x,y-g*.55,z],[x*1.2+.08*(i%2?1:-1),y-g*.55-.3*o.len,z*1.2],[x*.95,y-g*.55-.55*o.len,z*.95],[x*1.25,y-g*.55-.8*o.len,z*1.25]], .06, .022); }
    addEyes(r, h, o, [.9,0,.4]); smile(r, h.x+g*.98, h.y-g*.2, g*.3, g*.5, .1);
    return { u: .85, head: h, muzzle: { x: g*.9, y: y-g*.25, w: g*.3 }, neck: { x: 0, y: y-g*.4 }, tail: { x: -g, y: y-g*.4 }, back: [.6,.25,-.1,-.45].map(q => ({ x: q*g, y: y+g*.75, r: g*.5 })), wing: { x: -.1, y, z: g*.8 }, floats: true };
  },
  plantling(r, o) {                   // walking plants and mushrooms
    const g = .36*o.bulk, y = .16+g*.95*o.len, b = o.top; r.ball('main', .08, [0,y,0], [g,g*1.05*o.len,g]); r.both(s => { r.ball('feet', .04, [.1,.09,s*g*.55], [.17,.1,.12]); r.limb('main', .05, [.02,.25,s*g*.5], [.05,.12,s*g*.55], .1, .09); });
    const h = { x: .02, y: y+(b==='cap'?-.02:.06), r: g }; r.p[0].head = h;
    const top = y+g*.8*o.len, bare = ['cap','canopy','shelf','coral','puff','moss','grass','star','nest','stink','pitcher','dew'].includes(b);
    if (b === 'moss') { for (let i = 0; i < 26; i++) { const a = i*2.4, q = Math.sqrt(i/26); r.ball('leaf', .035, [Math.cos(a)*q*g*1.5-.08,top+.22-q*q*.4,Math.sin(a)*q*g*1.5], [.13,.13,.13]); } [[0,0],[.16,.2],[-.2,-.18]].forEach(([x,z]) => { r.limb('second', .01, [x,top+.2,z], [x*1.3,top+.62,z*1.3], .022, .018); r.ball('accent', .01, [x*1.3,top+.66,z*1.3], [.055,.085,.055]); }); }
    if (b === 'grass') for (let i = 0; i < 17; i++) { const a = i*2.4, q = .25+.04*(i%5), h = .75+.14*(i%4), d = [Math.cos(a)*q,Math.sin(a)*q]; const tip = [d[0]*1.7,top+h,d[1]*1.7]; r.chain('leaf', .012, curve([d[0]*.2,top-.08,d[1]*.2], [d[0]*.6,top+h*1.05,d[1]*.6], tip, 4), .045, .012); if (i % 3 === 0) r.ball('accent', .012, tip, [.05,.1,.05]); }
    if (b === 'star') { for (let i = 0; i < 8; i++) { const a = i/8*TAU; leaf(r, 'cap', [Math.cos(a)*g*.6,.12,Math.sin(a)*g*.6], [Math.cos(a),-.08,Math.sin(a)], .55, .17, [-Math.sin(a),0,Math.cos(a)], .03); } r.ball('capS', .03, [-.05,top+.1,0], [g*.55,g*.5,g*.55]); r.ball('dark', .01, [-.05,top+.1+g*.5,0], [.07,.04,.07]); }
    if (b === 'nest') { const yy = top+.12; for (let i = 0; i < 14; i++) { const a = i/14*TAU; r.limb('cap', .05, [Math.cos(a)*g*.7,top-.06,Math.sin(a)*g*.7], [Math.cos(a)*g*1.45,yy+.26,Math.sin(a)*g*1.45], .12, .085); } [[0,0],[.17,.15],[.15,-.17],[-.17,.08],[-.05,-.12]].forEach(([x,z]) => r.ball('capS', .006, [x,yy+.13,z], [.13,.085,.13])); }
    if (b === 'stink') { r.limb('belly', .05, [0,top-.1,0], [0,top+.55,0], g*.55, g*.38); r.ball('cap', .02, [0,top+.68,0], [g*.62,g*.7,g*.62]); r.ball('capS', .01, [0,top+.68+g*.66,0], [.09,.06,.09]); }
    if (b === 'pitcher') [[.05,0,.75],[-.22,.42,.55],[-.22,-.42,.55],[-.45,0,.6]].forEach(([x,z,h]) => { const t = [x*1.6,top+h,z*1.3]; r.chain('leaf', .02, [[x*.4,top-.1,z*.4],[x*1.2,top+h*.45,z],t], .06, .14); r.ball('accent', .008, [t[0],t[1]+.07,t[2]], [.17,.05,.17]); r.ball('dark', .004, [t[0]+.02,t[1]+.11,t[2]], [.09,.03,.09]); r.limb('accent', .02, [t[0]-.12,t[1]+.08,t[2]], [t[0]-.05,t[1]+.3,t[2]], .06, .1); });
    if (b === 'dew') for (let i = 0; i < 8; i++) { const a = i/8*TAU, t = [Math.cos(a)*.72,top+.28+.22*(i%2),Math.sin(a)*.72]; r.chain('leaf', .015, curve([0,top-.05,0], [t[0]*.55,t[1]+.28,t[2]*.55], t, 4), .035, .03); r.ball('accent', .01, t, [.12,.07,.12]); for (let j = 0; j < 5; j++) { const q = j/5*TAU; r.ball('capS', .004, [t[0]+Math.cos(q)*.13,t[1]+.06,t[2]+Math.sin(q)*.13], [.035,.035,.035]); } }
    if (b === 'fronds') [[0,.05,1.25],[.55,.55,.9],[.55,-.55,.9],[-.5,.6,1.05],[-.5,-.6,1.05]].forEach(([x,z,h]) => { const d = norm([x,0,z||.01]), pts = curve([0,top,0], [x*.5,top+h*1.15,z*.5], [x*1.25+(x?0:.55),top+h*(x||z>.1?.55:.75),z*1.25], 6); r.chain('leaf', .015, pts, .045, .015); pts.slice(1,6).forEach((q, i) => [1,-1].forEach(s => leaf(r, 'leaf', q, [-d[2]*s*.8+d[0]*.4,.45,d[0]*s*.8+d[2]*.4], .27-.035*i, .06, [d[0],.3,d[2]]))); });
    if (b === 'spike') [[0,0,.85],[-.18,.5,.62],[-.18,-.5,.62]].forEach(([dx,z,l]) => { const tip = [dx*1.6,top+l,z*.75]; r.limb('leaf', .03, [0,top-.1,z*.15], tip, .05, .035); for (let i = 0; i < 5; i++) { const q = .45+i*.14; r.ball('accent', .015, [tip[0]*q,top-.1+(tip[1]-top+.1)*q,z*.15+(tip[2]-z*.15)*q], [.13-.017*i,.1,.13-.017*i]); } });
    if (b === 'berries') { for (let i = 0; i < 6; i++) { const a = i*1.05; leaf(r, 'leaf', [0,top,0], [Math.cos(a),.55,Math.sin(a)], .55, .17, [-Math.sin(a),0,Math.cos(a)]); } [[0,.3,0],[.22,.2,.16],[.22,.2,-.16],[-.2,.22,.2],[-.2,.22,-.2],[.05,.45,.13],[.05,.45,-.13],[.34,.08,0]].forEach(q => r.ball('accent', .008, [q[0],top+q[1],q[2]], [.13,.13,.13])); }
    if (b === 'shelf') [[y+g*.9*o.len,1.9,-.18],[y+g*.25,1.55,-.34],[y-g*.4,1.2,-.42]].forEach(([yy,w,x]) => { r.ball('capS', .02, [x,yy-.04,0], [g*w,.075,g*w*1.05]); r.ball('cap', .02, [x-.02,yy+.035,0], [g*w*.8,.085,g*w*.85]); });
    if (b === 'coral') [[0,1.0,0],[.12,.8,.45],[.12,.8,-.45],[-.35,.85,.22],[-.35,.85,-.22],[.3,.6,0]].forEach(([dx,l,z]) => { const m = [dx*.6,top+l*.5,z*.6], t = [dx,top+l,z]; r.chain('cap', .04, [[0,top-.12,z*.2],m,t], .12, .07); [1,-1].forEach(s => r.limb('cap', .03, m, [t[0]+.16*s,t[1]-.1,t[2]+.1*s], .07, .045)); r.ball('capS', .015, t, [.085,.085,.085]); });
    if (b === 'puff') { r.ball('cap', .05, [-.12,y+g*1.15*o.len,0], [g*1.35,g*1.15,g*1.35]).cap = 1; }
    if (b === 'pads') { r.ball('leaf', .02, [-.05,top+.06,0], [g*1.7,.07,g*1.7]); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { const a = i*TAU/9+ring*.35, q = ring ? .55 : 1; leaf(r, 'accent', [0,top+.14+ring*.06,0], [Math.cos(a)*q,.45+ring*.55,Math.sin(a)*q], .42-ring*.08, .13, [-Math.sin(a),0,Math.cos(a)]); } r.ball('cap', .02, [0,top+.24,0], [.13,.11,.13]); }
    if (!bare) r.both(s => leaf(r, 'leaf', [.0,y,s*g*.8], [.2,.15,s], .48, .13, [1,.2,0]));
    if (b === 'leaves') for (let i = 0; i < 9; i++) { const a = i*2.4, q = .25+.09*(i%4); leaf(r, 'leaf', [0,y+g*.7*o.len,0], [Math.cos(a)*q*2.2,1.3-q,Math.sin(a)*q*2.2], .75, .15, [-Math.sin(a),0,Math.cos(a)]); }
    if (b === 'petals') { for (let i = 0; i < 16; i++) { const a = i/16*TAU; leaf(r, 'accent', [-.08,h.y+Math.sin(a)*g*.72,Math.cos(a)*g*.72], [-.12,Math.sin(a),Math.cos(a)], .4+.07*(i%2), .14, [0,Math.cos(a),-Math.sin(a)], .02); } r.both(s => leaf(r, 'leaf', [-.1,.22,s*.1], [-.6,.6,s], .5, .13, [1,0,0])); }
    if (b === 'cap') { r.ball('cap', .02, [0,y+g*.95*o.len,0], [g*1.75,g*.95,g*1.75]).cap = 1; r.ball('belly', .02, [0,y+g*.72*o.len,0], [g*1.55,g*.35,g*1.55]); r.both(s => r.limb('main', .04, [.05,y,s*g*.85], [.2,y-.12,s*(g+.14)], .08, .07)); }
    if (b === 'canopy') { [[0,.95,0,.5],[.25,.7,.38,.34],[.25,.7,-.38,.34],[-.3,.75,.25,.38],[-.3,.75,-.25,.38],[.05,1.25,.1,.34]].forEach(q => r.ball('leaf', .08, [q[0],y+g*o.len*.5+q[1]*.7,q[2]], [q[3],q[3]*.86,q[3]])); r.both(s => r.chain('main', .04, [[0,y+.05,s*g*.8],[.12,y+.12,s*(g+.25)],[.2,y+.34,s*(g+.34)]], .08, .04)); }
    if (b === 'needles') { [0,1,2,3].forEach(i => { r.limb('leaf', .02, [0,y+g*.55+.27*i,0], [0,y+g*.55+.27*i+.36,0], .5-.11*i, .05); }); }
    if (b === 'cactus') { r.both(s => r.chain('main', .06, [[0,y,s*g*.8],[0,y+.02,s*(g+.2)],[0,y+(s>0?.36:.24),s*(g+.22)]], .12, .11)); PARTS.headgear.flower(r, { head: { x: 0, y: y+g*o.len*.3, r: g*.75 } }); }
    addEyes(r, h, o, [.84,b==='cap'?-.05:.1,.52]);
    const tall = { leaves: y+g*.7*o.len+.55, petals: y+g*.8+.42, cap: y+g*1.9*o.len, canopy: y+g*o.len*.5+1.17, needles: y+g*.55+1.05, cactus: y+g*1.05*o.len, fronds: top+1, spike: top+.6, berries: top+.55, shelf: top+.22, coral: top+.55, puff: y+g*2.1*o.len, pads: top+.3, moss: top+.3, grass: top+.5, star: top+.35, nest: top+.4, stink: top+.95, pitcher: top+.75, dew: top+.3 }[b] ?? y+g*o.len;
    const crown = { x: 0, y: tall-g*.6, r: g*.75 }; smile(r, h.x+g*.98, h.y-g*.38, g*.42, g*.6, .12);
    return { u: .85, crown, head: { x: 0, y: y+g*.35*(o.len-1)+(b==='cap'?g*1.05:.02), r: g*.92 }, muzzle: { x: g*.9, y: h.y-g*.32, w: g*.35 }, neck: { x: 0, y: y-.05 }, tail: { x: -g*.85, y: y-.12 }, back: [.7,.35,0,-.35].map(q => ({ x: -g*Math.sqrt(1-q*q)*.95, y: y+q*g, r: g*.7 })), wing: { x: -g*.4, y: y+.08, z: g*.6 } };
  },
};
function legs6(r, y, z, xs, w, o) { r.both(s => xs.forEach((x, i) => { const f = [.24,.0,-.26][i], a = [x,y,s*z*.8]; if (o.fly) r.chain('legs', .01, [a,[x+f*.3+.04,y-.18,s*(z+.12)],[x+f*.3-.03,y-.32,s*(z+.06)]], w*.8, w*.4); else r.chain('legs', .015, [a,[x+f*.6,y+.06,s*(z+.2*o.leg)],[x+f,.09,s*(z+.32*o.leg)],[x+f+.07,.025,s*(z+.36*o.leg)]], w, w*.5); })); }
/* ===== 3. TYPES, PATTERNS, SKINS and ANIMALS ===== */
const TYPES = {            // tint colour, accent colour, parts it likes to grow, surface effect
  Wild:    { c: '#b58a5a', a: '#e8c37a', grow: {} },
  Bloom:   { c: '#6fae4a', a: '#f08fb4', grow: { back: 'leaves', headgear: 'sprout', wings: 'leaf' }, coat: 'moss' },
  Ember:   { c: '#f0672a', a: '#ffb52e', grow: { back: 'flames', tail: 'flame' }, cracks: 1, glow: '#ffc93a' },
  Tide:    { c: '#2f8fc4', a: '#55d0d8', grow: { tail: 'fin', wings: 'fins', back: 'sail' } },
  Frost:   { c: '#9fd3ee', a: '#e6f6ff', grow: { back: 'crystals', mouth: 'beard' }, coat: 'snow' },
  Storm:   { c: '#5661b8', a: '#ffe04a', grow: { headgear: 'crest', wings: 'bird' }, bolts: 1, glow: '#ffe95c' },
  Stone:   { c: '#8b8378', a: '#c0a883', grow: { back: 'rocks', tail: 'club', headgear: 'ram' }, coat: 'rock' },
  Crystal: { c: '#b06be0', a: '#7de3f0', grow: { back: 'crystals', headgear: 'unicorn' }, glow: '#d9a6ff' },
  Venom:   { c: '#8a45a8', a: '#a8e03c', grow: { tail: 'stinger', back: 'spines', mouth: 'fangs' }, blots: 1, glow: '#c4f24e' },
  Gloom:   { c: '#3c3654', a: '#8d6bd1', grow: { wings: 'bat', headgear: 'horns' }, dark: 1, glow: '#ff5d73', eye: 'glow' },
  Lumen:   { c: '#f3d98a', a: '#fff3c0', grow: { headgear: 'lure', back: 'mane' }, blots: 1, glow: '#fff08a' },
  Spore:   { c: '#c4523f', a: '#e9d6b0', grow: { back: 'mushrooms' }, coat: 'moss' },
  Metal:   { c: '#8d99a8', a: '#d9a441', grow: { back: 'plates', mouth: 'tusks' }, metal: 1 },
  Sky:     { c: '#a9cdf0', a: '#ffffff', grow: { wings: 'bird', back: 'clouds' } },
};
const PATTERNS = {         // return true where the second colour should show
  plain: () => false,
  panda: (x,y) => y < .4 || (x > .08 && x < .34),
  stripes: (x,y,z,n,q) => n[1] > -.35 && Math.sin(x*q.f*9 + noise(x*3,y*3,z*3+q.o)*4 + Math.abs(z)*3) > .35,
  bands: (x,y,z,n,q) => Math.sin(x*q.f*11 + q.o) > .1,
  spots: (x,y,z,n,q) => n[1] > -.45 && cells(x*q.f*4.6+q.o,y*q.f*4.6,z*q.f*4.6)[0] < .36,
  speckles: (x,y,z,n,q) => cells(x*q.f*8+q.o,y*q.f*8,z*q.f*8)[0] < .27,
  rosettes: (x,y,z,n,q) => { const d = cells(x*q.f*4.4+q.o,y*q.f*4.4,z*q.f*4.4)[0]; return n[1] > -.4 && d > .22 && d < .4; },
  patches: (x,y,z,n,q) => noise(x*q.f*2.6+q.o,y*q.f*2.6,z*q.f*2.6) > .56,
  net: (x,y,z,n,q) => { const d = cells(x*q.f*4+q.o,y*q.f*4,z*q.f*4); return d[1]-d[0] < .1; },
  saddle: (x,y,z,n,q) => n[1] > .25 + (noise(x*5+q.o,y*5,z*5)-.5)*.5,
  backstripe: (x,y,z,n,q) => Math.abs(z) < .1 && n[1] > .1,
  zigzag: (x,y,z,n,q) => n[1] > .0 && Math.abs(((x*q.f*4+q.o)%1+1)%1-.5)*.34 + .02 > Math.abs(Math.abs(z)-.1) && n[1] > .15,
};
const SKINS = ['fur', 'smooth', 'scales', 'feathers', 'chitin', 'bark'];
const EYES = ['round', 'fierce', 'sleepy', 'slit', 'beady', 'compound', 'glow'];

// name: body, colours [main, second, belly, accent, eye], and whatever makes that animal itself
const A = (name, body, c, x = {}) => ({ name, body, c, ...x });
const ANIMALS = Object.fromEntries([
  A('Beaver','biped',['#8a5a33','#6b4226','#c49a6c','#d9762f','#4a2c14'],{ears:'round',tail:'paddle',mouth:'buckteeth',o:{bulk:1.15},types:['Tide','Wild','Bloom']}),
  A('Lynx','quad',['#c79a68','#7a5534','#f1e4cf','#d98d4a','#e0b030'],{ears:'tufted',tail:'stub',mouth:'whiskers',pattern:'spots',eyes:'fierce',o:{leg:1.15,snout:.6,muzz:.44},types:['Frost','Gloom','Wild']}),
  A('Boar','quad',['#6d5345','#3f302b','#8c6e5c','#c0574a','#c4892e'],{ears:'pointed',tail:'stub',mouth:'tusks',back:'spines',eyes:'fierce',o:{bulk:1.25,leg:.75,chest:1.2,snout:1.4,pig:1,hoof:1,muzMat:'main',neck:.0},types:['Stone','Wild','Metal']}),
  A('Fox','quad',['#d9692b','#3a2a28','#f6ead8','#f0a34a','#d99a22'],{ears:'pointed',tail:'bushy',eyes:'slit',o:{bulk:.85,snout:1.25,muzz:.38,leg:1.05,socks:1},types:['Ember','Wild','Gloom']}),
  A('Wolf','quad',['#7d8590','#4a505c','#d9dce0','#a9b7c9','#e8b93a'],{ears:'pointed',tail:'bushy',back:'mane',eyes:'fierce',pattern:'saddle',o:{leg:1.25,snout:1.35,muzz:.42,head:.95},types:['Frost','Storm','Gloom']}),
  A('Bear','quad',['#5b4032','#3b2a22','#a37d5c','#c08b52','#33211a'],{ears:'round',tail:'stub',o:{bulk:1.5,leg:.8,snout:1,muzz:.5,head:1.1},types:['Stone','Wild','Bloom']}),
  A('Deer','quad',['#b9804d','#8a5a35','#f0dfc4','#e8b06a','#3a2418'],{ears:'side',headgear:'antlers',tail:'puff',pattern:'speckles',spot:'#f6e6c8',o:{leg:1.75,thin:.68,neck:1,bulk:.9,head:.82,snout:1.2,muzz:.4,hoof:1},types:['Bloom','Lumen','Wild']}),
  A('Moose','quad',['#5e4636','#40302a','#8a6c54','#caa36a','#2a1a12'],{ears:'side',headgear:'palms',tail:'stub',mouth:'beard',o:{leg:1.6,thin:.8,bulk:1.25,neck:.7,chest:1.25,snout:1.9,muzz:.5,hoof:1,muzMat:'main'},types:['Bloom','Stone','Frost']}),
  A('Rabbit','biped',['#a98d74','#7d6450','#f0e6da','#e6a3a0','#5a2f2a'],{ears:'long',tail:'puff',o:{bulk:.85,head:1.05},types:['Wild','Bloom','Lumen']}),
  A('Squirrel','biped',['#8f8a86','#6e5a4c','#f2ece2','#c98a52','#2b1d16'],{ears:'pointed',tail:'bushy',o:{bulk:.78,head:1},types:['Wild','Storm','Bloom']}),
  A('Raccoon','biped',['#8b8a90','#2f2d36','#d6d3d0','#b0a8a8','#3a2a1c'],{ears:'round',tail:'ringed',mask:1,o:{bulk:1},types:['Gloom','Wild','Metal']}),
  A('Skunk','quad',['#2d2a33','#f3f1ea','#3b3742','#f3f1ea','#8a6a3a'],{ears:'round',tail:'bushy',pattern:'backstripe',o:{leg:.7,bulk:.95},types:['Venom','Gloom','Wild']}),
  A('Porcupine','quad',['#574a44','#3b322f','#8d7a6a','#e8d9b8','#241812'],{ears:'round',tail:'stub',back:'quills',o:{leg:.6,bulk:1.15},types:['Metal','Wild','Venom']}),
  A('Mouse','biped',['#a59a94','#867a76','#efe6e0','#e8a7a7','#1f1716'],{ears:'huge',tail:'long',mouth:'whiskers',eyes:'beady',o:{bulk:.72,head:1.05},types:['Wild','Storm','Lumen']}),
  A('Bat','biped',['#5b4553','#3f2e3c','#8d7078','#a8606c','#f0c23a'],{ears:'huge',tail:'none',wings:'bat',mouth:'fangs',o:{bulk:.68,head:1.05},types:['Gloom','Sky','Venom']}),
  A('Crow','bird',['#33343f','#22222b','#4a4c5e','#6a6fa0','#d8d8e0'],{tail:'feathers',o:{beak:'crow'},beak:'#2a2a32',types:['Gloom','Sky','Storm']}),
  A('Cardinal','bird',['#cc2f2c','#8f2128','#e2604a','#e8483a','#2a1412'],{tail:'feathers',headgear:'crest',mask:1,maskAs:'#2b1a20',o:{bulk:.95,head:1.05,up:.9},beak:'#f08a2e',types:['Ember','Sky','Wild']}),
  A('Owl','bird',['#8a6b4c','#5c4532','#e6d6b8','#c99a5a','#f2b824'],{tail:'feathers',ears:'pointed',pattern:'speckles',o:{head:1.65,bulk:1.15,up:2.6,leg:.45,beak:'hook',disc:1,eye:1.35,neck:-.25,len:1},beak:'#e0a33a',types:['Gloom','Sky','Lumen']}),
  A('Heron','bird',['#7d93ad','#47566e','#e9edf2','#33405a','#f2cf3a'],{tail:'feathers',headgear:'crest',o:{leg:2.3,neck:1.15,bulk:.85,head:.8,beak:'long'},beak:'#e8b23c',types:['Tide','Sky','Storm']}),
  A('Goose','bird',['#8b7a66','#5f5143','#e3d9c8','#2c2a2e','#1d1512'],{tail:'feathers',o:{neck:.85,bulk:1.25,head:.85,beak:'flat',web:1,up:.25,leg:.75},beak:'#2c2a2e',types:['Tide','Sky','Wild']}),
  A('Turkey','bird',['#5f3f2e','#8f5a34','#6f4a38','#d98d3a','#1d1512'],{tail:'fan',mouth:'beard',o:{bulk:1.3,neck:.6,head:.8},beak:'#e0b060',types:['Wild','Stone','Ember']}),
  A('Snapping turtle','turtle',['#7a8250','#54602f','#c9c08a','#5e5a3a','#e0b43a'],{tail:'lizard',eyes:'fierce',o:{bulk:1.1},shell:'#6b5a35',types:['Stone','Tide','Bloom']}),
  A('Painted turtle','turtle',['#4d6b45','#2f4a35','#e8a24a','#d8492e','#e8d24a'],{tail:'stub',pattern:'stripes',spot:'#f0cf4a',shell:'#3d5248',types:['Tide','Bloom','Lumen']}),
  A('Garter snake','serpent',['#4f5c3a','#e3cf62','#e6dfa8','#d84a3a','#e8a02a'],{pattern:'backstripe',o:{},types:['Venom','Wild','Storm']}),
  A('Milksnake','serpent',['#d8c7ae','#a8452f','#efe6d4','#c04a34','#c4552a'],{pattern:'bands',o:{bulk:1.1},types:['Venom','Ember','Stone']}),
  A('Gecko','lizard',['#e8bf52','#6a4a2c','#f7eed2','#f08a4a','#d8d8c0'],{tail:'lizard',pattern:'spots',eyes:'slit',o:{pads:1,head:1.1},types:['Lumen','Wild','Ember']}),
  A('Bearded dragon','lizard',['#c98f4d','#8a5a2f','#f0dcae','#d8662e','#d8902a'],{tail:'lizard',back:'spines',mouth:'beard',pattern:'bands',o:{bulk:1.15},types:['Ember','Stone','Wild']}),
  A('Salamander','lizard',['#33323f','#f0c02e','#6a6880','#f0c02e','#161218'],{tail:'lizard',pattern:'spots',skin:'smooth',eyes:'beady',o:{leg:.85,snout:.6},types:['Tide','Ember','Gloom']}),
  A('Axolotl','lizard',['#f2b6c1','#e58aa0','#fbe4e4','#d8436a','#33202c'],{tail:'fin',ears:'gills',skin:'smooth',eyes:'beady',o:{leg:.85,snout:.5,head:1.25},types:['Tide','Lumen','Crystal']}),
  A('Frog','frog',['#5fa648','#35702f','#eee8b6','#e8b63a','#e8a62a'],{tail:'none',pattern:'patches',o:{},types:['Tide','Bloom','Venom']}),
  A('Toad','frog',['#8f7450','#5f4a34','#d9c69c','#b8683a','#e0a03a'],{tail:'none',pattern:'speckles',eyes:'sleepy',o:{bulk:1.2},types:['Stone','Venom','Spore']}),
  A('Goldfish','fish',['#f0812a','#fbe3b0','#fbd28a','#f5a33a','#2a1a1a'],{tail:'fin',pattern:'patches',o:{bulk:1.1,eye:1.2},types:['Tide','Lumen','Ember']}),
  A('Pike','fish',['#6b7f45','#c8cf86','#e9e6c0','#b0632e','#e8c83a'],{tail:'fin',pattern:'speckles',mouth:'fangs',eyes:'fierce',o:{len:1.55,bulk:.72},types:['Tide','Venom','Wild']}),
  A('Stag beetle','beetle',['#6d3524','#43201c','#8a4a30','#a85a34','#e8a83a'],{mouth:'mandibles',headgear:'clubbed',eyes:'beady',o:{},horn:'#5a2a1e',types:['Metal','Wild','Stone']}),
  A('Ladybug','beetle',['#d9342b','#26222a','#26222a','#f0ece2','#f4f0e6'],{headgear:'antennae',pattern:'spots',eyes:'round',o:{len:.85,bulk:1.08,leg:.7,head:.95},types:['Bloom','Wild','Ember']}),
  A('Firefly','beetle',['#4a4038','#e0713a','#f0e27a','#f0e27a','#1a1414'],{headgear:'antennae',wings:'clear',tail:'stub',o:{len:1.15,bulk:.82},lamp:1,types:['Lumen','Gloom','Storm']}),
  A('Honey bee','bug',['#e0a02c','#3a2a20','#f2dca0','#f0cf7a','#2a1c18'],{wings:'clear',headgear:'antennae',pattern:'bands',skin:'fur',o:{fly:1,fuzz:1,bulk:1.1},types:['Bloom','Venom','Sky']}),
  A('Hornet','bug',['#2b2830','#f2efe4','#f2efe4','#f0c43a','#e8a82a'],{wings:'clear',headgear:'antennae',mouth:'mandibles',pattern:'bands',eyes:'fierce',o:{fly:1,bulk:.95},types:['Venom','Storm','Metal']}),
  A('Ant','bug',['#4a2c28','#2a1a1a','#7a4a3a','#b5563a','#e8dcc8'],{headgear:'clubbed',mouth:'mandibles',eyes:'beady',horn:'#7a4030',o:{bulk:.9,head:1.15},types:['Stone','Metal','Wild']}),
  A('Cricket','bug',['#5f4a2c','#3a2c20','#a8885a','#c08a3a','#1a1210'],{headgear:'antennae',o:{jump:1,len:1.25},types:['Wild','Storm','Gloom']}),
  A('Monarch','flutter',['#2a2228','#f3efe6','#4a3c42','#f08a24','#f3efe6'],{wings:'butterfly',headgear:'antennae',eyes:'beady',wing:['#f0841f','#241c22','#fbf6ea'],o:{},types:['Sky','Bloom','Ember']}),
  A('Luna moth','flutter',['#efeee2','#cfe0b0','#fbfaf2','#e8c25a','#2a2a22'],{wings:'luna',headgear:'feathery',eyes:'beady',wing:['#a9dba0','#7a4a6a','#f3d98a'],o:{fuzz:1,bulk:1.2},types:['Lumen','Sky','Crystal']}),
  A('Dragonfly','flutter',['#3f9e6a','#2f6db0','#7fd0a0','#4ab0d8','#2f8a5a'],{wings:'dragonfly',eyes:'compound',o:{len:1.6,head:1.1,eye:1.5},types:['Tide','Sky','Storm']}),
  A('Mantis','mantis',['#7db84a','#4f8a38','#cfe08a','#e0a04a','#e8e29a'],{headgear:'antennae',tail:'none',o:{},types:['Bloom','Wild','Metal']}),
  A('Caterpillar','crawler',['#8dbb3f','#2e2a2a','#dfe89a','#f0c43a','#2a1c18'],{headgear:'antennae',pattern:'plain',o:{legs:'stub',band:1},types:['Bloom','Wild','Crystal']}),
  A('House centipede','crawler',['#b08a55','#6a4a34','#dcc49a','#c0693a','#241814'],{headgear:'antennae',eyes:'compound',o:{legs:'long',len:1.2,bulk:.75,head:.85,flat:.8},types:['Gloom','Venom','Storm']}),
  A('Earthworm','crawler',['#c98078','#a85e5e','#eab8a8','#d89a90','#3a1f20'],{o:{legs:'none',len:1.3,bulk:.85,head:.8,seg:1.1},skin:'smooth',types:['Stone','Tide','Wild']}),
  A('Garden spider','spider',['#c9a14a','#3a2a26','#e8d49a','#d9b83a','#2a1a14'],{pattern:'net',eyes:'beady',mouth:'fangs',o:{sock:1},types:['Wild','Venom','Gloom']}),
  A('Black widow','spider',['#2a2730','#4a4452','#3a3642','#e0342e','#e0342e'],{pattern:'plain',eyes:'glow',mouth:'fangs',o:{bulk:1.05,len:1.1},hour:1,types:['Venom','Gloom','Crystal']}),
  A('Crayfish','crab',['#a8482f','#6f2f28','#e0996a','#c95a35','#1a1210'],{headgear:'antennae',tail:'fin',eyes:'beady',o:{len:1.3,bulk:.9},types:['Tide','Metal','Stone']}),
  A('Snail','slug',['#c9a87a','#8a6a48','#ecdab8','#d98d5a','#2a1c14'],{back:'spiral',tail:'none',skin:'smooth',o:{},shell:'#a8603a',types:['Tide','Bloom','Stone']}),
  A('Leopard slug','slug',['#a89a80','#4a3f38','#dccfb4','#8a7a6a','#2a1c14'],{tail:'none',skin:'smooth',pattern:'spots',eyes:'sleepy',o:{len:1.15,bulk:1.15},types:['Tide','Venom','Gloom']}),
  A('Dandelion','plantling',['#8fbf4a','#5c8a34','#d8e89a','#f5cf2e','#3a2a14'],{tail:'none',skin:'smooth',o:{top:'petals'},types:['Bloom','Lumen','Sky']}),
  A('Aloe','plantling',['#c9865a','#a0623f','#e8b88a','#f08a5a','#2a1c14'],{tail:'none',skin:'smooth',o:{top:'leaves'},leaf:'#5fa86a',types:['Bloom','Tide','Stone']}),
  A('Maple','plantling',['#8a6248','#6a4838','#b08a68','#e05a2e','#2a1a12'],{tail:'none',skin:'bark',o:{top:'canopy',len:1.1},leaf:'#d8542a',types:['Bloom','Ember','Wild']}),
  A('Pine','plantling',['#7a5a42','#5a4030','#a8846a','#c98a4a','#1f1510'],{tail:'none',skin:'bark',o:{top:'needles'},leaf:'#2f7a50',types:['Bloom','Frost','Stone']}),
  A('Cactus','plantling',['#5a9a55','#3a7040','#a8cf8a','#f07aa8','#22180f'],{tail:'none',skin:'smooth',pattern:'speckles',spot:'#eaf2c8',o:{top:'cactus',len:1.35},types:['Bloom','Metal','Ember']}),
  A('Fly agaric','plantling',['#f0e6d2','#d8c8aa','#fbf6ea','#d8342b','#2a1a14'],{tail:'none',skin:'smooth',o:{top:'cap'},cap:['#d5312a','#fbf6ea'],types:['Spore','Venom','Lumen']}),
  A('Mussel','clam',['#3c4a5c','#24303e','#e8b898','#8aa0c0','#241814'],{tail:'none',skin:'smooth',types:['Tide','Stone','Metal']}),
  A('Jellyfish','jelly',['#a8d8ec','#78b0d8','#dcf2fa','#e898c8','#182838'],{tail:'none',skin:'smooth',types:['Tide','Lumen','Crystal']}),
].map(a => [a.name, a]));
const DEFAULT_SKIN = { quad:'fur', biped:'fur', bird:'feathers', serpent:'scales', lizard:'scales', turtle:'scales', fish:'scales', frog:'smooth', beetle:'chitin', bug:'chitin', flutter:'smooth', mantis:'chitin', crawler:'chitin', spider:'fur', crab:'chitin', slug:'smooth', clam:'smooth', jelly:'smooth', plantling:'smooth' };
const GENES = { ears: PARTS.ears, headgear: PARTS.headgear, mouth: PARTS.mouth, back: PARTS.back, tail: PARTS.tail, wings: PARTS.wings };

/* ===== 4. CREATURE: animal + seed + choices -> one finished creature ===== */
function makeCreature(animal, seed, set = {}, wild = 1) {
  const a = ANIMALS[animal], g = rngFrom(animal + '|' + seed), pickIf = (k, auto) => set[k] && set[k] !== 'auto' ? set[k] : auto;
  const c = { animal, seed, wild, traits: {}, notes: [] };
  c.body = pickIf('body', a.body); const same = c.body === a.body;
  const T1 = pickIf('type1', g() < .6 ? a.types[0] : g.pick(a.types)), others = Object.keys(TYPES).filter(t => t !== T1);
  let T2 = g() < .35 + wild*.15 ? (g() < .55 ? g.pick(a.types.filter(t => t !== T1)) : g.pick(others)) : 'none'; T2 = pickIf('type2', T2); if (T2 === T1) T2 = 'none';
  c.types = [T1, T2].filter(t => t && t !== 'none');
  for (const k in GENES) c.traits[k] = a[k] || 'none';
  if (!same && c.body === 'fish') c.traits.tail = 'fin';
  const grown = [];                                             // types grow their own parts
  for (const t of c.types) { const opts = Object.entries(TYPES[t].grow); const n = wild === 0 ? 0 : wild >= 3 ? 2 : g() < .45 + wild*.2 ? 1 : 0;
    for (let i = 0; i < n && opts.length; i++) { const [k, v] = opts.splice(Math.floor(g()*opts.length), 1)[0]; if (k === 'wings' && a.body === 'flutter') continue; const sign = a[k] && a[k] !== 'none'; if (!grown.includes(k) && (!sign || (wild >= 2 && g() < .5) || wild >= 3)) { c.traits[k] = v; grown.push(k); } } }
  if (wild >= 2 && g() < (wild-1)*.35) { const k = g.pick(Object.keys(GENES)); if (!grown.includes(k) && !(k === 'wings' && a.body === 'flutter')) { const v = g.pick(Object.keys(GENES[k]).filter(v => v !== 'none')); c.traits[k] = v; c.notes.push(`mutant ${k}`); } }
  for (const k in GENES) c.traits[k] = pickIf(k, c.traits[k]);
  c.pattern = pickIf('pattern', g() < .1*wild ? g.pick(Object.keys(PATTERNS)) : a.pattern || 'plain');
  c.skin = pickIf('skin', a.skin || DEFAULT_SKIN[a.body]);
  const tEye = c.types.map(t => TYPES[t].eye).find(Boolean);
  c.eyes = pickIf('eyes', tEye && g() < .7 && wild ? tEye : g() < .12*wild ? g.pick(EYES) : a.eyes || 'round');
  const v = .06 + wild*.055, j = (b = 1, m = 1) => b * (1 + (g()*2-1)*v*m), o = a.o || {};
  c.o = { ...(same ? o : { pads: 0, top: g.pick(['petals','leaves','cap','canopy']), legs: g.pick(['stub','long']) }), bulk: j(o.bulk), len: j(o.len), leg: j(o.leg, 1.3), head: j(o.head, 1.2), neck: (o.neck ?? .15) + (g()-.4)*v*1.5, snout: j(o.snout, 1.4), eye: j(o.eye, 1.3) };
  if (!same) for (const k of ['leg','neck','bulk','len']) c.o[k] = k === 'neck' ? .15 : j(1);
  c.extraEye = pickIf('mutation', wild >= 2 && g() < .1 ? 'third eye' : 'none'); if (c.extraEye !== 'none') c.notes.push(c.extraEye);
  if (c.extraEye === 'giant') { c.o.bulk *= 1.35; c.o.head *= .82; c.o.leg *= .9; } if (c.extraEye === 'baby') { c.o.head *= 1.4; c.o.leg *= .62; c.o.bulk *= .88; c.o.eye *= 1.15; c.o.neck *= .3; c.o.len *= .85; }
  const rare = g(); c.rarity = pickIf('colour', rare < .03*wild ? 'rare' : rare < .05*wild ? 'dark' : rare < .07*wild ? 'pale' : 'natural'); if (c.rarity !== 'natural') c.notes.push(c.rarity + ' colour');
  c.jit = [g(), g(), g(), g(), g()]; return c;
}
function buildLook(c, rig) {
  const a = ANIMALS[c.animal], lch = a.c.map(hexToLch), J = c.jit, T = c.types.map(t => TYPES[t]), mix = (p, q, k) => {   // blend like paint, so orange + blue passes through grey, not pink
    const ab = c => [c[1]*Math.cos(c[2]*TAU/360), c[1]*Math.sin(c[2]*TAU/360)], A = ab(p), B = ab(q), x = A[0]+(B[0]-A[0])*k, y = A[1]+(B[1]-A[1])*k;
    return [p[0]+(q[0]-p[0])*k, Math.max(Math.hypot(x, y), (p[1]+(q[1]-p[1])*k)*.55), Math.atan2(y, x)*360/TAU]; };
  let [main, second, belly, accent, eye] = lch; const v = (J[0]-.5), w = c.wild;
  main = [main[0]+(J[1]-.5)*.05*w, main[1], main[2]+v*14*w]; second = [second[0], second[1], second[2]+v*14*w];
  T.forEach((t, i) => { const tc = hexToLch(t.c), k = w * (i ? .1 : .13) * (t === TYPES.Wild ? 0 : 1); main = mix(main, tc, k); second = mix(second, tc, k*1.1); accent = mix(accent, hexToLch(t.a), Math.min(.85, w*.3)); if (t.dark && w) { main[0] -= .07*w; second[0] -= .05*w; belly[0] -= .06*w; } });
  if (c.rarity === 'rare') { const h = J[2]*360; main = [clamp(main[0]+.06,.5,.78), .14, h]; second = [clamp(second[0],.3,.6), .13, h+(J[3]<.5?45:160)]; accent = [.78, .16, h+180]; belly = [.91, .05, h+30]; eye = [.7,.17,h+150]; }
  if (c.rarity === 'pale') { main = [.93,.018,main[2]]; second = [.82,.04,second[2]]; belly = [.97,.01,belly[2]]; eye = [.62,.2,15]; }
  if (c.rarity === 'dark') { main = [.3,.03,285]; second = [.42,.05,285]; belly = [.4,.035,290]; }
  const tMain = T[T.length-1] || TYPES.Wild, first = T.find(t => t !== TYPES.Wild) || tMain, H = hexToLch, glow = T.map(t => t.glow).find(Boolean) || first.a, metal = T.some(t => t.metal);
  const wing = (a.wing || [null,null,null]).map((x, i) => x ? (i ? H(x) : mix(H(x), H(first.c), .12*w)) : [accent, second, belly][i]);
  if (c.rarity === 'rare') wing[0] = main;
  const m = { main, second, belly, accent, spot: a.spot ? H(a.spot) : second, eye, inner: mix(belly, [.72,.09,15], .55), nose: [.32,.03,20], dark: [.27,.025,285], feet: a.o?.socks ? second : mix(main, second, .35), legs: a.body === 'bird' ? H(a.beak||'#d99a3a') : mix(main,[.25,.03,285],.45), beak: H(a.beak || '#e0a33a'),
    horn: a.horn ? H(a.horn) : [.87,.045,85], horn2: [.72,.06,70], white: [.95,.015,90], shell: a.shell ? H(a.shell) : mix(second, [.5,.07,60], .4), rim: mix(a.shell ? H(a.shell) : second, [.72,.09,75], .4), paddle: [.4,.035,50], tongue: [.6,.19,15], mouthin: [.35,.08,15],
    leaf: a.leaf ? H(a.leaf) : H('#5f9e3f'), tcol: H(first === TYPES.Spore ? '#c94a38' : first === TYPES.Frost ? '#a8dcf4' : first === TYPES.Sky ? '#eef4fb' : first.c), glow: H(glow), clear: [.88,.045,215], wing: wing[0], wingE: wing[1], wingS: wing[2], cap: H(a.cap?.[0] || a.c[3]), capS: H(a.cap?.[1] || '#fbf6ea'), moss: H('#6f9f42'), snow: [.96,.018,230], rock: [.58,.02,80], hot: H('#e0342e') };
  if (a.body !== 'bird' && c.body === 'bird') m.beak = H('#e0a33a');
  const kinds = { glow: 'glow' }; if (first === TYPES.Ember) kinds.tcol = 'glow'; if (metal) kinds.main = kinds.second = kinds.shell = 'metal'; if (first === TYPES.Crystal || first === TYPES.Frost) kinds.tcol = 'metal';
  const ramps = {}; for (const k in m) ramps[k] = ramp(m[k], kinds[k]);
  const q = { f: .85 + J[3]*.4, o: Math.floor(J[4]*90) + .37 }, pat = PATTERNS[c.pattern], patMat = a.spot ? 'spot' : 'second', coat = w ? T.map(t => t.coat).find(Boolean) : 0, cracks = w && T.some(t => t.cracks), blots = w && T.some(t => t.blots), bolts = w && T.some(t => t.bolts), hd = rig.p.find(p => p.head)?.head, skin = c.skin;
  return { ramps, kinds, unit: 1,
    surface(o, x, y, z, n) {
      const M = o.m;
      if (M === 'wing') { const d = o.b.map((v, i) => v-o.a[i]), L = d.reduce((s, v) => s+v*v, 0), h = clamp(((x-o.a[0])*d[0]+(y-o.a[1])*d[1]+(z-o.a[2])*d[2])/L), e = Math.hypot(y-o.a[1]-d[1]*h, z-o.a[2]-d[2]*h)/(o.ra+(o.rb-o.ra)*h);
        const cc = cells(y*7+q.o, Math.abs(z)*7, 1.5), eyeSpot = Math.hypot(y-o.b[1], z-o.b[2])/o.rb; if (h > .55 && e > .78) return cc[0] < .3 ? 'wingS' : 'wingE'; if (eyeSpot < .17) return 'wingE'; if (eyeSpot < .32) return 'wingS'; if (e < .1 && h < .7 || Math.abs(Math.sin(Math.atan2(y-o.a[1], Math.abs(z-o.a[2]))*7)) < .13) return 'wingE'; return; }
      if (M === 'shell') { const d = cells(x*4+q.o, y*3, z*4); if (d[1]-d[0] < .1) return 'rim'; if (coat && n[1] > .45 && noise(x*4,y*4,z*4+q.o) > .52) return coat; return; }
      if (o.cap) { const d = cells(x*3.6+q.o, y*3.6, z*3.6)[0]; return d < .3 ? 'capS' : undefined; }
      if (o.split && Math.abs(z) < .014) return 'dark';
      if (M === 'paddle') { const d = Math.abs((y*9+z*7)%1), e = Math.abs((y*9-z*7+20)%1); return d < .16 || e < .16 ? 'dark' : undefined; }
      if (M === 'clear') { return Math.abs(((x+Math.abs(z)*1.2+y)*8)%1) < .1 ? 'second' : undefined; }
      if (M !== 'main' && M !== 'second') return;
      if (o.head && a.mask && n[0] > .15 && Math.abs((y-o.head.y)/o.head.r-.18+Math.abs(z/o.head.r)*.18) < .3) return a.maskAs ? 'dark' : 'second';
      if (a.lamp && x < -.42) return 'glow'; if (a.hour && o.abd && n[0] < .3 && Math.abs(z) < Math.abs(y-.62)*.7+.035 && Math.abs(y-.62) < .16) return 'hot';
      if (coat && n[1] > .52 && noise(x*4.5+q.o,y*4.5,z*4.5) > (coat === 'snow' ? .42 : .5)) return coat;
      if (M !== 'main') return;
      if (a.headTint && o.head) return 'second';
      if (cracks) { const d = cells(x*3.4+q.o,y*3.4,z*3.4); if (d[1]-d[0] < .055 && noise(x*2,y*2,z*2+q.o) > .42) return 'glow'; }
      if (bolts && !o.head) { const f = ((x*2.1+q.o)%1+1)%1, zz = Math.abs(((y*3.2)%1+1)%1-.5)*.32; if (Math.abs(f-.4-zz) < .055 && Math.abs(z) > .1) return 'glow'; }
      if (blots && !o.head) { const d = cells(x*3.6+q.o+5,y*3.6,z*3.6)[0]; if (d < .2) return 'glow'; }
      if (skin !== 'chitin' && n[1] < -.42 && !o.head) return 'belly';
      if (pat(x, y, z, n, q) && !(o.head && ['bands'].includes(c.pattern) === false && n[0] > .82)) return patMat;
    },
    grain(o, M, x, y, z, n, s) {
      if (o.t === 2 || ['white','horn','eye','nose','glow','clear','wing','beak','inner'].includes(M)) return 0;
      if (s < 28) return 0;
      if (skin === 'fur' || M === 'snow' || M === 'moss') { const t = noise(x*13+z*5, y*6.5+q.o, z*13-x*4); return (t-.5)*.26; }
      if (skin === 'feathers') { const row = Math.floor(y*11), f = (y*11)-row, u = ((x-z)*8+(row%2)*.5); const e = Math.abs(u-Math.round(u))*1.4; return f < .28 + e*.4 ? -.1 : .03; }
      if (skin === 'scales') { const row = Math.floor(y*12), f = (y*12)-row, u = ((x-z*.9)*11+(row%2)*.5); const e = Math.abs(u-Math.round(u)); return f+e*1.1 < .42 ? -.13 : f > .75 && e < .25 ? .06 : 0; }
      if (skin === 'bark') { return (noise(x*15,y*2.5+q.o,z*15)-.5)*.42; }
      if (skin === 'chitin') { const t = dotL(n); return t > .9 ? .2 : t < .35 ? -.04 : 0; }
      return dotL(n) > .955 ? .1 : 0;
    } };
}
const dotL = n => clamp(n[0]*.45+n[1]*.72+n[2]*.5);
function buildRig(c) {
  const r = new Rig(), S = BODIES[c.body](r, c.o); const a = ANIMALS[c.animal]; S.tip = c.animal === 'Fox' || c.animal === 'Red fox' ? 'belly' : 'second';
  for (const k in GENES) { const n = r.p.length, top = (k === 'ears' || k === 'headgear') && S.crown; GENES[k][c.traits[k]]?.(r, top ? { ...S, head: S.crown } : S); if (k === 'ears' && a.earMat) r.p.slice(n).forEach(o => { if (o.m === 'main') o.m = a.earMat; }); }
  if (c.extraEye === 'third eye' && r.eyes.length) { const h = S.head, n = norm([.72,.72,0]); r.eyes.push({ p: [h.x+n[0]*h.r*.95,h.y+n[1]*h.r*.9,h.z||0], n, r: h.r*.3, tol: h.r*.6, w: .85 }); }
  if (c.extraEye === 'one eye' && r.eyes.length > 1) { const e = r.eyes[0], h = S.head; const n = norm([.95,.25,0]); r.eyes = [{ ...e, p: [h.x+n[0]*h.r,h.y+n[1]*h.r,h.z||0], n, r: h.r*.46, w: 1, tol: h.r*.6 }]; }
  if (c.extraEye === 'two tails' && c.traits.tail !== 'none') { const at = r.p.length; GENES.tail[c.traits.tail](r, S); const add = r.p.slice(at); for (const o of add) { const sh = v => [v[0]+.05, v[1]+.1, -v[2]-.22]; if (o.c) { o.c = sh(o.c); o.mid = o.c; } if (o.a) { o.a = sh(o.a); o.b = sh(o.b); o.mid = sh(o.mid); } } }
  r.eyes.forEach(e => e.style = c.eyes); r.S = S; return r;
}
function drawCreature(c, opt) { const rig = buildRig(c); return renderRig(rig, buildLook(c, rig), opt); }
/* ===== 5. SPECIES: one line per scannable thing. To add one, copy a line.
   S(group, scientific name, common name, template from ANIMALS, colours "main second belly accent [eye]", changes) */
const SPECIES = [];
function S(group, sci, name, base, colours, x = {}) {
  const b = ANIMALS[base];
  const c = colours ? colours.split(' ').map(h => '#' + h) : [...b.c];
  if (c.length < 5) c.push(b.c[4]);
  ANIMALS[name] = { ...b, ...x, name, c, o: { ...b.o, ...x.o } };
  SPECIES.push({ group, sci, name });
}
let G = 'mammal';
S(G,'Sciurus carolinensis','Eastern gray squirrel','Squirrel');
S(G,'Tamiasciurus hudsonicus','American red squirrel','Squirrel','b5562c 8a3c1e f6ead6 e08a3a',{o:{bulk:.7}});
S(G,'Tamias striatus','Eastern chipmunk','Squirrel','b9804a 3a2a22 f2e4cc e0a050',{pattern:'backstripe',ears:'round',o:{bulk:.68}});
S(G,'Glaucomys sabrinus','Northern flying squirrel','Squirrel','9a7f6a 6e584a f4eee4 c9a070',{wings:'bat',eyes:'beady',o:{eye:1.4}});
S(G,'Procyon lotor','Raccoon','Raccoon');
S(G,'Mephitis mephitis','Striped skunk','Skunk');
S(G,'Sylvilagus floridanus','Eastern cottontail rabbit','Rabbit');
S(G,'Lepus americanus','Snowshoe hare','Rabbit','e6e2dc b6ab9e fbfaf6 d8b0a8',{types:['Frost','Wild','Sky'],o:{leg:1.4}});
S(G,'Oryctolagus cuniculus','Domestic rabbit','Rabbit','e9ddcf 9a7258 fbf6ee eaa8a8',{ears:'floppy'});
S(G,'Marmota monax','Groundhog','Beaver','8a6a48 4e3a2a b89a72 b0763a',{tail:'stub',types:['Stone','Wild','Bloom']});
S(G,'Castor canadensis','North American beaver','Beaver');
S(G,'Ondatra zibethicus','Muskrat','Beaver','5a4030 3a2a22 9a7a5c b8763a',{tail:'long',o:{bulk:.9}});
S(G,'Cavia porcellus','Guinea pig','Bear','c9813f f4ece0 f8efe2 e0a060',{ears:'floppy',pattern:'patches',tail:'none',eyes:'round',types:['Wild','Bloom','Lumen'],o:{bulk:1.05,leg:.35,len:.9,head:1.15}});
S(G,'Mesocricetus auratus','Golden hamster','Mouse','e0a458 c07c34 faf0da eaa8a0',{ears:'round',tail:'stub',o:{bulk:1.1}});
S(G,'Peromyscus maniculatus','Deer mouse','Mouse','a3744c 7a5238 f6f0e6 e3a29c');
S(G,'Mus musculus','House mouse','Mouse');
S(G,'Rattus norvegicus','Brown rat','Mouse','7d654f 5a4436 cbbba6 d99a94',{ears:'round',types:['Gloom','Wild','Venom'],o:{bulk:.95,len:1.15}});
S(G,'Microtus pennsylvanicus','Meadow vole','Mouse','7a5c42 58402e b9a48c c99088',{ears:'round',tail:'stub',o:{bulk:.95}});
S(G,'Condylura cristata','Star-nosed mole','Mouse','3b3036 2a2228 5c4c54 e79aa0',{ears:'none',tail:'long',mouth:'whiskers',headgear:'none',o:{eye:.55,snout:1.6},types:['Stone','Gloom','Tide']});
S(G,'Atelerix albiventris','Pet hedgehog','Porcupine','c9b296 6e5640 f4ead8 eaa8a0',{o:{bulk:.95,leg:.4,snout:1.3}});
S(G,'Erethizon dorsatum','North American porcupine','Porcupine');
S(G,'Didelphis virginiana','Virginia opossum','Fox','b9b6b4 55525a f1eeea e7a3a6 1c1418',{tail:'long',ears:'round',eyes:'beady',types:['Gloom','Wild','Venom'],o:{socks:0,leg:.75}});
S(G,'Mustela richardsonii','American ermine','Fox','b98a58 2a2020 f8f0dc c89a60 1a1210',{ears:'round',tail:'tufted',eyes:'beady',o:{len:1.35,leg:.6,bulk:.7}});
S(G,'Mustela furo','Ferret','Fox','e8dcc4 5a4438 f6efe0 e0b090 3a1a14',{ears:'round',tail:'bushy',eyes:'beady',mask:1,maskAs:'#4a3830',o:{len:1.4,leg:.55,bulk:.78}});
S(G,'Neogale vison','American mink','Fox','4a3028 33211c 6a4a3c a86a48 1a1210',{ears:'round',eyes:'beady',types:['Tide','Gloom','Wild'],o:{socks:0,len:1.35,leg:.6,bulk:.75}});
S(G,'Lontra canadensis','River otter','Fox','6b4a34 4a3226 c8ac88 b88050 2a1a12',{ears:'round',tail:'lizard',mouth:'whiskers',eyes:'round',types:['Tide','Wild','Storm'],o:{socks:0,len:1.4,leg:.6,muzz:.55,snout:.8}});
S(G,'Pekania pennanti','Fisher','Fox','43302a 2a1e1c 6e5448 8a6a58 c89a30',{ears:'round',types:['Gloom','Wild','Stone'],o:{socks:0,len:1.3,leg:.75,bulk:.9}});
S(G,'Martes americana','American marten','Fox','9a6434 4a2e20 e8b86a c88a48 2a1a10',{types:['Bloom','Wild','Ember'],o:{len:1.2,leg:.8,bulk:.75}});
S(G,'Vulpes vulpes','Red fox','Fox');
S(G,'Canis latrans','Coyote','Wolf','ad8a62 6a5444 ece0ca c8a070 d89a30',{types:['Stone','Wild','Ember'],o:{bulk:.82,snout:1.45}});
S(G,'Canis lupus','Gray wolf','Wolf');
S(G,'Canis familiaris','Domestic dog','Wolf','d9a45a b47a38 f6e8cc e05a50 3a2010',{ears:'floppy',back:'none',pattern:'plain',eyes:'round',tail:'long',types:['Wild','Lumen','Bloom'],o:{leg:1,snout:1,muzz:.5,head:1.12}});
S(G,'Felis catus','Domestic cat','Lynx','d98a3c a65a22 faf0de e8a0a0 7ab83a',{ears:'pointed',tail:'long',pattern:'stripes',eyes:'slit',types:['Wild','Gloom','Lumen'],o:{leg:.85,bulk:.85,head:1.15}});
S(G,'Lynx canadensis','Canada lynx','Lynx');
S(G,'Lynx rufus','Bobcat','Lynx','b07a4a 5a3a2a ecdcc2 c86a3a c89a20',{types:['Ember','Wild','Stone'],o:{leg:.95}});
S(G,'Puma concolor','Cougar','Lynx','c89058 8a5c36 eeddc0 b86838 c8a030',{ears:'round',tail:'long',pattern:'plain',types:['Stone','Wild','Ember'],o:{len:1.25,bulk:1.05,leg:1}});
S(G,'Panthera leo','Lion','Lynx','d9a248 8a4a1e f2dcb0 b86a28 d89018',{ears:'round',tail:'tufted',back:'mane',pattern:'plain',types:['Ember','Lumen','Wild'],o:{bulk:1.25,head:1.1,snout:.8,muzz:.52}});
S(G,'Panthera tigris','Tiger','Lynx','e8801c 2a1c18 f8ecd4 f0a030 d8c020',{ears:'round',tail:'long',pattern:'stripes',types:['Ember','Storm','Wild'],o:{bulk:1.3,leg:1,snout:.8,muzz:.52}});
S(G,'Panthera uncia','Snow leopard','Lynx','cfd0d4 4a4650 f6f6f4 a8b8cc 70b8c8',{ears:'round',tail:'bushy',pattern:'rosettes',types:['Frost','Sky','Stone'],o:{bulk:1.1,leg:.95}});
S(G,'Acinonyx jubatus','Cheetah','Lynx','e0ac50 2e201a f6e6c4 d88030 c07818',{ears:'round',tail:'long',pattern:'spots',types:['Storm','Ember','Wild'],o:{leg:1.4,bulk:.8,head:.85}});
S(G,'Ursus americanus','American black bear','Bear','322c30 221d22 a5805c 6a5a60',{types:['Gloom','Bloom','Wild']});
S(G,'Ursus arctos','Brown bear','Bear');
S(G,'Ursus maritimus','Polar bear','Bear','eef0ea c6ccd0 fbfcf8 a8cce0 1a1a20',{types:['Frost','Tide','Lumen'],o:{neck:.4,snout:1.25,muzz:.45}});
S(G,'Ailuropoda melanoleuca','Giant panda','Bear','f2f0ea 2a262c fbfaf6 7ab060 201418',{pattern:'panda',mask:1,maskAs:'#2a262c',earMat:'dark',types:['Bloom','Wild','Lumen'],o:{head:1.25,snout:.7}});
S(G,'Phascolarctos cinereus','Koala','Bear','9c9aa0 6e6a74 e8e6e4 c8a0a8 2a1a14',{ears:'huge',tail:'none',types:['Bloom','Wild','Lumen'],o:{bulk:1.1,leg:.55,len:.75,head:1.25}});
S(G,'Ailurus fulgens','Red panda','Raccoon','c05224 3a201c f6e8d4 e08a40 2a140c',{ears:'pointed',types:['Ember','Bloom','Wild']});
S(G,'Gorilla gorilla','Gorilla','Beaver','39363c 252328 6a6670 8a5a48 7a4a20',{ears:'side',tail:'none',mouth:'fangs',types:['Stone','Wild','Gloom'],o:{bulk:1.45,head:1.05}});
S(G,'Osphranter rufus','Red kangaroo','Rabbit','b8683c 8a4a2c efd8bc d89060',{tail:'long',types:['Ember','Stone','Wild'],o:{bulk:1,leg:1.6,head:.85,snout:1.4}});
S(G,'Choloepus hoffmanni','Sloth','Raccoon','a08a6c 5a4636 e2d2b4 8aa858 2a1810',{ears:'none',tail:'stub',eyes:'sleepy',types:['Bloom','Stone','Lumen']});
S(G,'Dasypus novemcinctus','Armadillo','Porcupine','b09a88 7a685c d8c4b0 c8a080',{ears:'pointed',back:'shell',tail:'long',types:['Metal','Stone','Wild'],o:{snout:1.6,muzz:.35}});
S(G,'Myotis lucifugus','Little brown bat','Bat','7a5236 4e3424 a8805c b0705a');
S(G,'Sus scrofa','Wild boar','Boar');
S(G,'Sus domesticus','Domestic pig','Boar','eea6a0 d07c7c f8c8c0 e06a70 3a1c18',{back:'none',mouth:'none',tail:'curl',eyes:'round',types:['Wild','Bloom','Lumen']});
S(G,'Odocoileus virginianus','White-tailed deer','Deer');
S(G,'Alces alces','Moose','Moose');
S(G,'Cervus canadensis','Elk','Deer','a87448 4a2e22 e8cca0 d89850',{ears:'side',pattern:'plain',back:'mane',types:['Stone','Bloom','Storm'],o:{bulk:1.15}});
S(G,'Rangifer tarandus','Caribou','Deer','8a7460 4e4038 ece6dc c8a878',{pattern:'plain',mouth:'beard',types:['Frost','Sky','Wild'],o:{leg:1.5,bulk:1.1}});
S(G,'Bison bison','American bison','Moose','5c3a26 33201a 7a5238 a86838',{headgear:'horns',ears:'round',tail:'tufted',back:'mane',types:['Stone','Storm','Ember'],o:{leg:.8,bulk:1.5,head:1.1,neck:0,snout:1,thin:1}});
S(G,'Bos taurus','Cow','Moose','f0ece6 33282a f8f4ee eaa0a0 2a1810',{headgear:'horns',ears:'side',tail:'tufted',mouth:'none',pattern:'patches',muzMat:'inner',types:['Wild','Bloom','Stone'],o:{leg:.95,bulk:1.3,thin:1,snout:1,muzMat:'inner',neck:.2}});
S(G,'Equus caballus','Horse','Deer','9a5c34 2e1e1a c89468 d88040',{headgear:'none',ears:'pointed',tail:'bushy',back:'mane',pattern:'plain',types:['Storm','Wild','Sky'],o:{bulk:1.15,leg:1.5,snout:1.7,muzz:.45}});
S(G,'Equus quagga','Zebra','Deer','f1efe8 26222a f8f6f0 6a6a78',{headgear:'none',ears:'pointed',tail:'tufted',back:'spines',pattern:'stripes',spot:'#26222a',types:['Storm','Wild','Lumen'],o:{bulk:1.1,leg:1.4,snout:1.6}});
S(G,'Ovis aries','Sheep','Deer','efe9da 5a463c f8f4e8 d8c8a8',{headgear:'ram',pattern:'plain',skin:'fur',back:'clouds',types:['Sky','Lumen','Wild'],o:{bulk:1.25,leg:.85,neck:.2,thin:.8}});
S(G,'Capra hircus','Goat','Deer','c9bca8 6a5a4c f0ebde a89070 c89a10',{headgear:'horns',mouth:'beard',pattern:'saddle',spot:null,eyes:'slit',types:['Stone','Wild','Storm'],o:{leg:1.15,bulk:1}});
S(G,'Loxodonta africana','African elephant','Moose','8e8c92 6a666e b4b0b4 c89aa0 2a1a14',{ears:'huge',headgear:'none',mouth:'trunk',tail:'tufted',skin:'smooth',types:['Stone','Tide','Metal'],o:{leg:.9,bulk:1.6,head:1.3,neck:0,snout:.4,thin:1.3}});
S(G,'Giraffa camelopardalis','Giraffe','Deer','a8642c 7a4420 f2dca8 e0a040',{headgear:'antennae',pattern:'net',spot:'#f4e0ae',types:['Lumen','Wild','Sky'],o:{leg:2,neck:2.2,head:.75}});
S(G,'Diceros bicornis','Rhinoceros','Boar','8c8a88 66625f a8a4a0 b0a090 2a1810',{ears:'pointed',headgear:'nosehorn',back:'none',mouth:'none',tail:'tufted',skin:'smooth',types:['Metal','Stone','Wild'],o:{bulk:1.55,leg:.85,pig:0}});
S(G,'Hippopotamus amphibius','Hippopotamus','Boar','8a6a80 6a4a62 c89aa8 d87a8a 2a141c',{ears:'round',back:'none',mouth:'tusks',skin:'smooth',eyes:'round',types:['Tide','Stone','Wild'],o:{bulk:1.6,leg:.55,muzz:.8,snout:1.1,pig:0,head:1.15}});

G = 'bird';
S(G,'Corvus brachyrhynchos','American crow','Crow');
S(G,'Corvus corax','Common raven','Crow','26242e 17161c 3a3848 7a68b0 c8c8d8',{mouth:'beard',types:['Gloom','Storm','Metal'],o:{bulk:1.2}});
S(G,'Cyanocitta cristata','Blue jay','Cardinal','3f7fd0 24427a e8eef4 6ab0f0',{maskAs:'#1c2038',beak:'#33303a',types:['Sky','Storm','Tide']});
S(G,'Cardinalis cardinalis','Northern cardinal','Cardinal');
S(G,'Poecile atricapillus','Black-capped chickadee','Cardinal','a8a29a 33303a f4eee2 d8b080',{headgear:'none',maskAs:'#1a181e',beak:'#2a2830',types:['Frost','Sky','Wild'],o:{bulk:.95,head:1.25,leg:.7}});
S(G,'Turdus migratorius','American robin','Cardinal','6a5e58 3a302e e8722c c85820',{headgear:'none',mask:0,beak:'#e8b030',types:['Bloom','Wild','Sky']});
S(G,'Passer domesticus','House sparrow','Cardinal','9a7250 5a3c2a e2d4bc b07848',{headgear:'none',pattern:'speckles',beak:'#6a5444',types:['Wild','Sky','Stone'],o:{bulk:.85}});
S(G,'Haemorhous mexicanus','House finch','Cardinal','a88468 6a5040 e8dcc8 d8443a',{headgear:'none',mask:0,pattern:'speckles',beak:'#8a6a54',types:['Wild','Ember','Bloom'],o:{bulk:.82}});
S(G,'Junco hyemalis','Dark-eyed junco','Cardinal','5c5a66 3a3844 f0ece6 8a88a0',{headgear:'none',mask:0,beak:'#e8b0a0',types:['Frost','Gloom','Sky'],o:{bulk:.85}});
S(G,'Spinus tristis','American goldfinch','Cardinal','f2cc1c 2a262c faf2c0 ffe040',{headgear:'none',maskAs:'#201c22',types:['Lumen','Bloom','Sky'],o:{bulk:.82}});
S(G,'Icterus galbula','Baltimore oriole','Cardinal','f0861c 26222a f8b030 ffa020',{headgear:'none',pattern:'saddle',beak:'#7a7a8a',types:['Ember','Bloom','Sky']});
S(G,'Megaceryle alcyon','Belted kingfisher','Cardinal','4a7aa8 2a4666 f0f2f2 c87040',{mask:0,pattern:'saddle',beak:'#3a3a44',types:['Tide','Sky','Storm'],o:{head:1.25,beak:'long',leg:.6}});
S(G,'Sitta carolinensis','White-breasted nuthatch','Cardinal','7c8c9c 2c2e3a f8f6f0 b86a4a',{headgear:'none',maskAs:'#22242e',types:['Bloom','Frost','Wild'],o:{beak:'long',bulk:.85,leg:.6}});
S(G,'Agelaius phoeniceus','Red-winged blackbird','Crow','2a2830 d8342a 3a3844 f0c030',{pattern:'saddle',types:['Ember','Gloom','Sky'],o:{bulk:.85,beak:'cone'}});
S(G,'Quiscalus quiscula','Common grackle','Crow','2c2c48 1c3a48 3a3a5a 7a50c0 e8d040',{tail:'fan',types:['Metal','Gloom','Storm'],o:{bulk:.9}});
S(G,'Sturnus vulgaris','European starling','Crow','34303c 2a4a44 46424e 8a60b0 3a2a20',{pattern:'speckles',spot:'#e8dcc0',beak:'#e8c040',types:['Metal','Sky','Gloom'],o:{bulk:.85,beak:'cone'}});
S(G,'Columba livia','Rock pigeon','Goose','8a93a8 4c5268 c8ccd8 7a68b0 e07820',{beak:'#4a4450',types:['Metal','Sky','Wild'],o:{neck:.25,head:.9,web:0,beak:'cone',bulk:1.05}});
S(G,'Zenaida macroura','Mourning dove','Goose','a8907c 6e5a50 e0d0c0 b88a90 2a1a20',{tail:'feathers',pattern:'speckles',beak:'#4a3c3c',types:['Sky','Lumen','Wild'],o:{neck:.2,web:0,beak:'cone',bulk:.95}});
S(G,'Branta canadensis','Canada goose','Goose');
S(G,'Anas platyrhynchos','Mallard','Goose','7a6450 1f6a48 d8ccb8 3a58b0 1a1008',{maskAs:'#000000',pattern:'saddle',headTint:1,beak:'#eec024',types:['Tide','Sky','Bloom'],o:{neck:.3,bulk:1.05,head:1}});
S(G,'Aix sponsa','Wood duck','Goose','8a5a3a 1e5a4a e8d0a0 7a3a70 d8281c',{headgear:'crest',pattern:'saddle',beak:'#d8582c',types:['Tide','Bloom','Lumen'],o:{neck:.25,head:1.1}});
S(G,'Cygnus olor','Mute swan','Goose','f4f4f0 d4d8de fcfcfa 2a262c',{beak:'#e8702c',types:['Lumen','Tide','Frost'],o:{neck:1.5,bulk:1.2}});
S(G,'Gavia immer','Common loon','Goose','2a2c36 e8ecf0 f4f6f6 4a5a70 c81c1c',{pattern:'speckles',beak:'#2a2a30',types:['Tide','Gloom','Frost'],o:{neck:.4,leg:.35,beak:'crow'}});
S(G,'Phalacrocorax auritus','Double-crested cormorant','Goose','2c2c32 1e1e26 4a464e e89030 30b0a0',{headgear:'feathery',beak:'#d89038',types:['Tide','Gloom','Storm'],o:{neck:1,beak:'hook'}});
S(G,'Larus delawarensis','Ring-billed gull','Goose','e8eaec 8c96a8 fafafa 3a3a44 d8a818',{beak:'#eec434',types:['Sky','Tide','Storm'],o:{neck:.25,beak:'hook'}});
S(G,'Charadrius vociferus','Killdeer','Heron','9a7a58 3a2e28 f6f2ea d86a30 d81c1c',{headgear:'none',beak:'#2a2628',pattern:'bands',types:['Stone','Sky','Wild'],o:{leg:1.4,neck:.1,bulk:.8,beak:'cone',head:1}});
S(G,'Ardea herodias','Great blue heron','Heron');
S(G,'Phoenicopterus roseus','Flamingo','Heron','f08a9a d8506a fbc0c8 e84a60 f0d040',{headgear:'none',beak:'#3a2a30',types:['Tide','Lumen','Bloom'],o:{beak:'hook',leg:2.5,neck:1.3}});
S(G,'Struthio camelus','Ostrich','Turkey','33282c f0ece4 4a3a40 e8a898 2a1810',{mouth:'none',tail:'bushy',beak:'#e0a888',types:['Stone','Storm','Wild'],o:{leg:2.1,neck:1.4,head:.7,bulk:1.2}});
S(G,'Meleagris gallopavo','Wild turkey','Turkey');
S(G,'Gallus gallus','Chicken','Turkey','f2ead8 d8c4a0 fbf6ea d8342a 2a1408',{headgear:'crest',tail:'feathers',beak:'#eec040',types:['Wild','Ember','Lumen'],o:{bulk:1.05,neck:.2,head:.95,leg:.75}});
S(G,'Pavo cristatus','Peacock','Turkey','1c5ac0 1c8a68 2a78b8 3ad0a0 1a1008',{headgear:'antennae',mouth:'none',beak:'#c8b8a0',types:['Crystal','Lumen','Sky'],o:{neck:.75,head:.75}});
S(G,'Cathartes aura','Turkey vulture','Turkey','3a2c28 201a1c 4a3a34 c8383a 6a4a30',{mouth:'none',tail:'feathers',wings:'bird',mask:1,maskAs:'#c83a3a',beak:'#e8e0d0',types:['Gloom','Venom','Sky'],o:{beak:'hook',head:.85}});
S(G,'Haliaeetus leucocephalus','Bald eagle','Turkey','4a2e20 f4f0e6 5a3a28 f0c030 e8b010',{mouth:'none',tail:'feathers',wings:'bird',headTint:1,eyes:'fierce',beak:'#f0bc20',types:['Sky','Storm','Stone'],o:{beak:'hook',head:1,neck:.3}});
S(G,'Buteo jamaicensis','Red-tailed hawk','Owl','8a5434 b84a28 f0e0c4 d86030 c87a18',{ears:'none',eyes:'fierce',pattern:'speckles',beak:'#e8c050',wings:'bird',types:['Ember','Sky','Storm'],o:{disc:0,head:1.1,eye:1,up:1.4,leg:.9}});
S(G,'Accipiter cooperii','Cooper\'s hawk','Owl','5c6a84 3a4258 f0d0b0 b86a48 d83820',{ears:'none',eyes:'fierce',pattern:'speckles',spot:'#c87048',beak:'#4a4a58',types:['Storm','Sky','Metal'],o:{disc:0,head:1,eye:1,up:1.4,leg:1.1,bulk:.95}});
S(G,'Falco sparverius','American kestrel','Owl','c8682c 4a6a98 f4e4c4 2a2024 2a1808',{ears:'none',eyes:'fierce',pattern:'speckles',spot:'#2a2024',beak:'#e8c050',wings:'bird',types:['Ember','Storm','Sky'],o:{disc:0,head:1.15,eye:1.1,up:1.6,bulk:.85}});
S(G,'Falco peregrinus','Peregrine falcon','Owl','4a5468 2a2e3c e8e0d4 eec030 2a1808',{ears:'none',eyes:'fierce',mask:1,maskAs:'#1c1e28',beak:'#e8c040',wings:'bird',types:['Storm','Sky','Metal'],o:{disc:0,head:1.1,eye:1,up:1.5}});
S(G,'Bubo virginianus','Great horned owl','Owl');
S(G,'Bubo scandiacus','Snowy owl','Owl','f2f2ee 4a4650 fbfbf8 d8d8e0 f0c010',{ears:'none',spot:'#4a4650',types:['Frost','Lumen','Sky']});
S(G,'Strix varia','Barred owl','Owl','8a7462 4e3e36 e8ddc8 a89078 2a140c',{ears:'none',pattern:'bands',types:['Gloom','Bloom','Wild']});
S(G,'Megascops asio','Eastern screech owl','Owl','a85c3c 6e3a28 e8d0b8 d88050 e8c020',{pattern:'stripes',types:['Ember','Gloom','Bloom'],o:{bulk:.9,head:1.75}});
S(G,'Dryobates pubescens','Downy woodpecker','Cardinal','2a282e f4f2ec f8f6f0 d82828',{headgear:'none',pattern:'spots',mask:0,beak:'#4a4650',types:['Wild','Bloom','Frost'],o:{beak:'long',bulk:.82}});
S(G,'Dryocopus pileatus','Pileated woodpecker','Cardinal','2a282e f4f0e8 33303a e82424',{maskAs:'#000000',beak:'#6a6468',types:['Bloom','Ember','Wild'],o:{beak:'long',neck:.4,bulk:1.05}});
S(G,'Archilochus colubris','Ruby-throated hummingbird','Cardinal','2c9a5a 1a5a44 eef0ea d81c40',{headgear:'none',mask:0,wings:'clear',beak:'#2a242a',types:['Bloom','Sky','Crystal'],o:{beak:'long',bulk:.65,head:1.05,leg:.4}});
S(G,'Melopsittacus undulatus','Budgerigar','Cardinal','6ac83a f0e048 a8e060 2a78d0',{headgear:'none',mask:0,pattern:'bands',spot:'#2a3a20',beak:'#d8a868',types:['Bloom','Lumen','Sky'],o:{beak:'hook',bulk:.85}});
S(G,'Nymphicus hollandicus','Cockatiel','Cardinal','a8a6ac f4e048 d8d6dc f07828',{mask:0,beak:'#8a8890',types:['Lumen','Sky','Storm'],o:{beak:'hook'}});
S(G,'Ara macao','Scarlet macaw','Cardinal','d8241c 1c5cc8 e85030 f0c818',{headgear:'none',maskAs:'#000000',mask:0,pattern:'saddle',tail:'long',beak:'#e8dcc4',types:['Ember','Tide','Bloom'],o:{beak:'hook',bulk:1.15}});
S(G,'Fratercula arctica','Atlantic puffin','Goose','28262e f4f2ec fcfaf4 f07020',{mask:1,maskAs:'#fbfaf4',beak:'#f06820',types:['Tide','Frost','Sky'],o:{neck:0,head:1.3,up:1.3,leg:.5,beak:'hook',bulk:.95}});
S(G,'Aptenodytes forsteri','Emperor penguin','Goose','26283a 1a1c28 f6f4ec f0b030 2a1808',{tail:'stub',beak:'#3a3440',types:['Frost','Tide','Wild'],o:{neck:0,up:4,leg:.2,head:1.05,beak:'crow'}});

G = 'insect';
S(G,'Danaus plexippus','Monarch butterfly','Monarch');
S(G,'Vanessa atalanta','Red admiral butterfly','Monarch','241c1e f4f0ea 3a2e30 d83a24',{wing:['#33262a','#d83a24','#f8f4ee'],types:['Ember','Sky','Gloom']});
S(G,'Nymphalis antiopa','Mourning cloak butterfly','Monarch','33202a f0e0a0 4a3038 6a90d8',{wing:['#5a2430','#e8d48a','#6a90d8'],types:['Gloom','Sky','Bloom']});
S(G,'Papilio canadensis','Canadian tiger swallowtail','Monarch','2a2420 f4d028 4a4030 e86028',{wing:['#f4d028','#241c18','#4a80c8'],tail:'fin',types:['Lumen','Sky','Storm']});
S(G,'Pieris rapae','Cabbage white butterfly','Monarch','8a8a80 f4f4ea d8d8c8 b8d868',{wing:['#f6f6ea','#5a5a54','#d8e088'],types:['Bloom','Sky','Lumen']});
S(G,'Morpho peleides','Blue morpho butterfly','Monarch','2a2830 1c1c28 4a4452 30a0f0',{wing:['#1c8cf0','#14141c','#90e0ff'],types:['Crystal','Sky','Tide']});
S(G,'Actias luna','Luna moth','Luna moth');
S(G,'Hyalophora cecropia','Cecropia moth','Luna moth','a83a2c e8d8c0 f0e4d0 d86848',{wing:['#6a4438','#c83c2c','#f0e0c8'],types:['Ember','Stone','Gloom']});
S(G,'Attacus atlas','Atlas moth','Luna moth','a85a28 e8b870 f0d8a8 d87830',{wing:['#b85c24','#5a2c20','#f4d890'],types:['Ember','Lumen','Sky'],o:{bulk:1.4}});
S(G,'Lymantria dispar','Spongy moth','Luna moth','b8a088 6a5440 e8dcc8 a88058',{wing:['#cdb89a','#6a5440','#8a6a50'],tail:'none',types:['Stone','Wild','Venom']});
S(G,'Bombyx mori','Silkworm','Caterpillar','f0ece0 b8ac9c fbf8f0 d8c8b0',{types:['Lumen','Sky','Wild']});
S(G,'Malacosoma americanum','Eastern tent caterpillar','Caterpillar','33262a 4a80c8 8a6a48 f0a030',{pattern:'backstripe',spot:'#f4f0e0',skin:'fur',types:['Venom','Wild','Storm']});
S(G,'Pyrrharctia isabella','Woolly bear moth caterpillar','Caterpillar','b85824 2a2020 c87840 e8a040',{skin:'fur',back:'quills',types:['Frost','Ember','Wild']});
S(G,'Harmonia axyridis','Asian lady beetle','Ladybug','f08a1c 26222a 2a262e f4f0e6',{types:['Ember','Venom','Wild']});
S(G,'Coccinella septempunctata','Seven-spotted lady beetle','Ladybug');
S(G,'Popillia japonica','Japanese beetle','Ladybug','b8702c 1e7a4c 1e5a40 f0f0d8',{pattern:'saddle',types:['Metal','Venom','Bloom']});
S(G,'Agrilus planipennis','Emerald ash borer','Stag beetle','18a060 0c6a48 3a8a58 c8b830',{mouth:'none',wings:'none',skin:'chitin',types:['Crystal','Venom','Metal'],o:{len:1.35,bulk:.75}});
S(G,'Lucanus capreolus','Stag beetle','Stag beetle');
S(G,'Dynastes tityus','Rhinoceros beetle','Stag beetle','8a8a40 33301c 6a6a34 b8a850',{mouth:'none',headgear:'nosehorn',pattern:'speckles',spot:'#2a2414',types:['Metal','Stone','Bloom'],o:{bulk:1.2}});
S(G,'Goliathus goliatus','Goliath beetle','Stag beetle','f0ece0 2a201c 6a4438 a85a30',{mouth:'none',headgear:'horns',pattern:'stripes',types:['Stone','Wild','Metal'],o:{bulk:1.35}});
S(G,'Periplaneta americana','American cockroach','Stag beetle','9a5424 6a3418 b87838 e0b060',{mouth:'none',headgear:'antennae',wings:'none',types:['Gloom','Venom','Wild'],o:{len:1.3,bulk:.8,leg:1.2}});
S(G,'Forficula auricularia','European earwig','Ant','7a3c24 4a2418 a86838 c88040',{mouth:'none',tail:'fin',headgear:'antennae',types:['Gloom','Stone','Wild'],o:{len:1.3,bulk:.8}});
S(G,'Lepisma saccharinum','Silverfish','House centipede','b4bcc8 848c9c dce0e8 9ab0d0',{tail:'feathers',skin:'scales',types:['Metal','Gloom','Frost'],o:{legs:'stub',len:1,flat:1}});
S(G,'Reticulitermes flavipes','Termite','Ant','e8d0a0 c08848 f4e4c0 d89a50',{types:['Stone','Spore','Wild'],o:{bulk:1}});
S(G,'Camponotus pennsylvanicus','Black carpenter ant','Ant','2c282c 18161a 4a4448 8a6a48',{types:['Stone','Metal','Gloom']});
S(G,'Atta cephalotes','Leafcutter ant','Ant','a8542c 7a3818 c87c48 6ab048',{back:'leaves',types:['Bloom','Metal','Wild']});
S(G,'Apis mellifera','Western honey bee','Honey bee');
S(G,'Bombus impatiens','Common eastern bumble bee','Honey bee','2a242a f0c424 33282c ffd850',{types:['Bloom','Storm','Sky'],o:{bulk:1.45,head:.95}});
S(G,'Xylocopa virginica','Eastern carpenter bee','Honey bee','1e1c26 e8b020 2a2830 9a7ad8',{types:['Stone','Sky','Gloom'],o:{bulk:1.35}});
S(G,'Vespula germanica','German yellowjacket','Hornet','f4c81c 221e22 f8dc60 f0a018',{types:['Venom','Storm','Ember']});
S(G,'Dolichovespula maculata','Bald-faced hornet','Hornet');
S(G,'Polistes dominula','European paper wasp','Hornet','2c2628 eec424 eec424 e88018',{types:['Venom','Sky','Metal'],o:{bulk:.75,len:1.15}});
S(G,'Aedes vexans','Mosquito','Honey bee','6a5a58 d8d0c8 a89890 d86868',{pattern:'bands',skin:'chitin',headgear:'feathery',mouth:'none',types:['Venom','Gloom','Tide'],o:{bulk:.65,fuzz:0,leg:1.5,len:1.2,eye:1.3}});
S(G,'Tipula paludosa','Crane fly','Dragonfly','b09468 7a6440 d8c498 c8a060 4a6a30',{headgear:'antennae',wings:'clear',types:['Sky','Wild','Tide'],o:{len:1.3,bulk:.75}});
S(G,'Musca domestica','House fly','Honey bee','54525c 2e2c34 9a98a0 a8b8d0 b82818',{pattern:'backstripe',headgear:'none',eyes:'compound',types:['Gloom','Venom','Sky'],o:{bulk:.95,eye:1.7,fuzz:0}});
S(G,'Anax junius','Common green darner dragonfly','Dragonfly');
S(G,'Enallagma civile','Damselfly','Dragonfly','1c90d8 1a2438 80c8f0 50d8f0 1c3a70',{types:['Tide','Crystal','Sky'],o:{bulk:.7,len:1.8}});
S(G,'Chrysoperla carnea','Green lacewing','Dragonfly','8ad058 5aa838 c8ec98 d8f080 e8b818',{headgear:'antennae',eyes:'round',wings:'clear',types:['Lumen','Bloom','Sky'],o:{len:1.1,bulk:.85}});
S(G,'Mantis religiosa','European mantis','Mantis');
S(G,'Diapheromera femorata','Walking stick','Mantis','8a6c44 6a5030 b09460 7ab048 d8b840',{skin:'bark',types:['Bloom','Stone','Wild'],o:{bulk:.6,len:1.2,head:.8,leg:1.3}});
S(G,'Gryllus pennsylvanicus','Fall field cricket','Cricket','2e2620 1c1816 5a4a3a a86830',{types:['Gloom','Storm','Wild']});
S(G,'Melanoplus femurrubrum','Red-legged grasshopper','Cricket','8a9438 c04028 d8cc78 e05030',{types:['Bloom','Ember','Wild']});
S(G,'Microcentrum rhombifolium','Katydid','Cricket','58b838 3a8a2c b0e070 d8e048',{wings:'leaf',types:['Bloom','Sky','Storm']});
S(G,'Neotibicen canicularis','Dog-day cicada','Honey bee','3a4a34 1c201c b8c8a8 70a850 c04828',{wings:'clear',skin:'chitin',headgear:'none',eyes:'compound',types:['Storm','Bloom','Stone'],o:{bulk:1.3,fuzz:0,eye:1.3,fly:0}});
S(G,'Halyomorpha halys','Brown marmorated stink bug','Ladybug','84684c 4a3a2c c8b494 e8dcc0',{pattern:'speckles',types:['Venom','Stone','Gloom'],o:{len:1.1}});
S(G,'Boisea trivittata','Boxelder bug','Ladybug','2c262a e04824 3a3034 f06030',{pattern:'backstripe',types:['Ember','Venom','Bloom'],o:{len:1.25,bulk:.8,leg:1}});
S(G,'Photinus pyralis','Common eastern firefly','Firefly');
S(G,'Aquarius remigis','Water strider','House centipede','5a4a3c 33281e 9a8874 70b0c8',{headgear:'antennae',types:['Tide','Wild','Frost'],o:{len:.55,bulk:.8,head:1.1}});

G = 'arachnid';
S(G,'Argiope aurantia','Yellow garden spider','Garden spider','f0c818 2a2228 e8d890 f8d830');
S(G,'Araneus diadematus','Cross orbweaver spider','Garden spider','b8743c 4a2c20 e0bc88 f0ecd8');
S(G,'Dolomedes tenebrosus','Dark fishing spider','Garden spider','6a5444 2c2220 a89078 c8a878',{pattern:'saddle',types:['Tide','Gloom','Stone'],o:{bulk:1.1}});
S(G,'Latrodectus variolus','Northern black widow','Black widow');
S(G,'Eratigena atrica','Giant house spider','Garden spider','8a6240 4a3224 b89870 c08850',{pattern:'zigzag',types:['Gloom','Wild','Stone'],o:{leg:1.25}});
S(G,'Misumena vatia','Goldenrod crab spider','Garden spider','f6e030 e8a018 faf4b0 e83848',{pattern:'plain',types:['Bloom','Lumen','Venom'],o:{sock:0,leg:.85}});
S(G,'Salticus scenicus','Zebra jumping spider','Garden spider','2e2a30 f2f0ea d0ccc8 60c0d0',{pattern:'bands',eyes:'round',types:['Storm','Wild','Lumen'],o:{eye:1.6,head:1.3,leg:.7,bulk:.8}});
S(G,'Phidippus audax','Bold jumping spider','Garden spider','28242c f0ece4 3a343c 28c890',{pattern:'spots',eyes:'round',types:['Gloom','Crystal','Storm'],o:{eye:1.6,head:1.35,leg:.7,sock:0}});
S(G,'Pholcus phalangioides','Cellar spider','Garden spider','c8b8a4 8a7868 e4d8c8 a89888',{pattern:'plain',skin:'smooth',types:['Gloom','Sky','Frost'],o:{leg:1.7,bulk:.65,sock:0}});
S(G,'Phalangium opilio','Harvestman','Garden spider','a87c50 5a3e2c d4b488 d89050',{pattern:'saddle',mouth:'none',types:['Stone','Wild','Bloom'],o:{leg:1.85,bulk:.7,len:.6,sock:0}});
S(G,'Brachypelma hamorii','Tarantula','Garden spider','2c2428 e86820 4a3a38 f08830',{pattern:'plain',types:['Ember','Stone','Venom'],o:{bulk:1.3,head:1.2}});
S(G,'Pandinus imperator','Emperor scorpion','Crayfish','2a2838 16141e 4a4660 3a3450',{tail:'stinger',headgear:'none',types:['Venom','Stone','Gloom'],o:{len:1,bulk:1}});
S(G,'Ixodes scapularis','Blacklegged tick','Garden spider','a83c24 26202a c87050 d86040',{pattern:'saddle',mouth:'none',skin:'chitin',types:['Venom','Gloom','Wild'],o:{bulk:1.1,leg:.55,head:.7,sock:0}});
S(G,'Dermacentor variabilis','American dog tick','Garden spider','7a4a2c d8c8b0 a87850 e0d0b8',{pattern:'patches',mouth:'none',skin:'chitin',types:['Venom','Stone','Wild'],o:{bulk:1.15,leg:.55,head:.7,sock:0}});

G = 'reptile';
S(G,'Chelydra serpentina','Snapping turtle','Snapping turtle');
S(G,'Chrysemys picta','Painted turtle','Painted turtle');
S(G,'Emydoidea blandingii','Blanding\'s turtle','Painted turtle','4a5040 2c322c f0d038 d8b820',{pattern:'speckles',shell:'#33382c',types:['Tide','Lumen','Stone']});
S(G,'Trachemys scripta','Red-eared slider','Painted turtle','5a7a38 33502c e0c858 d83820',{mask:1,shell:'#40583a'});
S(G,'Chelonia mydas','Green sea turtle','Painted turtle','6a8a68 40583c d8d0a0 c8a058',{pattern:'net',spot:'#d8d4a8',tail:'none',wings:'fins',shell:'#7a6238',types:['Tide','Crystal','Bloom']});
S(G,'Thamnophis sirtalis','Common garter snake','Garter snake');
S(G,'Nerodia sipedon','Northern water snake','Garter snake','8a6a50 4a3428 d8c4a0 c86838',{pattern:'bands',types:['Tide','Venom','Stone']});
S(G,'Storeria dekayi','Brown snake','Garter snake','9a744c 5c4230 e8d4b0 c89060',{pattern:'speckles',types:['Stone','Wild','Spore'],o:{bulk:.8}});
S(G,'Lampropeltis triangulum','Milksnake','Milksnake');
S(G,'Python regius','Ball python','Milksnake','4a3024 c89c50 e8dcc0 d8a850 8a6a18',{pattern:'patches',types:['Stone','Gloom','Wild'],o:{bulk:1.35}});
S(G,'Pantherophis guttatus','Corn snake','Milksnake','e8822c b8381c f4e0c0 f0a030 c81c10',{pattern:'patches',types:['Ember','Bloom','Wild']});
S(G,'Ophiophagus hannah','King cobra','Garter snake','5a5430 d8c068 e8dca0 e8b030',{pattern:'bands',mouth:'fangs',eyes:'fierce',o:{hood:1,neck:.7},types:['Venom','Metal','Storm']});
S(G,'Crotalus horridus','Rattlesnake','Milksnake','b89458 4a3420 e8d4a0 d89838 c89818',{pattern:'zigzag',mouth:'fangs',eyes:'slit',tail:'ringed',types:['Venom','Stone','Ember']});
S(G,'Eublepharis macularius','Leopard gecko','Gecko');
S(G,'Pogona vitticeps','Bearded dragon','Bearded dragon');
S(G,'Iguana iguana','Green iguana','Bearded dragon','6ab048 3a7030 c8e090 e89030',{back:'sail',types:['Bloom','Stone','Ember'],o:{len:1.3}});
S(G,'Chamaeleo calyptratus','Veiled chameleon','Bearded dragon','48b858 f0d030 d0f080 2aa8d8 d87818',{headgear:'crest',back:'none',mouth:'none',tail:'curl',pattern:'bands',types:['Crystal','Bloom','Lumen'],o:{eye:1.5,leg:1.4}});
S(G,'Alligator mississippiensis','American alligator','Bearded dragon','3c5a34 223820 c8c084 8a9a48 d8b020',{mouth:'fangs',back:'plates',pattern:'saddle',eyes:'slit',types:['Tide','Stone','Metal'],o:{len:1.5,snout:2.2,bulk:1.2,leg:.6}});
S(G,'Varanus komodoensis','Komodo dragon','Bearded dragon','8a7c68 544a40 b8ac90 c86848 8a4a20',{mouth:'none',back:'none',pattern:'speckles',eyes:'fierce',types:['Venom','Stone','Gloom'],o:{len:1.35,bulk:1.35,snout:1.5}});

G = 'amphibian';
S(G,'Lithobates clamitans','Green frog','Frog');
S(G,'Lithobates catesbeianus','American bullfrog','Frog','6a8a34 3a5424 e8e0a8 c8a030',{types:['Tide','Stone','Bloom'],o:{bulk:1.3}});
S(G,'Lithobates sylvaticus','Wood frog','Frog','b07448 4a2c20 ecd4ac d89050',{mask:1,maskAs:'#2a1a14',types:['Frost','Bloom','Wild']});
S(G,'Lithobates pipiens','Northern leopard frog','Frog','78b040 2c3a20 f0f0c8 d8c048',{pattern:'spots',types:['Tide','Storm','Bloom']});
S(G,'Pseudacris crucifer','Spring peeper','Frog','c89860 6a4830 f4e4c0 e8a860',{pattern:'backstripe',types:['Sky','Bloom','Storm'],o:{bulk:.75,eye:1.2}});
S(G,'Dryophytes versicolor','Gray tree frog','Frog','8a9a88 4a5a4c e4e4d0 f0c020',{pattern:'patches',skin:'smooth',types:['Bloom','Stone','Gloom'],o:{bulk:.85}});
S(G,'Anaxyrus americanus','American toad','Toad');
S(G,'Dendrobates tinctorius','Poison dart frog','Frog','1c68e0 101028 40a8f0 f8d820 1a1008',{pattern:'spots',eyes:'beady',types:['Venom','Tide','Crystal'],o:{bulk:.8}});
S(G,'Ambystoma maculatum','Spotted salamander','Salamander');
S(G,'Salamandra salamandra','Fire salamander','Salamander','241e24 f8b810 4a3a40 f87020',{pattern:'patches',types:['Ember','Venom','Gloom']});
S(G,'Plethodon cinereus','Eastern red-backed salamander','Salamander','4a3c44 c84a2c 8a808c e06838',{pattern:'backstripe',types:['Bloom','Stone','Wild'],o:{bulk:.75,len:1.25}});
S(G,'Notophthalmus viridescens','Eastern newt','Salamander','e8661c c81c14 f4a848 f08028',{pattern:'speckles',spot:'#c81c14',types:['Ember','Venom','Tide'],o:{bulk:.8}});
S(G,'Necturus maculosus','Mudpuppy','Axolotl','7a6450 3a3030 b8a084 b84a50',{pattern:'spots',types:['Tide','Stone','Spore']});
S(G,'Ambystoma mexicanum','Axolotl','Axolotl');

G = 'fish';
S(G,'Carassius auratus','Goldfish','Goldfish');
S(G,'Poecilia reticulata','Guppy','Goldfish','7ab0c8 f07828 d8e8e8 e83878',{o:{bulk:.75},types:['Tide','Lumen','Crystal']});
S(G,'Betta splendens','Betta fish','Goldfish','2444c0 a81c58 6a88e0 d8206a',{back:'sail',types:['Crystal','Tide','Ember']});
S(G,'Cyprinus carpio','Common carp','Goldfish','a88c48 6a5830 e8d490 c87830',{mouth:'whiskers',pattern:'net',skin:'scales',types:['Tide','Stone','Metal'],o:{bulk:1.25,len:1.2,eye:1}});
S(G,'Amphiprion ocellaris','Clownfish','Goldfish','f07018 f8f6f0 f89038 28202a',{pattern:'bands',spot:'#f8f6f0',types:['Tide','Bloom','Lumen'],o:{bulk:.95}});
S(G,'Paracanthurus hepatus','Blue tang','Goldfish','1c58d8 121a44 3a80e8 f8d018',{pattern:'saddle',types:['Tide','Crystal','Storm'],o:{bulk:1.15,len:.9}});
S(G,'Tetraodon mbu','Pufferfish','Goldfish','c8b040 33301c f4f0d0 e89830 30a880',{pattern:'spots',back:'quills',types:['Venom','Tide','Metal'],o:{bulk:1.5,len:.65,eye:1.35}});
S(G,'Esox lucius','Northern pike','Pike');
S(G,'Micropterus salmoides','Largemouth bass','Pike','5c7c3c 24381c d8e0b0 a89040',{pattern:'backstripe',mouth:'none',types:['Tide','Bloom','Stone'],o:{bulk:1.1,len:1.15}});
S(G,'Micropterus dolomieu','Smallmouth bass','Pike','8a7438 46381c dcd0a0 c87028',{pattern:'bands',mouth:'none',types:['Tide','Stone','Wild'],o:{bulk:1,len:1.15}});
S(G,'Perca flavescens','Yellow perch','Pike','e8bc28 3a4a20 f8ecb0 f07820',{pattern:'bands',back:'spines',mouth:'none',types:['Tide','Lumen','Metal'],o:{bulk:1,len:1.05}});
S(G,'Sander vitreus','Walleye','Pike','a89438 4a4420 e8e0b8 c8a848 d8e0e8',{pattern:'saddle',eyes:'glow',types:['Gloom','Tide','Storm'],o:{bulk:.85,len:1.3}});
S(G,'Oncorhynchus mykiss','Rainbow trout','Pike','8a9c78 e86078 eef0e8 70b0c0 2a1a10',{pattern:'backstripe',mouth:'none',eyes:'round',types:['Tide','Sky','Crystal'],o:{bulk:.95,len:1.35}});
S(G,'Ameiurus nebulosus','Brown bullhead','Pike','6a4c2c 3a2a1a c8ac78 8a5c34',{mouth:'whiskers',pattern:'patches',skin:'smooth',types:['Tide','Gloom','Stone'],o:{bulk:1.05,len:1.1,eye:.8}});
S(G,'Lepomis gibbosus','Pumpkinseed sunfish','Goldfish','6a9848 e8801c f8c848 30a0c8 d83018',{pattern:'speckles',types:['Tide','Ember','Bloom'],o:{bulk:1.3,len:.85}});
S(G,'Acipenser fulvescens','Lake sturgeon','Pike','6c6c70 46464c c8c4bc 8a8478',{mouth:'whiskers',back:'plates',eyes:'beady',skin:'smooth',types:['Stone','Metal','Tide'],o:{bulk:.9,len:1.6}});
S(G,'Carcharodon carcharias','Great white shark','Pike','6a7a90 4c5868 f4f6f6 8292a8 101014',{back:'sail',pattern:'plain',skin:'smooth',mouth:'fangs',eyes:'beady',types:['Tide','Storm','Metal'],o:{bulk:1.3,len:1.35}});

G = 'other creepy-crawly';
S(G,'Cepaea nemoralis','Grove snail','Snail','d8c060 8a7438 f0e4a8 e0b040',{pattern:'plain',shell:'#d8a828'});
S(G,'Limax maximus','Leopard slug','Leopard slug');
S(G,'Arion vulgaris','Slug','Leopard slug','c8602c 7a341c e8a068 e88040',{pattern:'plain',types:['Venom','Bloom','Tide']});
S(G,'Faxonius virilis','Crayfish','Crayfish');
S(G,'Callinectes sapidus','Blue crab','Crayfish','4a7c78 2a4c58 d8d4c0 2890e0',{tail:'none',types:['Tide','Storm','Metal'],o:{len:1,bulk:1.1}});
S(G,'Homarus americanus','American lobster','Crayfish','8a2c1c 4a1c18 c87048 d84424',{types:['Tide','Metal','Ember'],o:{bulk:1.15,len:1.5}});
S(G,'Coenobita clypeatus','Hermit crab','Crayfish','d8603c a83c28 f0a878 f07850',{back:'spiral',tail:'none',shell:'#c8a878',types:['Tide','Stone','Lumen'],o:{len:1}});
S(G,'Armadillidium vulgare','Pill bug','Ladybug','6c707c 3c404c a0a4ac c8ccd4',{pattern:'bands',spot:'#4a4e5a',types:['Metal','Stone','Wild'],o:{len:1.15,leg:.45}});
S(G,'Lumbricus terrestris','Earthworm','Earthworm');
S(G,'Narceus americanus','Millipede','House centipede','4a2c30 c8582c 7a4a44 e87838',{pattern:'bands',types:['Stone','Venom','Spore'],o:{legs:'stub',len:1.45,bulk:.85,flat:1}});
S(G,'Scutigera coleoptrata','House centipede','House centipede');

G = 'plant';
S(G,'Taraxacum officinale','Dandelion','Dandelion');
S(G,'Helianthus annuus','Sunflower','Dandelion','6aa83c 4a7828 c8e088 f8c018',{eyes:'round',types:['Lumen','Bloom','Ember'],o:{bulk:1.15,len:1.25},cap:null});
S(G,'Rosa rugosa','Rose','Dandelion','4a8838 33602c a8d080 d82848',{back:'spines',types:['Bloom','Venom','Crystal']});
S(G,'Trifolium repens','White clover','Dandelion','6ab04c 3c7c34 c4e49c f4f0e4',{types:['Bloom','Lumen','Wild'],o:{bulk:.85}});
S(G,'Echinacea purpurea','Purple coneflower','Dandelion','6a9c40 8a4a20 bcd888 b858c8',{types:['Bloom','Venom','Storm'],o:{len:1.2}});
S(G,'Trillium grandiflorum','Trillium','Dandelion','4c9844 2c6830 b4d890 fbf8f4',{types:['Bloom','Frost','Lumen']});
S(G,'Tulipa gesneriana','Tulip','Dandelion','78b850 508c38 c8e8a0 f04850',{types:['Bloom','Sky','Ember'],o:{len:1.15,bulk:.9}});
S(G,'Solidago canadensis','Canada goldenrod','Aloe','9ab040 6a8028 d0dc88 f4cc18',{leaf:'#e8c020',types:['Lumen','Bloom','Storm'],o:{top:'spike',len:1.35,bulk:.8}});
S(G,'Lavandula angustifolia','Lavender','Aloe','8aa878 60805c c0d4ac a870d8',{leaf:'#8a60c0',types:['Bloom','Lumen','Gloom'],o:{top:'spike',bulk:.85,len:1.3}});
S(G,'Plantago major','Broadleaf plantain','Aloe','8aa850 607c38 c4d890 a89868',{leaf:'#4c8c38',types:['Bloom','Stone','Wild']});
S(G,'Typha latifolia','Cattail','Aloe','7a4824 583018 a87448 d0a860',{leaf:'#7c9c48',types:['Tide','Bloom','Wild'],o:{top:'spike',len:1.6,bulk:.75}});
S(G,'Dionaea muscipula','Venus flytrap','Aloe','60a840 b81c38 b8e088 e83858',{leaf:'#88b830',mouth:'fangs',eyes:'fierce',types:['Venom','Bloom','Gloom'],o:{bulk:1.15}});
S(G,'Cucurbita pepo','Pumpkin','Aloe','e8761c b85410 f8a840 70a038',{pattern:'bands',spot:'#c85c14',leaf:'#4a8c34',types:['Ember','Gloom','Bloom'],o:{bulk:1.6,len:.75}});
S(G,'Dracaena trifasciata','Snake plant','Aloe','b87048 8a5030 d8a070 e8c838',{leaf:'#3c7844',types:['Bloom','Venom','Metal'],o:{len:1.3}});
S(G,'Chlorophytum comosum','Spider plant','Aloe','b8785c 8c5440 dca888 f0f0c0',{leaf:'#9cc858',types:['Bloom','Sky','Lumen']});
S(G,'Epipremnum aureum','Golden pothos','Aloe','d0d4dc a0a4b0 eceef0 e8d048',{leaf:'#6cb038',types:['Bloom','Lumen','Tide']});
S(G,'Monstera deliciosa','Monstera','Aloe','c07c50 905838 e0ac80 90d070',{leaf:'#2c8848',types:['Bloom','Tide','Gloom'],o:{bulk:1.25}});
S(G,'Aloe vera','Aloe vera','Aloe');
S(G,'Toxicodendron radicans','Poison ivy','Aloe','788838 505c24 b4c470 c83828',{leaf:'#58901c',eyes:'fierce',types:['Venom','Bloom','Gloom']});
S(G,'Phyllostachys aurea','Bamboo','Cactus','98b838 688820 c8dc80 e8e890',{pattern:'bands',spot:'#5c7c1c',types:['Bloom','Sky','Metal'],o:{len:1.7,bulk:.7}});
S(G,'Carnegiea gigantea','Saguaro cactus','Cactus');
S(G,'Acer saccharum','Sugar maple','Maple');
S(G,'Acer platanoides','Norway maple','Maple','7a6250 5a4638 a08c74 e8c030',{leaf:'#d8b820',types:['Bloom','Lumen','Wild']});
S(G,'Quercus rubra','Red oak','Maple','6c4c38 4c3428 98765c a84830',{leaf:'#4c7c30',types:['Bloom','Stone','Ember'],o:{bulk:1.2}});
S(G,'Betula papyrifera','Paper birch','Maple','eeeade 33302c faf8f0 b8d860',{leaf:'#88b830',pattern:'speckles',skin:'smooth',types:['Frost','Bloom','Sky'],o:{bulk:.85,len:1.3}});
S(G,'Pinus strobus','Eastern white pine','Pine');
S(G,'Picea pungens','Blue spruce','Pine','6a5448 4a3a34 98807c 8ab8d0',{leaf:'#4c8494',types:['Frost','Bloom','Crystal']});
S(G,'Thuja occidentalis','Eastern white cedar','Pine','9a6448 704430 c08c68 d0a058',{leaf:'#5c8c2c',types:['Bloom','Stone','Tide']});

G = 'fungus';
S(G,'Amanita muscaria','Fly agaric mushroom','Fly agaric');
S(G,'Coprinus comatus','Shaggy mane mushroom','Fly agaric','ece4d4 c4b498 f8f2e6 4a3c38',{cap:['#f0e8d8','#a89070'],types:['Spore','Gloom','Lumen'],o:{len:1.35,bulk:.9}});
S(G,'Trametes versicolor','Turkey tail fungus','Fly agaric','d8c4a0 b09870 f0e4cc 8a5830',{cap:['#7a4c30','#d8b880'],types:['Spore','Stone','Wild'],o:{top:'shelf',bulk:1.2,len:.7}});
S(G,'Cantharellus cibarius','Chanterelle','Fly agaric','f4b830 d89018 fcd870 f0a818',{cap:['#f0a814','#f8c848'],types:['Spore','Lumen','Bloom']});
S(G,'Morchella esculenta','Morel','Fly agaric','e8d8b0 c4ac7c f4ead0 8a6434',{cap:['#9a7440','#3c2818'],types:['Spore','Stone','Gloom'],o:{len:1.2,bulk:.9}});
S(G,'Calvatia gigantea','Giant puffball','Fly agaric','f4f0e4 d8d0bc fcfaf2 c8b890',{cap:['#f4f0e2','#c8bc9c'],types:['Spore','Sky','Frost'],o:{top:'puff',bulk:1.3,len:.65}});
S(G,'Pleurotus ostreatus','Oyster mushroom','Fly agaric','e8e4dc c0bcb4 f8f6f0 8c8c9c',{cap:['#9c9caa','#e8e6e0'],types:['Spore','Tide','Stone'],o:{top:'shelf'}});
S(G,'Lactarius indigo','Indigo milk cap','Fly agaric','8ca4d8 5c74b0 b8c8ec 2c48b8',{cap:['#2c54b8','#8cace8'],types:['Spore','Crystal','Tide']});

/* ----- Batch 2: more of what you can actually find around Ontario ----- */
G = 'mammal';
S(G,'Sciurus niger','Eastern fox squirrel','Squirrel','c07a38 7a4a24 f0c888 e89838',{o:{bulk:1.05}});
S(G,'Parascalops breweri','Hairy-tailed mole','Mouse','4a4048 342c34 6c6068 e79aa0',{ears:'none',tail:'bushy',o:{eye:.55,snout:1.5},types:['Stone','Gloom','Wild']});
S(G,'Blarina brevicauda','Short-tailed shrew','Mouse','5c5660 423c46 8e8890 d89a98',{ears:'round',tail:'stub',o:{eye:.65,snout:1.9,bulk:.8},types:['Venom','Gloom','Stone']});
S(G,'Zapus hudsonius','Meadow jumping mouse','Mouse','c08a40 6a4a2a fbf2dc eaa890',{pattern:'backstripe',o:{leg:1.5,bulk:.72}});
S(G,'Eptesicus fuscus','Big brown bat','Bat','8a5c30 4a3020 b08c60 7a5040',{types:['Gloom','Stone','Sky'],o:{bulk:1.15}});
S(G,'Lasiurus cinereus','Hoary bat','Bat','8a7c70 4e3c30 d8ccb8 d8a850',{pattern:'speckles',types:['Frost','Gloom','Sky']});
S(G,'Urocyon cinereoargenteus','Gray fox','Fox','80848c 4a4850 ece6dc d8803c c88020',{types:['Stone','Gloom','Wild']});
S(G,'Lepus europaeus','European hare','Rabbit','b08050 6a4a30 f0e4cc d89870',{types:['Bloom','Sky','Wild'],o:{leg:1.45,bulk:1.05}});
S(G,'Lama glama','Llama','Deer','e8d8bc 8a6a4c f8f0e0 d86850',{headgear:'none',ears:'leaf',tail:'puff',pattern:'patches',spot:null,types:['Sky','Wild','Stone'],o:{neck:1.7,leg:1.2,head:.9,snout:1.2,hoof:1}});

G = 'bird';
S(G,'Sialia sialis','Eastern bluebird','Cardinal','3c78d0 2a4a88 e88838 f0a050',{headgear:'none',mask:0,beak:'#3a3440',types:['Sky','Lumen','Bloom'],o:{bulk:.85}});
S(G,'Bombycilla cedrorum','Cedar waxwing','Cardinal','b08a64 7a6a68 ecd898 e83828',{maskAs:'#1c1414',beak:'#2a2428',types:['Bloom','Sky','Wild'],o:{bulk:.92}});
S(G,'Piranga olivacea','Scarlet tanager','Cardinal','e8281c 1c1820 f04028 ff5838',{headgear:'none',mask:0,pattern:'saddle',beak:'#c8b890',types:['Ember','Bloom','Sky']});
S(G,'Passerina cyanea','Indigo bunting','Cardinal','1c54c8 16327c 3c7ce0 40a8f0',{headgear:'none',mask:0,beak:'#8a90a0',types:['Crystal','Sky','Tide'],o:{bulk:.82}});
S(G,'Melospiza melodia','Song sparrow','Cardinal','8a6448 4a3226 ece0cc a06840',{headgear:'none',mask:0,pattern:'stripes',beak:'#6a5648',types:['Wild','Bloom','Sky'],o:{bulk:.88}});
S(G,'Spizella passerina','Chipping sparrow','Cardinal','9a7456 b04a24 dcd8d4 c86030',{maskAs:'#2a2020',beak:'#3a3034',types:['Wild','Ember','Sky'],o:{bulk:.8}});
S(G,'Setophaga petechia','Yellow warbler','Cardinal','f4d428 a8a030 fbe868 e87030',{headgear:'none',mask:0,beak:'#5a5450',types:['Lumen','Bloom','Sky'],o:{bulk:.75}});
S(G,'Troglodytes aedon','House wren','Cardinal','8a6040 58381e c8a884 a87040',{headgear:'none',mask:0,pattern:'bands',beak:'#4a3828',types:['Bloom','Stone','Wild'],o:{bulk:.75,beak:'long'}});
S(G,'Molothrus ater','Brown-headed cowbird','Crow','241e2a 6a4228 34303c 80a070',{headTint:1,types:['Gloom','Wild','Sky'],o:{bulk:.82,beak:'cone'}});
S(G,'Hirundo rustica','Barn swallow','Cardinal','22408c 182858 f0c090 c8582c',{headgear:'none',mask:0,tail:'fin',beak:'#2a2430',types:['Sky','Storm','Tide'],o:{bulk:.75,leg:.4}});
S(G,'Chaetura pelagica','Chimney swift','Cardinal','4a4044 2e2830 8a8084 9a8a80',{headgear:'none',mask:0,tail:'stub',wings:'bird',beak:'#2a242a',types:['Sky','Gloom','Storm'],o:{bulk:.75,leg:.3}});
S(G,'Colaptes auratus','Northern flicker','Cardinal','b09068 4a3a30 ecdcc0 e82c24',{headgear:'none',mask:0,pattern:'speckles',spot:'#2a2020',beak:'#4a4044',types:['Bloom','Ember','Wild'],o:{beak:'long'}});
S(G,'Sphyrapicus varius','Yellow-bellied sapsucker','Cardinal','2c2a30 eeeae0 f0e088 d82828',{headgear:'none',pattern:'patches',maskAs:'#d82828',beak:'#3a3438',types:['Bloom','Wild','Lumen'],o:{beak:'long',bulk:.9}});
S(G,'Dumetella carolinensis','Gray catbird','Cardinal','707480 2a2830 a8acb4 a84c30',{headgear:'none',mask:0,beak:'#2a2830',types:['Gloom','Bloom','Sky'],o:{bulk:.92}});
S(G,'Toxostoma rufum','Brown thrasher','Cardinal','b0602c 783a1c ecdcbc e8a838',{headgear:'none',mask:0,pattern:'speckles',spot:'#6a3418',tail:'long',beak:'#5a4038',types:['Ember','Bloom','Wild'],o:{beak:'long'}});
S(G,'Phasianus colchicus','Ring-necked pheasant','Turkey','b86024 1c6a58 d89048 d8282c 2a1808',{maskAs:'#d8282c',mask:1,beak:'#e8d8a0',types:['Ember','Lumen','Wild'],o:{bulk:.85,head:.85}});
S(G,'Bonasa umbellus','Ruffed grouse','Turkey','9a7450 4a3426 e8d8b8 b88858',{mouth:'none',headgear:'crest',pattern:'speckles',beak:'#8a7050',types:['Bloom','Stone','Wild'],o:{bulk:.9,neck:.2,leg:.7}});
S(G,'Fulica americana','American coot','Goose','34343c 222228 54545c d8d8d8 c8281c',{beak:'#f4f0e4',types:['Tide','Gloom','Wild'],o:{neck:.1,beak:'cone',bulk:.9}});
S(G,'Lophodytes cucullatus','Hooded merganser','Goose','7a3c22 221c24 f4f0e8 e8e4dc e8b020',{headgear:'crest',pattern:'saddle',beak:'#2a2428',types:['Tide','Storm','Ember'],o:{neck:.2,head:1.25}});
S(G,'Bucephala clangula','Common goldeneye','Goose','f0eee8 1c2c28 f8f8f4 2a3a40 f0c818',{headTint:1,pattern:'saddle',beak:'#2a262a',types:['Frost','Tide','Lumen'],o:{neck:.1,head:1.25}});
S(G,'Aythya collaris','Ring-necked duck','Goose','2a2430 b8bcc4 d8dce0 5a3a68 f0b818',{pattern:'saddle',beak:'#7a8498',types:['Tide','Gloom','Sky'],o:{neck:.2,head:1.15}});
S(G,'Pandion haliaetus','Osprey','Owl','4a3428 f4f0e6 f8f4ec 2a1c14 f0c018',{ears:'none',eyes:'fierce',mask:1,maskAs:'#2a1c16',headTint:1,beak:'#33303a',wings:'bird',types:['Tide','Sky','Storm'],o:{disc:0,head:1,eye:1,up:1.5,leg:1.1}});
S(G,'Butorides virescens','Green heron','Heron','3c6450 8a3c28 d8c0a0 d8c040 e8c018',{types:['Tide','Bloom','Gloom'],o:{leg:1,neck:.6}});
S(G,'Nycticorax nycticorax','Black-crowned night heron','Heron','9aa0ac 24283a e8e8ec f0d040 d8241c',{types:['Gloom','Tide','Frost'],o:{leg:1,neck:.3,head:1.15}});
S(G,'Grus canadensis','Sandhill crane','Heron','9a9aa0 8a7468 c8c6c4 d83028 e8a018',{mask:1,maskAs:'#d83028',types:['Sky','Stone','Wild'],o:{leg:2,neck:1.3,head:1}});
S(G,'Actitis macularius','Spotted sandpiper','Heron','9a8464 6a5844 f6f2e8 e89048 2a1a10',{headgear:'none',pattern:'speckles',beak:'#e8a050',types:['Tide','Wild','Sky'],o:{leg:1,neck:.05,bulk:.75,head:1.1}});
S(G,'Scolopax minor','American woodcock','Heron','a87448 4c3020 e0b488 c89058 1a100a',{headgear:'none',pattern:'patches',beak:'#c8a080',types:['Bloom','Stone','Gloom'],o:{leg:.6,neck:0,bulk:1.05,head:1.3,eye:1.4}});

G = 'insect';
S(G,'Limenitis archippus','Viceroy butterfly','Monarch','221a1c e8721c 3a2a2c f0a028',{wing:['#e06818','#181012','#f4e8d0'],types:['Ember','Venom','Sky']});
S(G,'Papilio polyxenes','Black swallowtail','Monarch','1c1a20 f0d438 34303a 4078d0',{wing:['#1e1c26','#f0d438','#4888e0'],tail:'fin',types:['Gloom','Lumen','Sky']});
S(G,'Colias philodice','Clouded sulphur butterfly','Monarch','8a8840 f4e038 d8d488 f8f090',{wing:['#f4dc30','#3a3420','#f8f4b0'],types:['Lumen','Bloom','Sky']});
S(G,'Polygonia interrogationis','Question mark butterfly','Monarch','4a2c1c d8701c 6a4830 b898d0',{wing:['#cc6418','#48281c','#c0a0d8'],types:['Stone','Crystal','Sky']});
S(G,'Celastrina ladon','Spring azure butterfly','Monarch','5a6478 8ab0e8 b8c4d8 c8e0f8',{wing:['#88acec','#4a5878','#e8f0fc'],types:['Frost','Sky','Lumen'],o:{bulk:.75}});
S(G,'Antheraea polyphemus','Polyphemus moth','Luna moth','a87850 e8d0a8 f0dcb8 d89878',{wing:['#bc8a58','#e8c8a0','#f4d048'],tail:'none',types:['Wild','Stone','Lumen'],o:{bulk:1.25}});
S(G,'Hemaris thysbe','Hummingbird clearwing moth','Honey bee','7a9038 8a2c34 d8d0a0 d86858',{wings:'clear',mouth:'none',headgear:'feathery',types:['Bloom','Sky','Crystal'],o:{bulk:1.15}});
S(G,'Manduca quinquemaculata','Tomato hornworm','Caterpillar','68b838 4a8a2c b0e070 2a2420',{pattern:'bands',spot:'#e8f0c0',tail:'stinger',skin:'smooth',types:['Bloom','Venom','Wild']});
S(G,'Danaus plexippus','Monarch caterpillar','Caterpillar','f0d828 1c181c f8f4e0 201c20',{pattern:'bands',spot:'#1c181c',skin:'smooth',types:['Venom','Bloom','Storm']});
S(G,'Libellula pulchella','Twelve-spotted skimmer','Dragonfly','6a5034 3a2c20 b09874 e8e8f0 4a2a18',{pattern:'speckles',types:['Tide','Frost','Sky'],o:{bulk:1.2,len:.85}});
S(G,'Sympetrum obtrusum','White-faced meadowhawk','Dragonfly','d02c20 7a1a18 e87848 f8f4ec 6a1810',{types:['Ember','Sky','Wild'],o:{bulk:.9,len:.85}});
S(G,'Calopteryx maculata','Ebony jewelwing','Dragonfly','14a878 0c5a48 48d0a0 1c2024 0a3a2c',{wings:'clear',types:['Crystal','Tide','Gloom'],o:{bulk:.75,len:1.6}});
S(G,'Bombus ternarius','Tricoloured bumble bee','Honey bee','2a2428 e86820 f0c830 ffb030',{types:['Bloom','Ember','Sky'],o:{bulk:1.4}});
S(G,'Agapostemon virescens','Metallic green sweat bee','Honey bee','20a860 222824 58c888 90f0c0',{skin:'chitin',types:['Crystal','Metal','Bloom'],o:{bulk:.8,fuzz:0}});
S(G,'Sphex ichneumoneus','Great golden digger wasp','Hornet','d86820 1c181c e89838 f0b040',{types:['Ember','Stone','Venom'],o:{len:1.2,bulk:.85}});
S(G,'Eristalis tenax','Drone fly','Honey bee','4a3820 d89828 8a6c40 c8e0f0 7a3018',{headgear:'none',eyes:'compound',skin:'chitin',types:['Wild','Sky','Venom'],o:{eye:1.6,fuzz:0}});
S(G,'Cicindela sexguttata','Six-spotted tiger beetle','Stag beetle','10b868 087048 20a878 f4f4ec',{mouth:'mandibles',headgear:'antennae',pattern:'speckles',spot:'#f4f8f0',types:['Crystal','Metal','Storm'],o:{bulk:.75,leg:1.35}});
S(G,'Tetraopes tetrophthalmus','Red milkweed beetle','Stag beetle','d83c24 1c181c e86848 201c20',{mouth:'none',headgear:'antennae',pattern:'spots',spot:'#1c181c',types:['Venom','Ember','Bloom'],o:{bulk:.75,len:1.2}});
S(G,'Chauliognathus pensylvanicus','Goldenrod soldier beetle','Firefly','e8a020 2a2420 f0c050 2a2420',{types:['Bloom','Lumen','Venom']});
S(G,'Leptinotarsa decemlineata','Colorado potato beetle','Ladybug','e8c868 2a221c c87828 f4ecc8',{pattern:'stripes',spot:'#2a221c',types:['Wild','Venom','Stone'],o:{len:1.1}});
S(G,'Phyllophaga anxia','June beetle','Ladybug','7a3c1c 4a2414 a86838 c88848',{pattern:'plain',types:['Stone','Wild','Gloom'],o:{len:1.3,bulk:1.1}});
S(G,'Nicrophorus orbicollis','Burying beetle','Stag beetle','1e1c22 e8601c 34303a f08028',{mouth:'none',headgear:'feathery',pattern:'bands',spot:'#e8601c',types:['Gloom','Stone','Ember'],o:{bulk:1.05}});
S(G,'Oncopeltus fasciatus','Large milkweed bug','Ladybug','ec701c 1c181c 2a2428 f89838',{pattern:'bands',spot:'#1c181c',headgear:'antennae',types:['Venom','Ember','Sky'],o:{len:1.3,bulk:.8,leg:1.1}});
S(G,'Belostoma flumineum','Giant water bug','Stag beetle','8a6c40 5a4428 b09868 a88850',{mouth:'fangs',headgear:'none',pattern:'plain',wings:'none',types:['Tide','Stone','Venom'],o:{len:1.3,bulk:1.15}});
S(G,'Tenodera sinensis','Chinese mantis','Mantis','b09868 5c8434 e0d0a0 d8c048 a8c030',{types:['Wild','Bloom','Metal'],o:{bulk:1.2,len:1.15}});
S(G,'Oecanthus fultoni','Snowy tree cricket','Cricket','d8f0c8 a8d098 f4fcec f0a860',{types:['Frost','Lumen','Bloom'],o:{bulk:.75}});
S(G,'Dissosteira carolina','Carolina grasshopper','Cricket','a89478 6a5844 d8c8a8 f0d888',{pattern:'speckles',types:['Stone','Sky','Wild'],o:{bulk:1.15}});
S(G,'Formica pallidefulva','Field ant','Ant','8a2c1c 221c1e a85038 c86838',{types:['Ember','Metal','Stone']});

G = 'arachnid';
S(G,'Platycryptus undatus','Tan jumping spider','Garden spider','9a8874 4c3e32 d8c8b0 58b8a0',{pattern:'zigzag',eyes:'round',types:['Stone','Wild','Crystal'],o:{eye:1.6,head:1.3,leg:.7,sock:0}});
S(G,'Pisaurina mira','Nursery web spider','Garden spider','c8a474 7a5230 ecd4ac d89858',{pattern:'backstripe',types:['Bloom','Stone','Wild'],o:{len:1.2,bulk:.8,leg:1.3}});
S(G,'Tigrosa helluo','Wolf spider','Garden spider','5a4a3c 2a201c a89478 b88850',{pattern:'stripes',types:['Wild','Gloom','Stone'],o:{bulk:1.15,head:1.15,leg:1}});
S(G,'Neoscona crucifera','Spotted orbweaver','Garden spider','c87c38 6a3820 e8b878 f0d8a0',{pattern:'spots',types:['Ember','Wild','Venom'],o:{bulk:1.25}});

G = 'reptile';
S(G,'Opheodrys vernalis','Smooth green snake','Garter snake','5cc838 3a9828 e4f4a8 d8e850',{pattern:'plain',types:['Bloom','Lumen','Venom'],o:{bulk:.75}});
S(G,'Diadophis punctatus','Ring-necked snake','Garter snake','3c4454 f0a020 f8c838 f08818',{pattern:'plain',types:['Gloom','Ember','Stone'],o:{bulk:.7}});
S(G,'Storeria occipitomaculata','Red-bellied snake','Garter snake','6a5448 3a2c26 e85430 f07848',{pattern:'backstripe',types:['Ember','Stone','Spore'],o:{bulk:.7}});
S(G,'Heterodon platirhinos','Eastern hog-nosed snake','Milksnake','b89048 3c2c1c e8d498 d88838',{pattern:'patches',types:['Stone','Venom','Wild'],o:{bulk:1.2}});
S(G,'Graptemys geographica','Northern map turtle','Painted turtle','5c6434 323c24 d8cc60 e8d040',{pattern:'net',spot:'#d8cc60',shell:'#6a6438',types:['Tide','Stone','Lumen']});
S(G,'Sternotherus odoratus','Musk turtle','Snapping turtle','4a4838 2a2a22 a89c78 e8e0a0',{shell:'#4c4030',types:['Tide','Gloom','Venom'],o:{bulk:.8}});
S(G,'Plestiodon fasciatus','Five-lined skink','Gecko','2c2a38 e8d870 4a80d0 3c90f0',{pattern:'stripes',spot:'#e8d870',skin:'scales',types:['Lumen','Tide','Stone']});

G = 'amphibian';
S(G,'Lithobates palustris','Pickerel frog','Frog','b89c68 4c3420 f0e0b8 e8b838',{pattern:'patches',types:['Venom','Stone','Tide']});
S(G,'Lithobates septentrionalis','Mink frog','Frog','6a7a34 2a3018 d8d478 a8b840',{pattern:'spots',types:['Tide','Venom','Frost']});
S(G,'Pseudacris triseriata','Western chorus frog','Frog','8a8450 3c3a24 e4e0c0 c89848',{pattern:'stripes',types:['Sky','Storm','Wild'],o:{bulk:.7}});
S(G,'Ambystoma laterale','Blue-spotted salamander','Salamander','22222e 58a8f0 4a4c60 78c0f8',{pattern:'speckles',spot:'#58a8f0',types:['Crystal','Tide','Gloom']});

G = 'fish';
S(G,'Lepomis macrochirus','Bluegill','Goldfish','4c7c80 223c48 e8a838 3868c0',{pattern:'bands',types:['Tide','Crystal','Bloom'],o:{bulk:1.3,len:.85}});
S(G,'Ambloplites rupestris','Rock bass','Goldfish','8a7440 3c3018 d8c488 b88838 c8281c',{pattern:'speckles',types:['Stone','Tide','Wild'],o:{bulk:1.15}});
S(G,'Pomoxis nigromaculatus','Black crappie','Goldfish','a8b0a0 2c342c e8ece0 80a878',{pattern:'speckles',types:['Tide','Gloom','Metal'],o:{bulk:1.2,len:.9}});
S(G,'Neogobius melanostomus','Round goby','Pike','7a7460 34302a c0b898 9a9060',{pattern:'patches',mouth:'none',skin:'smooth',types:['Stone','Tide','Venom'],o:{bulk:1.1,len:.75,eye:1.35,head:1.2}});
S(G,'Semotilus atromaculatus','Creek chub','Pike','8a8c70 33342a e8e4d4 d89878',{pattern:'backstripe',mouth:'none',eyes:'round',types:['Tide','Wild','Sky'],o:{bulk:.8,len:1.1}});
S(G,'Catostomus commersonii','White sucker','Pike','8a7a5a 54462e ece4cc c89868',{pattern:'plain',mouth:'whiskers',eyes:'beady',types:['Tide','Stone','Wild'],o:{bulk:.95,len:1.3}});
S(G,'Oncorhynchus tshawytscha','Chinook salmon','Pike','4a6a78 26343c d8e0e0 d87868',{pattern:'speckles',spot:'#1c242c',mouth:'fangs',types:['Tide','Storm','Metal'],o:{bulk:1.15,len:1.4}});
S(G,'Salvelinus fontinalis','Brook trout','Pike','344c34 c8b860 f08030 f8f0e0',{pattern:'spots',spot:'#e8c060',mouth:'none',types:['Frost','Tide','Ember'],o:{len:1.25,bulk:.9}});

G = 'other creepy-crawly';
S(G,'Mesodon thyroides','Forest snail','Snail','c8b498 8a7860 e8dcc4 a89070',{pattern:'plain',shell:'#9a6c34',types:['Stone','Bloom','Spore']});
S(G,'Arion fuscus','Dusky slug','Leopard slug','6a5c50 3c322c a89884 e8a040',{pattern:'backstripe',types:['Spore','Gloom','Tide']});
S(G,'Oniscus asellus','Sowbug','Ladybug','7c7468 4c463c b0a898 d8ccb0',{pattern:'speckles',spot:'#d8ccb0',types:['Stone','Wild','Spore'],o:{len:1.3,bulk:.9,leg:.45}});
S(G,'Lithobius forficatus','Stone centipede','House centipede','a8481c 6a2c14 d88848 f0a040',{pattern:'bands',types:['Venom','Ember','Stone'],o:{len:1.2}});
S(G,'Gammarus lacustris','Freshwater shrimp','Crayfish','8aa8a0 587870 d0e4dc e87858',{skin:'smooth',types:['Tide','Frost','Crystal'],o:{bulk:.65,len:1.4}});

G = 'plant';
S(G,'Matteuccia struthiopteris','Ostrich fern','Aloe','8a6440 5c4028 b89870 98d858',{leaf:'#3c9438',types:['Bloom','Wild','Tide'],o:{top:'fronds'}});
S(G,'Polystichum acrostichoides','Christmas fern','Aloe','6c5038 483424 a08868 58b860',{leaf:'#1c6c3c',types:['Bloom','Frost','Stone'],o:{top:'fronds',bulk:1.15,len:.85}});
S(G,'Onoclea sensibilis','Sensitive fern','Aloe','b89060 886440 e0c498 c8d868',{leaf:'#8cbc48',types:['Bloom','Lumen','Spore'],o:{top:'fronds'}});
S(G,'Equisetum arvense','Horsetail','Aloe','7c9c5c 56743c b4cc8c c89868',{leaf:'#58a068',pattern:'bands',spot:'#3c4c28',types:['Stone','Bloom','Metal'],o:{top:'fronds',len:1.45,bulk:.65}});
S(G,'Verbascum thapsus','Common mullein','Aloe','a8bc8c 7c9468 d4e0bc f4d830',{leaf:'#90ac84',types:['Lumen','Bloom','Stone'],o:{top:'spike',len:1.3}});
S(G,'Lythrum salicaria','Purple loosestrife','Aloe','6c8c3c 4c6428 a8c470 d04cb0',{leaf:'#4c7c34',types:['Bloom','Venom','Tide'],o:{top:'spike',len:1.15}});
S(G,'Lobelia cardinalis','Cardinal flower','Aloe','587c3c 3c5828 98b870 e8241c',{leaf:'#386c30',types:['Ember','Bloom','Tide'],o:{top:'spike',len:1.2,bulk:.85}});
S(G,'Liatris spicata','Blazing star','Aloe','709448 506c30 acc878 a858e0',{leaf:'#5c8838',types:['Bloom','Storm','Lumen'],o:{top:'spike',len:1.35,bulk:.8}});
S(G,'Lupinus perennis','Wild lupine','Aloe','84a85c 5c7c40 bcd490 5868e8',{leaf:'#64a058',types:['Bloom','Sky','Crystal'],o:{top:'spike'}});
S(G,'Asclepias syriaca','Common milkweed','Aloe','88a460 5c743c c4d498 e098b0',{leaf:'#6c9448',types:['Venom','Bloom','Sky'],o:{top:'berries',len:1.2}});
S(G,'Rhus typhina','Staghorn sumac','Aloe','8a5a3c 603c28 b8906c b82420',{leaf:'#c8581c',skin:'fur',types:['Ember','Bloom','Venom'],o:{top:'berries',len:1.15}});
S(G,'Rubus idaeus','Wild raspberry','Aloe','98704c 6c4c34 c8a880 e8285c',{leaf:'#4c8c3c',types:['Bloom','Venom','Wild'],o:{top:'berries'}});
S(G,'Rubus allegheniensis','Blackberry','Aloe','7c5840 543828 a88468 34204c',{leaf:'#3c7438',back:'spines',types:['Bloom','Gloom','Venom'],o:{top:'berries'}});
S(G,'Vaccinium angustifolium','Wild blueberry','Aloe','8c6048 60402c b89478 4858c8',{leaf:'#5c8c48',types:['Bloom','Frost','Crystal'],o:{top:'berries',bulk:.9,len:.85}});
S(G,'Fragaria virginiana','Wild strawberry','Aloe','e83c38 b02028 f88878 f8d858',{pattern:'speckles',spot:'#f8e070',leaf:'#54a040',types:['Bloom','Lumen','Ember'],o:{top:'leaves',len:.8,bulk:1.05}});
S(G,'Cornus sericea','Red osier dogwood','Aloe','b8282c 7c181c e06860 f0f0e4',{leaf:'#64944c',skin:'bark',types:['Frost','Bloom','Ember'],o:{top:'berries',len:1.3}});
S(G,'Cirsium vulgare','Bull thistle','Dandelion','789468 54704c b0c49c b848c8',{back:'spines',types:['Venom','Bloom','Metal'],o:{len:1.2}});
S(G,'Daucus carota','Queen Anne\'s lace','Dandelion','84ac54 5c8038 bcd888 fbfaf4',{types:['Frost','Bloom','Lumen'],o:{len:1.35,bulk:.8}});
S(G,'Cichorium intybus','Chicory','Dandelion','809c54 5c7438 b8cc88 5888f0',{types:['Sky','Bloom','Wild'],o:{len:1.3,bulk:.8}});
S(G,'Rudbeckia hirta','Black-eyed Susan','Dandelion','78a048 547430 b4cc80 f8b818',{eyes:'round',types:['Lumen','Ember','Bloom'],o:{len:1.15}});
S(G,'Leucanthemum vulgare','Oxeye daisy','Dandelion','e8c828 b89818 f8e878 fcfcf8',{types:['Lumen','Bloom','Sky']});
S(G,'Symphyotrichum novae-angliae','New England aster','Dandelion','6c9448 4c6c30 a8c478 8848d8',{types:['Bloom','Storm','Crystal'],o:{len:1.15}});
S(G,'Monarda fistulosa','Wild bergamot','Dandelion','7c9c60 587444 b4cc98 d888d8',{types:['Bloom','Sky','Tide']});
S(G,'Impatiens capensis','Jewelweed','Dandelion','88bc60 60903c c4e098 f89018',{types:['Tide','Bloom','Lumen'],o:{bulk:.9}});
S(G,'Aquilegia canadensis','Wild columbine','Dandelion','689450 486c34 a4c880 e83828',{types:['Ember','Bloom','Sky'],o:{bulk:.85}});
S(G,'Viola sororia','Common blue violet','Dandelion','58a048 387830 98d07c 5848c8',{types:['Bloom','Tide','Gloom'],o:{len:.75,bulk:.9}});
S(G,'Ranunculus acris','Tall buttercup','Dandelion','6ca444 4c7c2c acd47c f8e818',{types:['Lumen','Venom','Bloom'],o:{len:1.3,bulk:.75}});
S(G,'Hemerocallis fulva','Orange daylily','Dandelion','74b04c 508434 b4dc8c f06c10',{types:['Ember','Bloom','Wild'],o:{len:1.2}});
S(G,'Nymphaea odorata','White water lily','Aloe','4c8c74 346454 8cc0a4 fcf4f4',{leaf:'#389458',cap:['#f8d030','#f8e880'],types:['Tide','Lumen','Bloom'],o:{top:'pads',len:.75}});
S(G,'Alliaria petiolata','Garlic mustard','Aloe','c4bc94 948c64 e8e4c4 f4f4e8',{leaf:'#64a840',types:['Venom','Wild','Bloom']});
S(G,'Arisaema triphyllum','Jack-in-the-pulpit','Aloe','6c2c44 4c1c30 a46478 78b848',{leaf:'#4c8c38',types:['Gloom','Venom','Bloom'],o:{len:1.35,bulk:.85}});
S(G,'Fraxinus americana','White ash','Maple','9c9284 706860 c4bcac a05878',{leaf:'#7c5c84',types:['Bloom','Sky','Stone']});
S(G,'Tilia americana','Basswood','Maple','8c7460 644c3c b49c84 e8d868',{leaf:'#7cac44',types:['Bloom','Lumen','Wild'],o:{bulk:1.15}});
S(G,'Fagus grandifolia','American beech','Maple','a8acb0 7c8084 ccd0d0 d89838',{leaf:'#c89438',skin:'smooth',types:['Metal','Bloom','Lumen']});
S(G,'Populus tremuloides','Trembling aspen','Maple','d8dcc4 80846c eef0dc f0d838',{leaf:'#e8c828',skin:'smooth',pattern:'speckles',spot:'#444838',types:['Lumen','Sky','Bloom'],o:{len:1.4,bulk:.8}});
S(G,'Salix babylonica','Weeping willow','Maple','8c7c50 645834 b4a474 c8e060',{leaf:'#a8c848',types:['Tide','Bloom','Gloom'],o:{bulk:1.1}});
S(G,'Prunus serotina','Black cherry','Maple','4c3034 301c20 745458 d81838',{leaf:'#386434',types:['Gloom','Bloom','Venom']});
S(G,'Malus domestica','Apple tree','Maple','8c6448 604430 b49070 e82828',{leaf:'#5c9c34',types:['Bloom','Lumen','Wild']});
S(G,'Juglans nigra','Black walnut','Maple','4c3828 30221a 745c48 a8b838',{leaf:'#789434',types:['Stone','Bloom','Gloom'],o:{bulk:1.2}});
S(G,'Tsuga canadensis','Eastern hemlock','Pine','5c3c30 3c261e 8c685c 78a888',{leaf:'#1c5448',types:['Gloom','Bloom','Frost']});
S(G,'Larix laricina','Tamarack','Pine','8c6040 60402c b89470 f0b828',{leaf:'#d8a020',types:['Lumen','Frost','Bloom']});

G = 'fungus';
S(G,'Ganoderma applanatum','Artist\'s conk','Fly agaric','d8c4a8 a8906c f0e4d0 8c5830',{cap:['#6c4830','#f0ece0'],types:['Stone','Spore','Gloom'],o:{top:'shelf',bulk:1.15,len:.85}});
S(G,'Laetiporus sulphureus','Chicken of the woods','Fly agaric','f8d888 d8a850 fcecc0 f87818',{cap:['#f87414','#f8d828'],types:['Ember','Spore','Lumen'],o:{top:'shelf'}});
S(G,'Cerioporus squamosus','Dryad\'s saddle','Fly agaric','e8dcc0 c0ac88 f8f0dc 7a5430',{cap:['#c89c54','#6c4824'],types:['Spore','Wild','Stone'],o:{top:'shelf'}});
S(G,'Fomitopsis betulina','Birch polypore','Fly agaric','e8e0d0 b8ac98 f8f4e8 a88c6c',{cap:['#c0a488','#f4f0e4'],types:['Spore','Frost','Stone'],o:{top:'shelf',len:1.1}});
S(G,'Ramaria stricta','Coral fungus','Fly agaric','f0d8b0 c8a878 faecd0 f89858',{cap:['#e8a860','#f8e8a0'],types:['Spore','Crystal','Ember'],o:{top:'coral'}});
S(G,'Hericium erinaceus','Lion\'s mane mushroom','Fly agaric','f4f0e0 d0c8ac fcfaf0 e0d0a0',{cap:['#f4f0e0','#d8ccaa'],skin:'fur',types:['Lumen','Spore','Wild'],o:{top:'puff',bulk:1.15}});
S(G,'Lycoperdon perlatum','Gem-studded puffball','Fly agaric','e8dcc0 bcaa88 f8f0dc 8c7450',{cap:['#e4d4b0','#8c7048'],types:['Spore','Stone','Sky'],o:{top:'puff',bulk:.9}});
S(G,'Marasmius oreades','Fairy ring mushroom','Fly agaric','f0dcb4 c8ac80 faecd0 b07838',{cap:['#c8904c','#e8bc78'],types:['Spore','Lumen','Wild'],o:{bulk:.75,len:1.3}});
S(G,'Flammulina velutipes','Velvet foot','Fly agaric','8c5828 4c2c14 c89858 f89818',{cap:['#f09018','#f8b848'],types:['Frost','Spore','Ember'],o:{bulk:.85,len:1.2}});
S(G,'Armillaria mellea','Honey mushroom','Fly agaric','d8b47c a88450 f0d8a8 b87820',{cap:['#c88c24','#6c4418'],types:['Spore','Wild','Gloom']});
S(G,'Amanita bisporigera','Destroying angel','Fly agaric','f8f8f4 d0d4d8 fefefc c8e0e8 101418',{cap:['#fbfbf8','#e8ecee'],eyes:'fierce',types:['Venom','Frost','Gloom'],o:{len:1.35,bulk:.85}});
S(G,'Coprinopsis atramentaria','Common ink cap','Fly agaric','d8d4d0 a8a4a0 f0eeea 2c2830',{cap:['#7c787c','#34303a'],types:['Gloom','Spore','Tide'],o:{len:1.2,bulk:.9}});
S(G,'Stropharia rugosoannulata','Wine cap','Fly agaric','f0e4cc c8b898 faf2e0 8c2c40',{cap:['#842838','#d0a890'],types:['Spore','Bloom','Venom'],o:{bulk:1.15}});
S(G,'Clitocybe nuda','Wood blewit','Fly agaric','c8b0e0 9c80bc e4d4f4 7c48b0',{cap:['#8c5cc0','#c4a4e4'],types:['Crystal','Spore','Gloom']});
S(G,'Sarcoscypha austriaca','Scarlet cup','Fly agaric','f4ecdc ccc0a8 fcf6ea e81828',{cap:['#d81420','#f8e8d8'],types:['Ember','Spore','Bloom'],o:{bulk:.85,len:.7}});

/* ----- Batch 3: one of each kind that was missing ----- */
G = 'mammal';
S(G,'Taxidea taxus','American badger','Skunk','8a8070 2c2624 e8ddc8 c8a870',{tail:'puff',types:['Stone','Wild','Gloom'],o:{leg:.6,bulk:1.2}});

G = 'bird';
S(G,'Pelecanus erythrorhynchos','American white pelican','Goose','f6f4ee 33303a fcfbf6 f0a028',{beak:'#f09820',types:['Sky','Tide','Lumen'],o:{beak:'long',neck:.7,bulk:1.3,head:1}});
S(G,'Sterna hirundo','Common tern','Goose','e4e8ec 24262e fafbfc c8ccd8',{maskAs:'#1c1e26',headTint:1,tail:'fin',beak:'#e8381c',types:['Sky','Tide','Storm'],o:{neck:.1,bulk:.75,leg:.5,beak:'long'}});
S(G,'Podilymbus podiceps','Pied-billed grebe','Goose','7c6450 4a3a30 cabaa4 e8e4dc',{beak:'#dcd4c0',types:['Tide','Gloom','Wild'],o:{neck:.15,bulk:.85,leg:.3,head:1.2,beak:'crow'}});
S(G,'Circus hudsonius','Northern harrier','Owl','808898 4c5464 ece8e0 b8c0d0 f0c018',{ears:'none',eyes:'fierce',beak:'#3a3840',wings:'bird',tail:'long',types:['Sky','Storm','Frost'],o:{disc:1,head:.95,eye:1,up:1.5}});
S(G,'Chordeiles minor','Common nighthawk','Owl','6a5c50 342c28 c8bca8 e8e0d0 201410',{ears:'none',eyes:'round',pattern:'speckles',spot:'#d8ccb4',wings:'bird',beak:'#3a302c',types:['Gloom','Sky','Stone'],o:{disc:0,head:1.3,up:.8,leg:.3}});
S(G,'Sayornis phoebe','Eastern phoebe','Cardinal','6c685c 403c34 e8e4c8 a89878',{headgear:'none',mask:0,beak:'#242024',types:['Wild','Sky','Tide'],o:{bulk:.82}});
S(G,'Tyrannus tyrannus','Eastern kingbird','Cardinal','3a3c48 22242c f4f4f0 f07820',{mask:0,beak:'#201c22',types:['Storm','Sky','Gloom']});
S(G,'Vireo olivaceus','Red-eyed vireo','Cardinal','848c3c 5c6428 f0f0dc 90a0b0 c81c10',{headgear:'none',maskAs:'#484c50',beak:'#5a5450',types:['Bloom','Sky','Wild'],o:{bulk:.8}});
S(G,'Regulus satrapa','Golden-crowned kinglet','Cardinal','8a9458 4a4c34 e4e0cc f8b818',{headgear:'crest',beak:'#24201c',types:['Lumen','Bloom','Frost'],o:{bulk:.68,head:1.2}});
S(G,'Certhia americana','Brown creeper','Cardinal','7c5c40 46301e f0e8d8 b88858',{headgear:'none',mask:0,pattern:'speckles',spot:'#e8dcc4',beak:'#8a6a50',types:['Bloom','Stone','Spore'],o:{bulk:.72,beak:'hook',leg:.5}});
S(G,'Coccyzus erythropthalmus','Black-billed cuckoo','Cardinal','7a5c40 4c3424 f2eee4 d83828',{headgear:'none',mask:0,tail:'long',beak:'#1c181c',types:['Gloom','Bloom','Sky'],o:{beak:'crow'}});
S(G,'Rallus limicola','Virginia rail','Heron','8a4c2c 3a261c c87c48 808898 c81c10',{headgear:'none',pattern:'stripes',beak:'#d8582c',types:['Tide','Bloom','Gloom'],o:{leg:.8,neck:.1,bulk:.9,head:1.1}});
S(G,'Lanius borealis','Northern shrike','Cardinal','a0a8b4 2a2830 eceef2 505868',{maskAs:'#18161c',headgear:'none',beak:'#242228',types:['Frost','Gloom','Storm'],o:{beak:'hook',bulk:.95,head:1.15}});
S(G,'Sturnella magna','Eastern meadowlark','Cardinal','a88858 5a4028 f8d828 2a2018',{headgear:'none',mask:0,pattern:'stripes',beak:'#a89080',types:['Bloom','Lumen','Sky'],o:{beak:'long'}});

G = 'insect';
S(G,'Curculio glandium','Acorn weevil','Stag beetle','a8783c 6c4a24 c89c60 d8b070',{mouth:'none',headgear:'antennae',pattern:'speckles',skin:'chitin',types:['Bloom','Stone','Metal'],o:{snout:2,bulk:.9}});
S(G,'Monochamus scutellatus','White-spotted sawyer beetle','Stag beetle','26242c 16141a 3a3844 e8e8e8',{mouth:'mandibles',headgear:'antennae',pattern:'spots',spot:'#e8e8e4',types:['Gloom','Metal','Stone'],o:{len:1.35,bulk:.8,leg:1.2}});
S(G,'Alaus oculatus','Eyed click beetle','Stag beetle','50525c 2a2a32 7a7c88 e8e8e8',{mouth:'none',headgear:'antennae',pattern:'speckles',spot:'#e4e4ec',types:['Metal','Gloom','Storm'],o:{len:1.3,bulk:.9}});
S(G,'Hexagenia limbata','Mayfly','Dragonfly','d8b048 8a6820 f0dc98 f8e8b0 3a3018',{headgear:'none',wings:'clear',tail:'feathers',types:['Tide','Lumen','Sky'],o:{bulk:.75,len:1.1}});
S(G,'Hydropsyche betteni','Caddisfly','Honey bee','8a7454 5c4830 c4ac88 b89c70',{headgear:'antennae',wings:'clear',pattern:'plain',skin:'fur',types:['Tide','Stone','Sky'],o:{bulk:.75,len:1.2,fuzz:0}});
S(G,'Tabanus atratus','Black horse fly','Honey bee','2c2a34 1a181e 4c4a58 8890b8 108860',{headgear:'none',eyes:'compound',mouth:'fangs',skin:'chitin',types:['Gloom','Venom','Storm'],o:{bulk:1.25,eye:1.9,fuzz:0}});
S(G,'Syrphus ribesii','Hover fly','Honey bee','f0c820 2a2428 f8e070 e8d8b0 8a2818',{headgear:'none',eyes:'compound',skin:'chitin',types:['Bloom','Sky','Lumen'],o:{bulk:.75,eye:1.7,fuzz:0,len:1.15}});
S(G,'Aphis nerii','Aphid','Ladybug','f0d028 2a241c f8e468 c8a818',{pattern:'plain',headgear:'antennae',types:['Venom','Bloom','Spore'],o:{bulk:.75,leg:1.2}});
S(G,'Graphocephala coccinea','Candy-striped leafhopper','Cricket','d83428 1890a0 f0e040 30b8c8',{pattern:'stripes',spot:'#18a0a8',types:['Crystal','Bloom','Ember'],o:{bulk:.7}});
S(G,'Stictocephala bisonia','Buffalo treehopper','Cricket','68b040 3c7c28 b0dc78 d0e860',{headgear:'horns',types:['Bloom','Stone','Metal'],o:{bulk:.9}});
S(G,'Alsophila pometaria','Inchworm','Caterpillar','90c038 5c8c24 cce478 e8d048',{pattern:'backstripe',skin:'smooth',types:['Bloom','Spore','Wild'],o:{bulk:.65,len:1.3}});
S(G,'Corisella inscripta','Water boatman','Stag beetle','6c6440 3c3820 c8c090 d8c860',{mouth:'none',headgear:'none',pattern:'stripes',spot:'#c8b868',types:['Tide','Wild','Metal'],o:{len:1.2,bulk:.75,leg:1.4}});
S(G,'Dytiscus verticalis','Predaceous diving beetle','Stag beetle','243c2c 122218 4c6c4c c8b040',{mouth:'mandibles',headgear:'antennae',skin:'chitin',types:['Tide','Venom','Metal'],o:{bulk:1.2,len:1.1}});
S(G,'Dineutus assimilis','Whirligig beetle','Ladybug','242c38 101620 344054 98b0d0',{pattern:'plain',types:['Tide','Metal','Storm'],o:{len:1.15,bulk:.9}});
S(G,'Ceratomia undulosa','Sphinx moth','Luna moth','8c8478 4a423a d8d0c0 b0a490',{wing:['#948c7c','#3c342c','#e890a0'],tail:'none',types:['Stone','Sky','Gloom'],o:{bulk:1.35}});
S(G,'Apantesis virgo','Virgin tiger moth','Luna moth','201c20 f4e8cc e83c50 f07088',{wing:['#242026','#f4e4c0','#ec4458'],tail:'none',types:['Venom','Ember','Sky']});
S(G,'Epargyreus clarus','Silver-spotted skipper','Monarch','4a3424 d89830 6a5440 f0f0f4',{wing:['#54381e','#e89c28','#f4f4f8'],types:['Stone','Lumen','Sky'],o:{bulk:1.15}});
S(G,'Laphria flavicollis','Robber fly','Dragonfly','4c4448 d8a838 8a8078 f0c850 208048',{headgear:'antennae',mouth:'fangs',skin:'fur',types:['Venom','Storm','Wild'],o:{bulk:1.25,len:.9}});
S(G,'Chironomus plumosus','Midge','Honey bee','8ab880 4c6c48 c4dcb8 d8e8d0',{headgear:'feathery',mouth:'none',skin:'chitin',pattern:'plain',types:['Tide','Sky','Spore'],o:{bulk:.55,fuzz:0,len:1.2,leg:1.3}});
S(G,'Myrmeleon immaculatus','Antlion','Dragonfly','8a7a68 4c4034 c4b49c b8a080 201810',{headgear:'antennae',mouth:'mandibles',types:['Stone','Sky','Gloom'],o:{len:1.25,bulk:.85}});
S(G,'Corydalus cornutus','Eastern dobsonfly','Dragonfly','7c5c38 48341e b89868 d8b878 201408',{headgear:'antennae',mouth:'mandibles',types:['Tide','Stone','Venom'],o:{bulk:1.35,head:1.2}});
S(G,'Acroneuria abnormis','Stonefly','Cricket','9a7830 4a3818 d8bc68 e8c848',{wings:'clear',types:['Tide','Stone','Frost'],o:{bulk:.9}});
S(G,'Ctenocephalides felis','Flea','Cricket','8a3c1c 58220e b86838 d89050',{headgear:'none',mouth:'fangs',types:['Venom','Gloom','Wild'],o:{bulk:.7,leg:1.3,len:.8}});
S(G,'Megarhyssa macrurus','Giant ichneumon wasp','Hornet','a84c20 2a1c18 f0c030 f0a828',{tail:'long',types:['Bloom','Venom','Storm'],o:{bulk:.7,len:1.3,leg:1.3}});
S(G,'Amphibolips confluenta','Oak apple gall wasp','Ant','3c2820 241610 6c4c38 98d048',{back:'leaves',wings:'clear',types:['Spore','Bloom','Venom'],o:{bulk:.9}});
S(G,'Gryllotalpa orientalis','Mole cricket','Cricket','8a5c34 5a381c c09060 d89c50',{skin:'fur',types:['Stone','Wild','Spore'],o:{bulk:1.3,head:1.2,leg:.7}});

G = 'arachnid';
S(G,'Agelenopsis pennsylvanica','Funnel weaver spider','Garden spider','a88c68 54402c d4bc98 c89868',{pattern:'stripes',types:['Stone','Wild','Gloom'],o:{leg:1.3,bulk:.9}});
S(G,'Chelifer cancroides','Pseudoscorpion','Crayfish','8a3424 542018 b86448 a84830',{tail:'none',headgear:'none',skin:'chitin',types:['Venom','Stone','Gloom'],o:{len:.65,bulk:.75}});
S(G,'Allothrombium fuliginosum','Red velvet mite','Garden spider','e82418 a81410 f45838 f87048',{pattern:'plain',skin:'fur',mouth:'none',types:['Ember','Venom','Wild'],o:{bulk:1.35,leg:.5,head:.65,sock:0}});

G = 'reptile';
S(G,'Thamnophis sauritus','Eastern ribbon snake','Garter snake','2c2c28 e8d850 d8e8b0 c8a840',{pattern:'backstripe',types:['Tide','Lumen','Wild'],o:{bulk:.7}});
S(G,'Pantherophis vulpinus','Eastern foxsnake','Milksnake','d8a850 4c2c18 f0d898 c87830',{pattern:'patches',types:['Ember','Stone','Wild'],o:{bulk:1.15}});
S(G,'Sistrurus catenatus','Massasauga rattlesnake','Milksnake','8a8070 362a22 c8bca8 a88858 c89818',{pattern:'patches',mouth:'fangs',eyes:'slit',tail:'ringed',types:['Venom','Stone','Gloom']});
S(G,'Glyptemys insculpta','Wood turtle','Painted turtle','6a4c34 e8782c e8c860 f08830',{pattern:'net',spot:'#a88458',shell:'#6c4e30',types:['Bloom','Stone','Tide']});
S(G,'Clemmys guttata','Spotted turtle','Painted turtle','2c2c30 1c1c20 e88838 f8d828',{pattern:'spots',spot:'#f8d828',shell:'#24242a',types:['Lumen','Tide','Gloom'],o:{bulk:.85}});
S(G,'Apalone spinifera','Spiny softshell turtle','Painted turtle','98985c 5c5c34 e8e0b0 d8c060',{pattern:'spots',spot:'#44442c',shell:'#a09058',types:['Tide','Stone','Sky'],o:{snout:2,len:1.15}});

G = 'fish';
S(G,'Esox masquinongy','Muskellunge','Pike','a0a070 40402c e8e8cc b88850',{pattern:'bands',types:['Tide','Stone','Storm'],o:{bulk:1.15,len:1.6}});
S(G,'Lepisosteus osseus','Longnose gar','Pike','8a8c58 3c3c28 e4e0b8 a89858',{pattern:'spots',skin:'scales',types:['Metal','Tide','Venom'],o:{bulk:.65,len:1.8,snout:2.4}});
S(G,'Anguilla rostrata','American eel','Earthworm','7c7034 4c441c d8cc80 a89840',{wings:'fins',types:['Tide','Storm','Gloom'],o:{bulk:.75,len:1.7,seg:1.4}});
S(G,'Petromyzon marinus','Sea lamprey','Earthworm','6c6c60 3c3c34 b4b09c c84848',{mouth:'fangs',pattern:'speckles',spot:'#2c2c24',eyes:'beady',types:['Venom','Tide','Gloom'],o:{bulk:.85,len:1.5,seg:1.4,head:1.2}});
S(G,'Amia calva','Bowfin','Pike','647040 2c3418 c8c488 48a858',{pattern:'net',back:'sail',mouth:'fangs',types:['Tide','Venom','Stone'],o:{bulk:1.05,len:1.4}});
S(G,'Ictalurus punctatus','Channel catfish','Pike','7c8894 48525c e0e4e8 98a0a8',{pattern:'speckles',mouth:'whiskers',skin:'smooth',types:['Tide','Gloom','Metal'],o:{bulk:1.15,len:1.3}});
S(G,'Etheostoma caeruleum','Rainbow darter','Pike','2858b0 e8601c f8a850 30a878 1c1408',{pattern:'bands',mouth:'none',eyes:'round',types:['Crystal','Tide','Ember'],o:{bulk:.65,len:.95,eye:1.4,head:1.15}});
S(G,'Notropis atherinoides','Emerald shiner','Goldfish','98c4bc 388868 eef8f4 70d0a8',{pattern:'backstripe',types:['Crystal','Tide','Lumen'],o:{bulk:.65,len:1.25}});
S(G,'Coregonus clupeaformis','Lake whitefish','Pike','c0c8c8 788488 f4f6f6 a8b8c0',{pattern:'plain',mouth:'none',types:['Frost','Tide','Metal'],o:{bulk:1,len:1.25}});
S(G,'Lota lota','Burbot','Pike','8a7438 403018 d8c888 a89048',{pattern:'patches',mouth:'beard',skin:'smooth',types:['Frost','Gloom','Tide'],o:{bulk:.85,len:1.55}});

G = 'other creepy-crawly';
S(G,'Macrobdella decora','Leech','Earthworm','34442c d8602c a89050 e87830',{pattern:'backstripe',mouth:'fangs',types:['Venom','Tide','Gloom'],o:{bulk:1.1,len:1.1,seg:1.25}});
S(G,'Lampsilis siliquoidea','Freshwater mussel','Mussel','a8883c 5c4420 ecc0a0 c8a860',{types:['Tide','Stone','Wild']});
S(G,'Dreissena polymorpha','Zebra mussel','Mussel','e0d8c4 3c2c20 d8b098 8a7050',{pattern:'bands',spot:'#3c2c20',types:['Venom','Tide','Metal']});
S(G,'Craspedacusta sowerbii','Freshwater jellyfish','Jellyfish');
S(G,'Spongilla lacustris','Freshwater sponge','Fly agaric','9cbc60 6c8c38 c8dc94 d8e878',{cap:['#7cac40','#d0e080'],skin:'fur',types:['Tide','Spore','Stone'],o:{top:'coral'}});

G = 'plant';
S(G,'Polytrichum commune','Haircap moss','Aloe','6c8c34 48601c a4bc68 c87838',{leaf:'#4c7c20',skin:'fur',types:['Bloom','Spore','Stone'],o:{top:'moss',len:.8}});
S(G,'Sphagnum','Sphagnum moss','Aloe','b06858 803c34 d89c84 e8b848',{leaf:'#b04c48',skin:'fur',types:['Tide','Bloom','Spore'],o:{top:'moss',len:.8,bulk:1.15}});
S(G,'Marchantia polymorpha','Common liverwort','Aloe','68a460 467c40 a4cc94 d8c858',{leaf:'#347c48',types:['Spore','Tide','Bloom'],o:{top:'pads',len:.65},cap:['#d8c858','#f0e898']});
S(G,'Dendrolycopodium obscurum','Ground pine clubmoss','Pine','7c6840 58481c ac9868 d8c858',{leaf:'#3c7c34',types:['Stone','Bloom','Spore'],o:{len:.8}});
S(G,'Phalaris arundinacea','Reed canary grass','Aloe','b8a868 8c7c40 dcd098 c8a0a8',{leaf:'#84a848',types:['Bloom','Sky','Wild'],o:{top:'grass',len:1.3,bulk:.8}});
S(G,'Phragmites australis','Common reed','Aloe','c8b078 9c8448 e4d4a4 8c5c70',{leaf:'#a8a858',types:['Tide','Sky','Bloom'],o:{top:'grass',len:1.6,bulk:.7}});
S(G,'Carex stricta','Tussock sedge','Aloe','8c7448 644c28 b8a078 9c6c38',{leaf:'#4c8c3c',types:['Tide','Bloom','Stone'],o:{top:'grass',len:.85,bulk:1.15}});
S(G,'Cypripedium acaule','Pink lady\'s slipper','Aloe','e8789c c04c74 f8b4c8 fcd8e4',{leaf:'#5c9c44',pattern:'stripes',spot:'#b83c68',types:['Bloom','Lumen','Venom']});
S(G,'Sarracenia purpurea','Purple pitcher plant','Aloe','8c5c44 603c2c b4846c a81c48',{leaf:'#7c8c38',types:['Venom','Tide','Bloom'],o:{top:'pitcher'}});
S(G,'Drosera rotundifolia','Round-leaved sundew','Aloe','9ca450 747c30 c8cc80 d83848',{leaf:'#a8a838',cap:['#d83848','#f86878'],types:['Venom','Lumen','Bloom'],o:{top:'dew',len:.8}});
S(G,'Arctium minus','Common burdock','Dandelion','7c9458 58703c b0c48c a84890',{back:'quills',types:['Venom','Stone','Bloom'],o:{bulk:1.25}});
S(G,'Urtica dioica','Stinging nettle','Aloe','689448 486c2c a0c47c d0e0a0',{leaf:'#347c2c',back:'spines',types:['Venom','Bloom','Storm'],o:{len:1.3,bulk:.85}});
S(G,'Ambrosia artemisiifolia','Common ragweed','Aloe','98a858 707c38 c4d08c d8d040',{leaf:'#7c9c4c',types:['Venom','Sky','Bloom'],o:{top:'spike'}});
S(G,'Vitis riparia','Wild grape','Aloe','8c5c40 603c28 b88c6c 6c3c98',{leaf:'#64a840',types:['Bloom','Gloom','Wild'],o:{top:'berries',bulk:1.1}});
S(G,'Parthenocissus quinquefolia','Virginia creeper','Aloe','a85040 7c3428 d08470 383c78',{leaf:'#c02c24',types:['Ember','Bloom','Gloom'],o:{len:1.3,bulk:.8}});
S(G,'Symplocarpus foetidus','Skunk cabbage','Aloe','6c2838 481420 9c5860 d8c858',{leaf:'#68ac38',types:['Venom','Frost','Bloom'],o:{bulk:1.3,len:.75}});
S(G,'Podophyllum peltatum','Mayapple','Aloe','d8d890 a8a860 f4f0c0 fcfcf4',{leaf:'#54a44c',cap:['#fcfcf4','#f0d830'],types:['Bloom','Venom','Wild'],o:{top:'pads',len:1.1}});
S(G,'Mentha arvensis','Wild mint','Aloe','78b878 509050 b0e0b0 c098e0',{leaf:'#38a868',types:['Frost','Bloom','Tide'],o:{top:'spike',bulk:.9}});
S(G,'Lemna minor','Duckweed','Aloe','8cd048 64a428 c4ec8c e8f8c0',{leaf:'#78c030',types:['Tide','Bloom','Spore'],o:{top:'pads',len:.5,bulk:1.05},cap:['#b0e060','#d8f090']});

G = 'fungus';
S(G,'Boletus edulis','King bolete','Fly agaric','e8d8b4 c0a878 f8ecd0 c87830',{cap:['#9c5820','#b87434'],types:['Spore','Stone','Bloom'],o:{bulk:1.3,len:.9}});
S(G,'Phallus impudicus','Stinkhorn','Fly agaric','f0ece0 c8c0a8 fcf8ee 687830',{cap:['#4c5c24','#e8e4d0'],types:['Venom','Spore','Gloom'],o:{top:'stink'}});
S(G,'Tremella mesenterica','Witch\'s butter','Fly agaric','f8c020 d89008 fce070 f8a808',{cap:['#f8b010','#fcdc48'],types:['Spore','Lumen','Tide'],o:{top:'puff',len:.75,bulk:1.15}});
S(G,'Geastrum saccatum','Earthstar','Fly agaric','d8c0a0 a88c68 f0dcc0 7c5838',{cap:['#b4885c','#e8d4b4'],types:['Spore','Stone','Lumen'],o:{top:'star',len:.8}});
S(G,'Cyathus striatus','Bird\'s nest fungus','Fly agaric','b89870 8c6c48 d8bc94 e8e0d0',{cap:['#6c4424','#e8e4dc'],types:['Spore','Sky','Wild'],o:{top:'nest',len:.8}});
S(G,'Inonotus obliquus','Chaga','Fly agaric','443028 281a14 6c5044 e89020',{cap:['#2c201c','#c87820'],skin:'bark',types:['Stone','Spore','Ember'],o:{top:'puff',bulk:1.1}});
S(G,'Hydnum repandum','Hedgehog mushroom','Fly agaric','f0dcb8 c8ac80 faecd0 e8a058',{cap:['#e09c54','#f4c488'],back:'quills',types:['Spore','Wild','Metal'],o:{bulk:1.1}});
S(G,'Gyromitra esculenta','False morel','Fly agaric','ecd8c0 c4a890 f8ead8 902c20',{cap:['#842818','#c05838'],types:['Venom','Spore','Ember'],o:{top:'puff',bulk:1.05,len:1.1}});
S(G,'Fuligo septica','Dog vomit slime mould','Leopard slug','f4d020 c89c08 f8e878 f8e040',{pattern:'spots',spot:'#f8ec80',types:['Spore','Venom','Lumen'],o:{bulk:1.3,len:.95}});
S(G,'Cladonia rangiferina','Reindeer lichen','Fly agaric','c4ccbc 98a490 e0e6d8 8ca080',{cap:['#b8c8b0','#e0ecd8'],types:['Frost','Spore','Stone'],o:{top:'coral',len:.8}});
S(G,'Cladonia cristatella','British soldier lichen','Fly agaric','b0c498 849c6c d4e0c0 d82418',{cap:['#98b488','#e82818'],types:['Ember','Spore','Bloom'],o:{top:'coral'}});
S(G,'Xanthoria parietina','Sunburst lichen','Aloe','e8b830 b88c10 f4d868 f89820',{leaf:'#f0b020',types:['Lumen','Spore','Stone'],o:{top:'moss',len:.7,bulk:1.15}});
