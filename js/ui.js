// Skupni gradniki vmesnika.
import { html, useState, useEffect, useRef } from '../vendor/jedro.js';
import { IK } from './ikone.js';
import { S, P, zdaj, osvezi, zapisi, L } from './baza.js';
import { ime, VRSTE, dat } from './domena.js';

export const Ik = ({ i, v = 18 }) => html`<svg class="ik" width=${v} height=${v} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: IK[i] }}></svg>`;
export function Gumb({ i, vrsta = '', mali, onClick, children, ...o }) {
  const [d, sd] = useState(false);
  const klik = async e => { const p = onClick?.(e); if (p?.then) { sd(true); try { await p; } catch (x) { napaka(x); } finally { sd(false); } } };
  return html`<button type="button" class=${`g ${vrsta} ${mali ? 'mali' : ''} ${children ? '' : 'samo'}`} ...${o} disabled=${o.disabled || d} onClick=${klik}>${i && html`<${Ik} i=${i} v=${mali ? 16 : 18}/>`}${children && html`<span>${children}</span>`}</button>`;
}
export const Polje = ({ n, pomoc, napaka: e, children, sirina }) => html`<label class="polje" style=${sirina ? `flex:${sirina}` : ''}><span class="p-n">${n}</span>${children}${e ? html`<span class="p-e">${e}</span>` : pomoc && html`<span class="p-p">${pomoc}</span>`}</label>`;
export const Vnos = ({ v, na, ...o }) => html`<input class="vnos" value=${v ?? ''} onInput=${e => na(e.target.value)} ...${o}/>`;
export const Besedilo = ({ v, na, ...o }) => html`<textarea class="vnos" rows="3" ...${o} value=${v ?? ''} onInput=${e => na(e.target.value)}></textarea>`;
/** m = [[vrednost, napis], ...] */
export const Izbira = ({ v, na, m, prazno, ...o }) => html`<select class="vnos" ...${o} value=${v ?? ''} onChange=${e => na(e.target.value)}>${prazno != null && html`<option value="" selected=${!v}>${prazno}</option>`}${m.map(([k, n]) => html`<option key=${k} value=${k} selected=${String(k) === String(v ?? '')}>${n}</option>`)}</select>`;
export const Zavihki = ({ v, na, m }) => html`<div class="zavihki" role="tablist">${m.filter(Boolean).map(([k, n, st]) => html`<button type="button" key=${k} role="tab" aria-selected=${k === v} onClick=${() => na(k)}>${n}${st ? html`<b class="st">${st}</b>` : ''}</button>`)}</div>`;
export const Preklop = ({ v, na, m }) => html`<div class="preklop" role="group">${m.map(([k, n, c]) => html`<button type="button" key=${k} class=${c || ''} aria-pressed=${k === v} onClick=${() => na(k)}>${n}</button>`)}</div>`;
export const Prazno = ({ i = 'knjiga', n, children }) => html`<div class="prazno"><${Ik} i=${i} v=${28}/><strong>${n}</strong>${children && html`<div>${children}</div>`}</div>`;
export const Glava = ({ n, pod, children }) => html`<header class="glava"><div><h1>${n}</h1>${pod && html`<p>${pod}</p>`}</div><div class="dejanja">${children}</div></header>`;
export const Znacka = ({ v = '', children }) => html`<span class=${'znacka ' + v}>${children}</span>`;
export const Predmet = ({ p }) => { const x = S.predmeti[p]; return html`<span class="pred" style=${`--b:${x?.b || '#777'}`} title=${x?.n}>${x?.k || '?'}</span>`; };
export const Ucitelj = ({ u }) => { const x = S.uporabniki[u]; return html`<span class="uc">${x ? ime(x) : 'ni določen'}${x?.tip === 'bot' && html`<span class="botz" title="Umetni uporabnik"><${Ik} i="bot" v=${14}/></span>`}</span>`; };
export const Ocena = ({ o, onClick }) => html`<button type="button" class=${'oc oc-' + o.t} title=${`${VRSTE[o.t]}, ${dat(o.d)}${o.o ? ', ' + o.o : ''}`} aria-label=${`Ocena ${o.v}, ${VRSTE[o.t]}`} onClick=${onClick}>${o.v}</button>`;

