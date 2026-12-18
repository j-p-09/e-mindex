// Povezava s Firebase in skupno stanje aplikacije.
import { initializeApp, getDatabase, ref, onValue, update, set, get, runTransaction, useState, useEffect } from '../vendor/jedro.js';
import { BAZA_URL, KOREN } from './config.js';
import { solskoLeto, stanjeUre } from './domena.js';
import { SKRBNIK } from './zacetno.js';
import { PREDMETI } from './vsebine.js';

const lokalno = new URLSearchParams(location.search).get('baza'); // samo za razvoj na lastnem racunalniku
const naslov = lokalno && ['localhost', '127.0.0.1'].includes(location.hostname) ? lokalno : BAZA_URL;
const db = getDatabase(initializeApp({ databaseURL: naslov }));
const R = p => ref(db, p ? `${KOREN}/${p}` : KOREN);

const JEDRO = ['nastavitve', 'uporabniki', 'predmeti', 'razredi', 'ucenci', 'urnik', 'dan', 'dnevi', 'delovniCas'];
const LETNE = ['nacrti', 'vpisi', 'odsotnosti', 'ocene', 'zakljucne', 'ukrepi', 'opombe', 'opravicila', 'ocenjevanja', 'naloge'];

export const S = { pripravljeno: false, napaka: null, povezan: false, odmik: 0, jaz: null, faza: '', L: { sl: null, nalozeno: false }, arhiv: null };
JEDRO.forEach(k => { S[k] = k === 'dan' ? null : {}; });

const poslusalci = new Set();
let caka = null;
export function osvezi() { if (caka) return; caka = setTimeout(() => { caka = null; poslusalci.forEach(f => f()); }, 25); }
export function useStanje() {
  const [, f] = useState(0);
  useEffect(() => { const g = () => f(x => x + 1); poslusalci.add(g); return () => poslusalci.delete(g); }, []);
  return S;
}
export const zdaj = () => Date.now() + S.odmik;

const cisti = o => {
  if (o === undefined || (typeof o === 'number' && !isFinite(o))) return null;
  if (o && typeof o === 'object') { const r = {}; for (const k in o) if (o[k] !== undefined) r[k] = cisti(o[k]); return r; }
  return o;
};
export async function zapisi(spremembe) {
  const u = {}; for (const k in spremembe) u[k] = cisti(spremembe[k]);
  await update(R(''), u);
}
export const beri = async p => (await get(R(p))).val();
export const prepisi = (p, v) => set(R(p), cisti(v));
export const transakcija = (p, f) => runTransaction(R(p), f, { applyLocally: false });
let stevec = 0;
export const noviId = () => Date.now().toString(36) + (stevec++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 7);
/** Pot znotraj tekocega solskega leta. */
export const L = (zbirka, id = '') => `leta/${S.L.sl}/${zbirka}${id ? '/' + id : ''}`;
/** Podatki leta, ki ga uporabnik gleda (tekoce ali arhivsko). */
export const P = () => S.arhiv || S.L;

let odjave = [];
function narociLeto(sl) {
  if (S.L.sl === sl) return;
  odjave.forEach(f => f()); odjave = [];
  const nov = { sl, nalozeno: false }; LETNE.forEach(k => { nov[k] = {}; });
  S.L = nov; const manjka = new Set(LETNE);
  LETNE.forEach(k => odjave.push(onValue(R(`leta/${sl}/${k}`), s => {
    nov[k] = s.val() || {}; manjka.delete(k); if (!manjka.size) nov.nalozeno = true; osvezi();
  }, napaka)));
}
export async function odpriArhiv(sl) {
  if (!sl || sl === S.L.sl) { S.arhiv = null; return osvezi(); }
  const v = (await beri(`leta/${sl}`)) || {}; const a = { sl, nalozeno: true };
  LETNE.forEach(k => { a[k] = v[k] || {}; }); S.arhiv = a; osvezi();
}

function napaka(e) { S.napaka = e?.code || String(e); osvezi(); }

