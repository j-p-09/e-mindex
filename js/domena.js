// Pravila: koledar, solski dan, ure, ocene, pravice.
export const DNEVI = ['', 'ponedeljek', 'torek', 'sreda', 'četrtek', 'petek', 'sobota', 'nedelja'];
export const MESECI = ['januar', 'februar', 'marec', 'april', 'maj', 'junij', 'julij', 'avgust', 'september', 'oktober', 'november', 'december'];
const D = iso => new Date(iso + 'T00:00:00Z');
export const dodaj = (iso, n) => { const d = D(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const dvt = iso => D(iso).getUTCDay() || 7;
export const ponedeljek = iso => dodaj(iso, 1 - dvt(iso));
export const dat = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${+d}. ${+m}. ${y}`; };
export const datK = iso => { const [, m, d] = iso.split('-'); return `${+d}. ${+m}.`; };
export const datL = iso => { const [y, m, d] = iso.split('-'); return `${DNEVI[dvt(iso)]}, ${+d}. ${MESECI[m - 1]} ${y}`; };
export const solskoLeto = iso => { const y = +iso.slice(0, 4), z = +iso.slice(5, 7) >= 9 ? y : y - 1; return `${z}-${String(z + 1).slice(2)}`; };
export const letoP = sl => sl ? sl.slice(0, 4) + '/' + sl.slice(0, 2) + sl.slice(5) : '';
export const obdobje = (iso, meja = '01-31') => { const md = iso.slice(5); return md >= '09-01' || md <= meja ? 1 : 2; };

function velikonocniPonedeljek(y) {
  const a = y % 19, b = y / 100 | 0, c = y % 100, d = b / 4 | 0, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0;
  const h = (19 * a + b - d - g + 15) % 30, i = c / 4 | 0, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0;
  const mes = (h + l - 7 * m + 114) / 31 | 0, dan = (h + l - 7 * m + 114) % 31 + 1;
  return dodaj(`${y}-${String(mes).padStart(2, '0')}-${String(dan).padStart(2, '0')}`, 1);
}
const PRAZNIKI = { '01-01': 'novo leto', '01-02': 'novo leto', '02-08': 'Prešernov dan', '04-27': 'dan upora proti okupatorju', '05-01': 'praznik dela', '05-02': 'praznik dela', '11-01': 'dan spomina na mrtve', '12-25': 'božič', '12-26': 'dan samostojnosti in enotnosti' };
export function prost(iso, n = {}) {
  const md = iso.slice(5);
  if (n.prosti?.[iso]) return n.prosti[iso];
  if (dvt(iso) > 5) return 'vikend';
  if (md > '06-24' && md < '09-01') return 'poletne počitnice';
  if (n.prazniki !== false) { if (PRAZNIKI[md]) return PRAZNIKI[md]; if (iso === velikonocniPonedeljek(+iso.slice(0, 4))) return 'velikonočni ponedeljek'; }
  return null;
}
export function naslednjiDan(iso, n) { let d = iso ? dodaj(iso, 1) : n.zacetek; for (let i = 0; i < 400 && prost(d, n); i++) d = dodaj(d, 1); return d; }

// ---------- potek dneva ----------
const MIN = 60000;
export const zacUre = (d, n) => d.zacetek + (n - 1) * (d.u + d.o) * MIN;
export function stanjeUre(d, t) {
  if (!d) return { tip: 'nic', st: 0 };
  if (!d.odprt) return { tip: 'zaprt', st: 0 };
  const c = (d.u + d.o) * MIN, e = Math.max(0, t - d.zacetek), i = Math.floor(e / c), v = e - i * c;
  if (i >= d.n || (i === d.n - 1 && v >= d.u * MIN)) return { tip: 'konec', st: d.n };
  return v < d.u * MIN ? { tip: 'ura', st: i + 1, ost: d.u * MIN - v, del: v / (d.u * MIN) } : { tip: 'odmor', st: i + 1, ost: c - v, del: (v - d.u * MIN) / (d.o * MIN) };
}
/** Ali se je ura na ta dan sploh zacela (dan se lahko zakljuci predcasno). */
export const izvedena = (z, n, t) => zacUre(z, n) <= (z.konec || t);
export const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
export const hhmm = ts => ts ? new Date(ts).toLocaleTimeString('sl-SI', { hour: '2-digit', minute: '2-digit' }) : '';

// ---------- ljudje in besedila ----------
export const ime = o => o ? `${o.ime} ${o.priimek}` : 'neznano';
export const priimekIme = o => o ? `${o.priimek} ${o.ime}` : 'neznano';
export const brezSumnikov = s => String(s ?? '').replace(/[đĐ]/g, c => c === 'đ' ? 'dj' : 'Dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const uporabnisko = (i, p) => brezSumnikov(`${i}.${p}`).toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9.]/g, '');
const zb = new Intl.Collator('sl');
export const poPriimku = (a, b) => zb.compare(priimekIme(a), priimekIme(b));
export const razvrsti = (o, f) => Object.entries(o || {}).map(([id, v]) => ({ id, ...v })).sort(f);
export const poImenu = (a, b) => zb.compare(a.ime || a.n, b.ime || b.n);
export const razrediPo = (a, b) => a.ime.localeCompare(b.ime, 'sl', { numeric: true });
export const jeBot = u => u?.tip === 'bot';
export const ucenciRazreda = (S, r) => razvrsti(S.ucenci, poPriimku).filter(u => u.r === r && !u.arhiv);

// ---------- ocene ----------
export const VRSTE = { P: 'Pisno', U: 'Ustno', D: 'Drugo' };
export const povp = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
export const dec = n => n == null ? '' : n.toFixed(2).replace('.', ',');
export const OPISNE = { 1: 'nezadostno', 2: 'zadostno', 3: 'dobro', 4: 'prav dobro', 5: 'odlično' };

// ---------- ukrepi ----------
export const UKREPI = {
  os: ['Ustno opozorilo', 'Pisno opozorilo', 'Pogovor s starši', 'Zadržanje po pouku', 'Povračilo škode z delom', 'Vzgojni opomin'],
  ss: ['Alternativni ukrep', 'Opomin', 'Ukor', 'Pogojna izključitev', 'Izključitev'],
};
export const PRAGI = { os: [[3, 'Ustno opozorilo'], [6, 'Pisno opozorilo'], [12, 'Vzgojni opomin']], ss: [[5, 'Opomin'], [15, 'Ukor'], [35, 'Pogojna izključitev']] };
export const vrsteUkrepov = n => n.ukrepi ? Object.values(n.ukrepi) : UKREPI[n.vrsta] || UKREPI.os;
export const pragi = n => n.pragi ? Object.values(n.pragi).map(x => [x.h, x.v]).sort((a, b) => a[0] - b[0]) : PRAGI[n.vrsta] || PRAGI.os;

// ---------- nakljucje s semenom ----------
export function nakljucje(seme) {
  let h = 1779033703 ^ seme.length;
  for (let i = 0; i < seme.length; i++) { h = Math.imul(h ^ seme.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); let a = (h ^= h >>> 16) >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  r.med = (x, y) => x + Math.floor(r() * (y - x + 1));
  r.iz = p => p[Math.floor(r() * p.length)];
  return r;
}
/** Kdo v resnici manjka v razredu. Enako vidijo umetni ucitelji in gumb "Poglej po razredu". */
export function prisotnost(dan, prejsnjiSeme, rid, n, sid) {
  const osnova = s => nakljucje(s + sid)();
  const r = nakljucje(dan.seme + 'dan' + sid), x = osnova(dan.seme);
  if (x < 0.035 || (prejsnjiSeme && osnova(prejsnjiSeme) < 0.035 && r() < 0.55)) return { v: 'O' };
  const k = r.med(1, Math.max(2, dan.n - 2));
  if (x < 0.048 && n <= k) return { v: 'O' };
  if (x > 0.985 && n > k) return { v: 'O' };
  const y = nakljucje(dan.seme + rid + n + sid);
  const z = y(); if (z < 0.012) return { v: 'O' };
  if (z < (n === 1 ? 0.065 : 0.028)) return { v: 'Z', m: y.med(1, 4) };
  return null;
}