// ---------- okna ----------
let okna = [], idO = 0, domO = () => {};
export function odpri(vsebina, o = {}) { const id = ++idO; okna = [...okna, { id, vsebina, ...o, vrni: document.activeElement }]; domO(); return id; }
export function zapri(r) { const o = okna[okna.length - 1]; if (!o) return; okna = okna.slice(0, -1); o.poZaprtju?.(r); domO(); o.vrni?.focus?.(); }
export function Okna() {
  const [, f] = useState(0); domO = () => f(x => x + 1);
  useEffect(() => { const k = e => { if (e.key === 'Escape' && okna.length) { e.preventDefault(); zapri(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return okna.map(o => html`<${Okno} key=${o.id} o=${o}/>`);
}
function Okno({ o }) {
  const r = useRef(); useEffect(() => { (r.current.querySelector('[autofocus],.o-telo input:not([type=checkbox]),.o-telo select,.o-telo textarea') || r.current).focus(); }, []);
  const past = e => { if (e.key !== 'Tab') return; const a = [...r.current.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')].filter(x => x.offsetParent); if (!a.length) return; if (e.shiftKey && document.activeElement === a[0]) { e.preventDefault(); a[a.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === a[a.length - 1]) { e.preventDefault(); a[0].focus(); } };
  return html`<div class=${'zastor ' + (o.stran ? 'stran' : '')} onMouseDown=${e => { if (e.target === e.currentTarget && !o.trdo) zapri(); }}><section ref=${r} tabindex="-1" onKeyDown=${past} role="dialog" aria-modal="true" aria-label=${o.n} class="okno" style=${o.sirina ? `max-width:${o.sirina}px` : ''}><header class="o-gl"><h2>${o.n}</h2><${Gumb} i="x" vrsta="tih" aria-label="Zapri" onClick=${() => zapri()}/></header><div class="o-telo">${typeof o.vsebina === 'function' ? html`<${o.vsebina}/>` : o.vsebina}</div></section></div>`;
}
export const potrdi = (n, opis, da = 'Potrdi', nevarno = false) => new Promise(r => odpri(html`<div class="kup"><p>${opis}</p><div class="noga"><${Gumb} onClick=${() => zapri(false)}>Prekliči<//><${Gumb} autofocus vrsta=${nevarno ? 'nevarno' : 'glavni'} onClick=${() => zapri(true)}>${da}<//></div></div>`, { n, sirina: 460, poZaprtju: x => r(!!x) }));

// ---------- obvestila ----------
let obv = [], domN = () => {};
export function obvesti(b, v = '') { const o = { id: ++idO, b, v }; obv = [...obv.slice(-2), o]; domN(); setTimeout(() => { obv = obv.filter(x => x !== o); domN(); }, v === 'napaka' ? 8000 : 4200); }
export const napaka = e => { console.error(e); obvesti(/permission/i.test(e?.message || e) ? 'Baza ni dovolila zapisa. Preveri pravila v Firebase.' : `Ni uspelo: ${e?.message || e}`, 'napaka'); };
export function Obvestila() { const [, f] = useState(0); domN = () => f(x => x + 1); return html`<div class="obvestila" role="status" aria-live="polite">${obv.map(o => html`<div key=${o.id} class=${'obv ' + o.v}>${o.b}</div>`)}</div>`; }

// ---------- pravice ----------
export const jaz = () => S.uporabniki[S.jaz];
export const jeSkrbnik = () => !!jaz()?.admin;
export const naDelu = () => { const c = S.dan?.odprt && S.delovniCas[S.dan.datum]?.[S.jaz]; return !!c && !c.o; };
export const razrednikOd = () => Object.keys(S.razredi).filter(r => S.razredi[r].razrednik === S.jaz);
export const mojiRazredi = () => Object.keys(S.razredi).filter(r => S.razredi[r].razrednik === S.jaz || Object.values(S.razredi[r].predmeti || {}).some(p => p.u === S.jaz));
export const smem = () => naDelu() && !S.arhiv;
export const zakajNe = () => S.arhiv ? 'Gledaš arhivsko šolsko leto, zato vpisi niso mogoči.' : S.dan?.odprt ? 'Najprej potrdi prihod na delo, nato lahko vpisuješ.' : 'Šolski dan ni odprt. Potrdi prihod na delo in se bo začel.';
export const Zapora = () => smem() ? null : html`<div class="zapora"><${Ik} i="ura"/>${zakajNe()}</div>`;

// ---------- pdf ----------
export async function pokaziPdf(obljuba) {
  const [d, n] = await obljuba, url = URL.createObjectURL(d.output('blob')), dat1 = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '_') + '.pdf';
  odpri(html`<div class="pdf"><iframe src=${url} title="Predogled dokumenta"></iframe><div class="noga"><a class="g" href=${url} target="_blank" rel="noopener"><${Ik} i="oko"/><span>Odpri v novem zavihku</span></a><a class="g glavni" href=${url} download=${dat1}><${Ik} i="prenos"/><span>Prenesi PDF</span></a></div></div>`, { n: 'Predogled dokumenta', sirina: 900, poZaprtju: () => setTimeout(() => URL.revokeObjectURL(url), 60000) });
}
export const GumbPdf = ({ f, children = 'PDF', ...o }) => html`<${Gumb} i="dokumenti" onClick=${async () => pokaziPdf(f(await import('./pdf.js')))} ...${o}>${children}<//>`;
export { html, useState, useEffect, useRef };
