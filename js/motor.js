// Motor: odpiranje in zapiranje dneva ter delo umetnih uciteljev.
// Dela v brskalniku kateregakoli prijavljenega uporabnika; zakup v bazi poskrbi, da naenkrat dela samo eden.
import { S, L, zapisi, beri, transakcija, zdaj, noviId, osvezi } from './baza.js';
import { zacUre, izvedena, jeBot, nakljucje, naslednjiDan, solskoLeto, prisotnost, ucenciRazreda, dvt, obdobje, povp, vrsteUkrepov, dat } from './domena.js';
import { ucnaSnov, domacaNaloga, opombaUre, vedenje, opisOcene, opraviciloStarsev, obrazlozitev } from './vsebine.js';

const JAZ = noviId(), ZAKUP = 20000, MIN = 60000;
let dela = false, zakupDo = 0, casovnik = null;

// ---------- solski dan ----------
/** Prihod na delo. Prvi prihod odpre nov solski dan, naslednji se mu pridruzijo. */
export async function prihod() {
  const n = S.nastavitve, t = zdaj();
  let odprlSem = false;
  const { snapshot } = await transakcija('dan', d => {
    if (d?.odprt) { odprlSem = false; return d; }
    odprlSem = true;
    return { st: (d?.st || 0) + 1, datum: naslednjiDan(d?.datum, n), odprt: true, zacetek: Math.max(t, (d?.konec || 0)), odprl: S.jaz, seme: noviId(), u: +n.ura, o: +n.odmor, n: +n.ur };
  });
  const d = snapshot.val(); S.dan = d;
  const u = { [`delovniCas/${d.datum}/${S.jaz}/p`]: t, [`delovniCas/${d.datum}/${S.jaz}/o`]: null };
  if (odprlSem) Object.assign(u, zapisDneva(d));
  await zapisi(u); osvezi(); sprozi();
  return odprlSem;
}
function zapisDneva(d) {
  const { odprt, ...z } = d, u = { [`dnevi/${d.datum}`]: z }, pot = `leta/${solskoLeto(d.datum)}/nacrti/${d.datum}`;
  for (const [k, v] of Object.entries(nacrtZaDan(d.datum, d.n))) u[`${pot}/${k}`] = v;
  return u;
}
export function nacrtZaDan(datum, n) {
  const o = {}, dn = 'd' + dvt(datum);
  for (const r in S.razredi) for (let i = 1; i <= n; i++) {
    const p = S.urnik[r]?.[dn]?.['u' + i]; const uc = p && S.razredi[r].predmeti?.[p]?.u;
    if (p && uc) o[`${r}_u${i}`] = { p, u: uc, ...(S.razredi[r].ucilnica ? { uc: S.razredi[r].ucilnica } : {}) };
  }
  return o;
}
/** Odhod iz sluzbe. Kdorkoli od uporabnikov odide, solski dan se zakljuci za vse. */
export async function odhod() {
  const st = S.dan?.st, t = zdaj(); let sem = false;
  const { snapshot } = await transakcija('dan', d => {
    sem = false; if (!d?.odprt || d.st !== st) return d;
    sem = true; return { ...d, odprt: false, konec: t, zaprl: S.jaz };
  });
  if (!sem) return false;
  const d = snapshot.val(), u = { [`dnevi/${d.datum}/konec`]: t, [`dnevi/${d.datum}/zaprl`]: S.jaz };
  for (const id in S.delovniCas[d.datum] || {}) if (!S.delovniCas[d.datum][id].o) u[`delovniCas/${d.datum}/${id}/o`] = t;
  await zapisi(u); S.dan = d; osvezi(); sprozi(); return true;
}

// ---------- utrip ----------
export function zazeniMotor() { if (!casovnik) { casovnik = setInterval(utrip, 4000); utrip(); } }
export function ustaviMotor() { clearInterval(casovnik); casovnik = null; }
const sprozi = () => setTimeout(utrip, 150);
async function imamZakup() {
  const t = zdaj(); if (zakupDo - t > 9000) return true;
  const { snapshot } = await transakcija('motor/zakup', z => (!z || z.id === JAZ || z.do < t) ? { id: JAZ, do: t + ZAKUP } : z);
  const z = snapshot.val(); zakupDo = z?.id === JAZ ? z.do : 0; return !!zakupDo;
}
async function utrip() {
  if (dela || !S.jaz || !S.L.nalozeno || !S.dan) return;
  dela = true;
  try {
    if (!await imamZakup()) return;
    const d = S.dan;
    if (!S.dnevi[d.datum]?.seme) { if (zdaj() - d.zacetek > 5000) { const u = zapisDneva(d); if (!d.odprt) Object.assign(u[`dnevi/${d.datum}`], { konec: d.konec, zaprl: d.zaprl }); await zapisi(u); } return; }
    for (const z of Object.values(S.dnevi)) {
      if (z.urejeno || !z.seme) continue;
      if (z.datum === d.datum && d.odprt) await obdelaj({ ...z }, false);
      else await obdelaj({ ...z, konec: z.konec || (z.datum === d.datum ? d.konec : z.zacetek + z.n * (z.u + z.o) * MIN) }, true);
    }
  } catch (e) { console.error('motor', e); } finally { dela = false; }
}

