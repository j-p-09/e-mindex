// Okno ucne ure: snov, odsotnosti, hitre opombe in ocene.
import { html, useState, Ik, Gumb, Polje, Vnos, Besedilo, Prazno, Znacka, Predmet, Ucitelj, Preklop, Izbira, odpri, zapri, obvesti, potrdi, jeSkrbnik, smem, zakajNe, Zapora } from '../ui.js';
import { S, P, L, zapisi, zdaj, noviId, useStanje } from '../baza.js';
import { datL, dat, ucenciRazreda, priimekIme, izvedena, prisotnost, nakljucje, jeBot, razvrsti, poPriimku, ime } from '../domena.js';
import { ucnaSnov, domacaNaloga } from '../vsebine.js';
import { zaporedna } from '../motor.js';
import { odpriVpisOcene } from './redovalnica.js';
import { odpriUcenca } from './ucenec.js';
import { odpriOpombo } from './ukrepi.js';

export const odpriUro = (d, r, n) => odpri(html`<${Ura} d=${d} r=${r} n=${n}/>`, { n: `${S.razredi[r]?.ime || 'Razred'}, ${n}. ura, ${datL(d)}`, stran: true, trdo: true });

function Ura({ d, r, n }) {
  useStanje(); const Y = P(), k = `${r}_u${n}`, dan = S.dnevi[d], vp = Y.vpisi[d]?.[k], nac = Y.nacrti[d]?.[k];
  const moja = nac?.u === S.jaz, zac = dan?.zacetek && izvedena(dan, n, zdaj()), uredi = moja && zac && smem();
  const ucenci = ucenciRazreda(S, r), Aod = (h, s) => Y.odsotnosti[`${d}_${h}_${s}`];
  const [snov, ss] = useState(vp?.snov || ''), [nal, sn] = useState(vp?.naloga || ''), [op, so] = useState(vp?.opomba || ''), [e, se] = useState('');
  const [od, sod] = useState(() => { const o = {}; ucenci.forEach(u => { const a = Aod(n, u.id) || (!vp && Aod(n - 1, u.id)?.v === 'O' ? { v: 'O' } : null); if (a) o[u.id] = { v: a.v, m: a.m || 2 }; }); return o; });
  if (!nac) return html`<${Prazno} n="Te ure ni na urniku"/>`;
  const pid = vp?.p || nac.p;
  const nastavi = (s, v) => sod({ ...od, [s]: v === 'P' ? undefined : { v, m: od[s]?.m || 2 } });
  const poglej = () => {
    const prej = Object.values(S.dnevi).find(x => x.st === dan.st - 1)?.seme, o = {}; let a = 0;
    ucenci.forEach(u => { const x = prisotnost(dan, prej, r, n, u.id); if (x) { o[u.id] = { v: x.v, m: x.m || 2 }; a++; } }); sod(o); obvesti(a ? `V razredu manjka ali zamuja: ${a}. Preveri seznam in shrani.` : 'Vsi učenci so v razredu.');
  };
  const predlagaj = () => { const g = nakljucje(String(Math.random())), x = ucnaSnov(g, S.predmeti[pid]?.v); ss(x.besedilo); if (!nal) sn(domacaNaloga(g, x.t)); };
  const shrani = async () => {
    if (!snov.trim()) { se('Vpiši učno snov.'); return; }
    const u = { [L('vpisi', `${d}/${k}`)]: { r, h: n, p: pid, u: S.jaz, snov: snov.trim(), naloga: nal.trim() || null, opomba: op.trim() || null, zap: vp?.zap || zaporedna(Y, r, pid), ts: vp?.ts || zdaj(), sp: vp ? zdaj() : null } };
    ucenci.forEach(x => {
      const id = `${d}_${n}_${x.id}`, st = Y.odsotnosti[id], o = od[x.id];
      if (!o) { if (st) u[L('odsotnosti', id)] = null; return; }
      const m = o.v === 'Z' ? Math.min(60, Math.max(1, +o.m || 1)) : null;
      u[L('odsotnosti', id)] = st && st.v === o.v ? { ...st, m } : { s: x.id, r, d, h: n, p: pid, u: S.jaz, v: o.v, m, st: 'N' };
    });
    await zapisi(u); zapri(); obvesti(vp ? 'Sprememba ure je shranjena.' : 'Ura je vpisana.');
  };
  const st = { O: Object.values(od).filter(x => x?.v === 'O').length, Z: Object.values(od).filter(x => x?.v === 'Z').length };
  return html`<div class="ura-o"><div class="vrsta-i"><${Predmet} p=${pid}/><b>${S.predmeti[pid]?.n}</b><${Ucitelj} u=${vp?.u || nac.u}/>${vp && html`<${Znacka} v="ok">${vp.zap}. ura predmeta<//>`}${nac.nad && html`<${Znacka} v="rum">Nadomešča odsotnega učitelja<//>`}</div>
    ${moja && !zac && html`<div class="zapora"><${Ik} i="ura"/>Ura se še ni začela.</div>`}${moja && zac && html`<${Zapora}/>`}
    ${jeSkrbnik() && dan?.datum === S.dan?.datum && S.dan?.odprt && !vp && html`<${Nadomescanje} d=${d} k=${k} r=${r} nac=${nac} n=${n}/>`}
    ${uredi ? html`<div class="obr"><${Polje} n="Učna snov" napaka=${e}><${Besedilo} v=${snov} na=${x => { ss(x); se(''); }} rows="2" autofocus/><//><div class="pol2"><${Polje} n="Domača naloga"><${Vnos} v=${nal} na=${sn}/><//><${Polje} n="Opomba k uri"><${Vnos} v=${op} na=${so}/><//></div><${Gumb} mali i="carovnik" onClick=${predlagaj}>Predlagaj snov<//></div>`
      : html`<dl class="pod"><dt>Učna snov</dt><dd>${vp?.snov || 'Ura še ni vpisana.'}</dd>${vp?.naloga && html`<dt>Domača naloga</dt><dd>${vp.naloga}</dd>`}${vp?.opomba && html`<dt>Opomba k uri</dt><dd>${vp.opomba}</dd>`}</dl>`}
    <div class="med"><h3>Učenci <small>${ucenci.length - st.O} prisotnih, ${st.O} odsotnih, ${st.Z} zamud</small></h3>${uredi && html`<${Gumb} mali i="oko" onClick=${poglej} title="Simulacija pokaže, kdo je danes v razredu">Poglej po razredu<//>`}</div>
    <ul class="ucenci">${ucenci.map((u, i) => { const o = od[u.id], st1 = uredi ? o : Aod(n, u.id), pj = Aod(n - 1, u.id); return html`<li key=${u.id} class=${st1 ? 'v' + st1.v : ''}><span class="rb">${i + 1}</span><button class="pov" onClick=${() => odpriUcenca(u.id)}>${priimekIme(u)}</button>${pj?.v === 'O' && html`<span class="prej" title="Prejšnjo uro odsoten">prejšnjo uro odsoten</span>`}
      ${uredi ? html`<span class="des">${o?.v === 'Z' && html`<input class="vnos min" type="number" min="1" max="60" value=${o.m} aria-label="Minute zamude" onInput=${x => sod({ ...od, [u.id]: { ...o, m: x.target.value } })}/><small>min</small>`}<${Preklop} v=${o?.v || 'P'} na=${v => nastavi(u.id, v)} m=${[['P', 'Tu', 'p'], ['Z', 'Zamuda', 'z'], ['O', 'Odsoten', 'o']]}/><${Gumb} mali vrsta="tih" i="opomba" title="Pohvala ali opomba" aria-label="Pohvala ali opomba" onClick=${() => odpriOpombo({ r, s: u.id, d, h: n, p: pid })}/><${Gumb} mali vrsta="tih" i="zvezda" title="Vpiši oceno" aria-label="Vpiši oceno" onClick=${() => odpriVpisOcene({ r, p: pid, s: u.id })}/></span>`
        : html`<span class="des">${st1 ? html`<${Znacka} v=${st1.v === 'O' ? 'rd' : 'rum'}>${st1.v === 'O' ? 'odsoten' : `zamuda ${st1.m} min`}<//>` : vp ? html`<small class="siv">prisoten</small>` : ''}</span>`}</li>`; })}</ul>
    ${uredi && html`<div class="noga lep"><${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" i="kljuka" onClick=${shrani}>${vp ? 'Shrani spremembe' : 'Vpiši uro'}<//></div>`}</div>`;
}
function Nadomescanje({ d, k, r, nac, n }) {
  const pr = S.razredi[r]?.primarni === nac.p;
  const zas = new Set(Object.entries(S.L.nacrti[d] || {}).filter(([x]) => x !== k && x.endsWith('_u' + n)).map(([, v]) => v.u));
  const m = razvrsti(S.uporabniki, poPriimku).filter(u => !u.arhiv && (!pr || !jeBot(u))).map(u => [u.id, ime(u) + (jeBot(u) ? ' (umetni)' : '') + (zas.has(u.id) ? ', ima pouk' : '')]);
  return html`<${Polje} n="Nadomeščanje danes" pomoc=${pr ? 'Primarnega predmeta ne more prevzeti umetni učitelj.' : ''}><${Izbira} v=${nac.u} m=${m} na=${async u => { const prv = nac.nad || nac.u; await zapisi({ [L('nacrti', `${d}/${k}`)]: { ...nac, u, nad: u === prv ? null : prv } }); obvesti('Učitelj ure je zamenjan.'); }}/><//>`;
}