export const PRIVZETO = {
  sola: 'Osnovna šola Mindex', naslov: 'Učna ulica 1, 1000 Ljubljana', ravnatelj: 'ravnatelj/-ica', vrsta: 'os',
  zacetek: '2010-01-04', ur: 7, ura: 6, odmor: 1, konecObd: '01-31', prazniki: true,
};

export function zazeni() {
  const manjka = new Set(JEDRO);
  JEDRO.forEach(k => onValue(R(k), async s => {
    S[k] = s.val() || (k === 'dan' ? null : {});
    manjka.delete(k);
    if (k === 'nastavitve' && !s.exists()) { try { await posej(); } catch (e) { napaka(e); } return; }
    if (k === 'nastavitve') S.nastavitve = { ...PRIVZETO, ...S.nastavitve };
    if (!manjka.size && S.nastavitve.sola) { S.pripravljeno = true; narociLeto(solskoLeto(S.dan?.datum || S.nastavitve.zacetek)); }
    osvezi();
  }, napaka));
  onValue(ref(db, '.info/connected'), s => { S.povezan = !!s.val(); osvezi(); });
  onValue(ref(db, '.info/serverTimeOffset'), s => { S.odmik = s.val() || 0; });
  setInterval(() => {
    const u = stanjeUre(S.dan, zdaj()); const f = u.tip + u.st;
    if (f !== S.faza) { const prej = S.faza; S.faza = f; if (prej) dispatchEvent(new CustomEvent('zvonec', { detail: u })); osvezi(); }
  }, 1000);
}

async function posej() {
  const u = {
    nastavitve: PRIVZETO,
    'uporabniki/admin': { ime: 'Administrator', priimek: 'Mindex', uporabnisko: SKRBNIK.uporabnisko, admin: true, tip: 'clovek' },
    'gesla/admin': { s: SKRBNIK.s, h: SKRBNIK.h },
  };
  PREDMETI.forEach(p => { u['predmeti/' + p.k.toLowerCase()] = { k: p.prikaz || p.k, n: p.n, b: p.b, v: p.k }; });
  await zapisi(u);
}

// ---------- prijava ----------
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function zgosti(geslo, sol) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(geslo), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sol), iterations: 150000 }, k, 256));
}
export async function novoGeslo(geslo) {
  const s = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { s, h: await zgosti(geslo, s) };
}
export async function preveriGeslo(uid, geslo) {
  const g = await beri('gesla/' + uid);
  return !!g && (await zgosti(geslo, g.s)) === g.h ? g : null;
}
const SEJA = 'mindex_seja';
const shrani = v => { try { v ? localStorage.setItem(SEJA, JSON.stringify(v)) : localStorage.removeItem(SEJA); } catch { /* brez shrambe */ } };
export async function prijava(ime, geslo) {
  const n = ime.trim().toLowerCase();
  const uid = Object.keys(S.uporabniki).find(k => S.uporabniki[k].uporabnisko === n && S.uporabniki[k].tip !== 'bot' && !S.uporabniki[k].arhiv);
  const g = uid && await preveriGeslo(uid, geslo);
  if (!g) return false;
  S.jaz = uid; shrani({ uid, z: g.h.slice(0, 16) }); osvezi(); return true;
}
export async function obnoviSejo() {
  let v = null; try { v = JSON.parse(localStorage.getItem(SEJA)); } catch { /* brez shrambe */ }
  if (!v?.uid || !S.uporabniki[v.uid] || S.uporabniki[v.uid].arhiv) return;
  const g = await beri('gesla/' + v.uid);
  if (g && g.h.slice(0, 16) === v.z) { S.jaz = v.uid; osvezi(); } else shrani(null);
}
export async function zamenjajGeslo(uid, geslo) {
  const g = await novoGeslo(geslo); await zapisi({ ['gesla/' + uid]: g });
  if (uid === S.jaz) shrani({ uid, z: g.h.slice(0, 16) });
}
export function odjava() { S.jaz = null; S.arhiv = null; shrani(null); osvezi(); }