async function letni(z) {
  const sl = solskoLeto(z.datum); if (S.L.sl === sl) return S.L;
  const v = (await beri('leta/' + sl)) || {}; const o = { sl };
  ['nacrti', 'vpisi', 'odsotnosti', 'ocene', 'zakljucne', 'ukrepi', 'opombe', 'opravicila', 'naloge'].forEach(k => { o[k] = v[k] || {}; });
  return o;
}

async function obdelaj(z, koncaj) {
  const Y = await letni(z), t = zdaj(), pot = `leta/${Y.sl}/`;
  const prej = Object.values(S.dnevi).filter(x => x.st === z.st - 1)[0]?.seme;
  const ure = Object.entries(Y.nacrti[z.datum] || {}).sort((a, b) => a[0].slice(-1) - b[0].slice(-1));
  for (const [k, v] of ure) {
    const ucitelj = S.uporabniki[v.u]; if (!jeBot(ucitelj)) continue;
    const i = k.lastIndexOf('_u'), r = k.slice(0, i), n = +k.slice(i + 2);
    if (!izvedena(z, n, t) || Y.vpisi[z.datum]?.[k]) continue;
    const rng = nakljucje(z.seme + k), cas = zacUre(z, n) + (0.1 + 0.75 * rng()) * z.u * MIN;
    if (!koncaj && t < cas) continue;
    if (await beri(`${pot}vpisi/${z.datum}/${k}`)) continue;
    await vpisUre({ z, Y, pot, k, r, n, v, rng, prej, cas: Math.min(cas, z.konec || cas) });
  }
  for (const [id, j] of Object.entries(Y.naloge)) if (j.rok <= t || (koncaj && j.d === z.datum)) await vpisOcene(id, j, Y, pot, z);
  if (!koncaj) return;
  const u = { [`dnevi/${z.datum}/urejeno`]: true }, po = {};
  const odsotni = { ...Y.odsotnosti, ...((await beri(`${pot}odsotnosti`)) || {}) };
  for (const o of Object.values(odsotni)) if (o.d === z.datum && o.v === 'O') (po[o.s] ||= []).push(o);
  for (const s in po) {
    const uc = S.ucenci[s], rng = nakljucje(z.seme + 'opr' + s); if (!uc || rng() > .78) continue;
    const { b, razlog } = opraviciloStarsev(rng, uc, dat(z.datum));
    u[`${pot}opravicila/${z.datum}_${s}`] = { s, r: uc.r, d: z.datum, b, razlog, od: uc.skrbnik || `starši (${uc.priimek})`, ts: z.konec };
  }
  await zapisi(u);
}

// ---------- besedila se nikoli ne ponovijo ----------
const kljuc = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const znano = new Set();
async function novo(naredi, u) {
  let x;
  for (let i = 0; i < 25; i++) {
    x = naredi(i); const b = typeof x === 'string' ? x : x.besedilo, h = kljuc(b);
    if (znano.has(h)) continue;
    if (await beri('motor/uporabljeno/' + h)) { znano.add(h); continue; }
    znano.add(h); u['motor/uporabljeno/' + h] = 1; return x;
  }
  // kombinacije so izcrpane: oznaci nadaljevanje
  const o = typeof x === 'string' ? x : x.besedilo;
  for (let n = 2; ; n++) { const b = `${o.replace(/\.$/, '')}, ${n}. del`, h = kljuc(b); if (znano.has(h) || await beri('motor/uporabljeno/' + h)) continue; znano.add(h); u['motor/uporabljeno/' + h] = 1; return typeof x === 'string' ? b : { ...x, besedilo: b }; }
}

async function vpisUre({ z, Y, pot, k, r, n, v, rng, prej, cas }) {
  const u = {}, vs = S.predmeti[v.p]?.v, d = z.datum;
  const { besedilo, t } = await novo(() => ucnaSnov(rng, vs), u);
  const zap = zaporedna(Y, r, v.p);
  u[`${pot}vpisi/${d}/${k}`] = {
    r, h: n, p: v.p, u: v.u, snov: besedilo, zap, bot: true, ts: cas,
    naloga: rng() < .45 ? await novo(() => domacaNaloga(rng, t), u) : null, opomba: rng() < .28 ? await novo(() => opombaUre(rng, t), u) : null,
  };
  const ucenci = ucenciRazreda(S, r), tu = [];
  for (const s of ucenci) {
    const o = prisotnost(z, prej, r, n, s.id);
    if (o) u[`${pot}odsotnosti/${d}_${n}_${s.id}`] = { s: s.id, r, d, h: n, p: v.p, u: v.u, v: o.v, m: o.m || null, st: 'N', bot: true };
    if (o?.v !== 'O') tu.push(s);
  }
  if (tu.length && rng() < .2) {
    const s = rng.iz(tu), dobro = rng() < .5;
    u[`${pot}opombe/${d}_${k}`] = { s: s.id, r, d, h: n, p: v.p, u: v.u, t: dobro ? 'P' : 'O', b: await novo(() => vedenje(rng, dobro, s.spol, ucnaSnov(rng, vs).t), u), bot: true, ts: cas };
  }
  if (tu.length && rng() < .02) {
    const s = rng.iz(tu);
    u[`${pot}ukrepi/${d}_${k}`] = { s: s.id, r, d, vrsta: rng.iz(vrsteUkrepov(S.nastavitve).slice(0, 3)), razlog: await novo(() => obrazlozitev(rng, s.spol), u), u: v.u, st: 'predlog', bot: true, ts: cas };
  }
  await zapisi(u);
  (Y.vpisi[d] ||= {})[k] ||= u[`${pot}vpisi/${d}/${k}`];
}
export const zaporedna = (Y, r, p) => { let m = 0; for (const d in Y.vpisi) for (const k in Y.vpisi[d]) { const v = Y.vpisi[d][k]; if (v.r === r && v.p === p && v.zap > m) m = v.zap; } return m + 1; };

// ---------- ocene ----------
/** Ocena pri primarnem predmetu zadolzi vse umetne ucitelje razreda: oceno vpisejo v roku ene solske ure. */
export function zadolzitve(rid, sid, pid, vrednost, povod, zakljucna = false) {
  const R = S.razredi[rid], u = {}; if (R?.primarni !== pid) return u;
  const t = zdaj(), okno = S.dan.u * MIN;
  for (const p in R.predmeti) if (p !== pid && jeBot(S.uporabniki[R.predmeti[p].u]))
    u[L('naloge', noviId())] = { r: rid, s: sid, p, u: R.predmeti[p].u, v: vrednost, od: t, rok: t + (0.05 + Math.random() * 0.87) * okno, d: S.dan.datum, povod, z: zakljucna || null };
  return u;
}
const UTEZI = [0, .12, .2, .27, .24, .17];
async function vpisOcene(id, j, Y, pot, z) {
  const u = { [`${pot}naloge/${id}`]: null }, rng = nakljucje(id + z.seme);
  const ts = Math.min(j.rok, z.konec || j.rok), vs = S.predmeti[j.p]?.v;
  if (j.z) {
    const v = Object.values(Y.ocene).filter(o => o.s === j.s && o.p === j.p).map(o => o.v);
    if (v.length) u[`${pot}zakljucne/${j.s}/${j.p}`] = { v: Math.round(povp(v)), u: j.u, ts, d: j.d, bot: true };
  } else {
    let x = rng() * (1 - UTEZI[j.v]), v = 1; for (; v < 5; v++) { if (v === j.v) continue; x -= UTEZI[v]; if (x <= 0) break; }
    if (v === j.v) v = v === 5 ? 4 : v + 1;
    const vrsta = rng.iz(['U', 'U', 'P', 'P', 'D']);
    u[`${pot}ocene/b${id}`] = { r: j.r, s: j.s, p: j.p, u: j.u, v, t: vrsta, o: await novo(() => opisOcene(rng, vs, vrsta, v), u), d: j.d, ob: obdobje(j.d, S.nastavitve.konecObd), ts, povod: j.povod, bot: true };
  }
  await zapisi(u); delete Y.naloge[id];
}
