import { html, useState, Ik, Gumb, Polje, Vnos, Glava, Preklop, Izbira, Prazno, Znacka, Ocena, Ucitelj, Predmet, GumbPdf, odpri, zapri, obvesti, potrdi, napaka, jeSkrbnik, smem, Zapora, razrednikOd, mojiRazredi } from '../ui.js';
import { S, P, L, zapisi, zdaj, noviId, useStanje } from '../baza.js';
import { ucenciRazreda, priimekIme, ime, razrediPo, razvrsti, povp, dec, dat, VRSTE, OPISNE, obdobje, stanjeUre, jeBot, nakljucje, mmss } from '../domena.js';
import { zadolzitve } from '../motor.js';
import { opisOcene } from '../vsebine.js';
import { odpriUcenca } from './ucenec.js';

const ucim = (r, p) => S.razredi[r]?.predmeti?.[p]?.u === S.jaz;
export function vpisiOceno({ r, s, p, v, t, o }) {
  const id = noviId(), d = S.dan.datum, h = stanjeUre(S.dan, zdaj());
  return { [L('ocene', id)]: { r, s, p, u: S.jaz, v: +v, t, o: o?.trim() || null, d, h: h.st || null, ob: obdobje(d, S.nastavitve.konecObd), ts: zdaj() }, ...zadolzitve(r, s, p, +v, id) };
}
export const odpriVpisOcene = x => odpri(html`<${VpisOcene} ...${x}/>`, { n: 'Vpis ocene', sirina: 480 });
const Stevke = ({ v, na }) => html`<div class="stevke" role="group" aria-label="Ocena">${[1, 2, 3, 4, 5].map(x => html`<button type="button" key=${x} aria-pressed=${x === v} onClick=${() => na(x)} title=${OPISNE[x]}>${x}</button>`)}</div>`;
function VpisOcene({ r, p, s, o: st, id }) {
  const [v, sv] = useState(st?.v || 0), [t, stt] = useState(st?.t || 'U'), [o, so] = useState(st?.o || ''), u = S.ucenci[s], prim = S.razredi[r].primarni === p;
  const nb = prim && !st ? Object.values(S.razredi[r].predmeti).filter(x => jeBot(S.uporabniki[x.u])).length : 0;
  const shrani = async () => {
    if (!smem() || !ucim(r, p)) return obvesti('Oceno vpiše učitelj predmeta med odprtim šolskim dnem.', 'napaka');
    if (st) await zapisi({ [L('ocene', id)]: { ...st, v, t, o: o.trim() || null, sp: zdaj(), prej: st.v !== v ? st.v : st.prej || null } }); else await zapisi(vpisiOceno({ r, s, p, v, t, o }));
    zapri(); obvesti(st ? 'Ocena je popravljena.' : nb ? `Ocena je vpisana. V roku ene šolske ure jih vpiše še ${nb} umetnih učiteljev.` : 'Ocena je vpisana.');
  };
  return html`<div class="kup"><div class="vrsta-i"><${Predmet} p=${p}/><b>${ime(u)}</b><span class="siv">${S.razredi[r].ime}</span></div><${Stevke} v=${v} na=${sv}/><${Polje} n="Način ocenjevanja"><${Preklop} v=${t} na=${stt} m=${Object.entries(VRSTE)}/><//>
    <${Polje} n="Opis"><${Vnos} v=${o} na=${so} placeholder="Kaj je bilo ocenjeno"/><//>${nb > 0 && html`<p class="siv">To je primarni predmet razreda, zato bo ocena sprožila vpise pri umetnih učiteljih (${nb}).</p>`}
    <div class="noga"><${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" disabled=${!v} onClick=${shrani}>${st ? 'Shrani popravek' : 'Vpiši oceno'}<//></div></div>`;
}
export function odpriOceno(id) {
  const o = P().ocene[id], moja = o.u === S.jaz && smem() && ucim(o.r, o.p);
  const brisi = async () => { if (!await potrdi('Izbriši oceno', `Ocena ${o.v} za učenca ${ime(S.ucenci[o.s])} bo trajno izbrisana.`, 'Izbriši oceno', true)) return; const u = { [L('ocene', id)]: null }; for (const k in S.L.naloge) if (S.L.naloge[k].povod === id) u[L('naloge', k)] = null; await zapisi(u); zapri(); obvesti('Ocena je izbrisana.'); };
  odpri(html`<div class="kup"><div class="vrsta-i"><span class=${'oc velika oc-' + o.t}>${o.v}</span><div><b>${ime(S.ucenci[o.s])}</b><br/><span class="siv">${S.predmeti[o.p]?.n}</span></div></div><dl class="pod"><dt>Način</dt><dd>${VRSTE[o.t]}</dd><dt>Opis</dt><dd>${o.o || 'brez opisa'}</dd><dt>Datum</dt><dd>${dat(o.d)}${o.h ? `, ${o.h}. ura` : ''}</dd><dt>Vpisal</dt><dd><${Ucitelj} u=${o.u}/></dd>${o.prej && html`<dt>Pred popravkom</dt><dd>${o.prej}</dd>`}</dl>${moja && html`<div class="noga"><${Gumb} vrsta="nevarno" i="smeti" onClick=${brisi}>Izbriši<//><${Gumb} i="uredi" onClick=${() => { zapri(); odpri(html`<${VpisOcene} r=${o.r} p=${o.p} s=${o.s} o=${o} id=${id}/>`, { n: 'Popravi oceno', sirina: 480 }); }}>Popravi<//></div>`}</div>`, { n: 'Ocena', sirina: 460 });
}
function Skupinski({ r, p }) {
  const [t, st] = useState('P'), [o, so] = useState(''), [v, sv] = useState({}), U = ucenciRazreda(S, r), n = Object.values(v).filter(Boolean).length;
  const shrani = async () => { if (!smem()) return obvesti('Šolski dan ni odprt ali nisi na delu.', 'napaka'); const u = {}; for (const s in v) if (v[s]) Object.assign(u, vpisiOceno({ r, s, p, v: v[s], t, o })); await zapisi(u); zapri(); obvesti(`Vpisanih ocen: ${n}.`); };
  return html`<div class="kup"><div class="pol2"><${Polje} n="Način ocenjevanja"><${Preklop} v=${t} na=${st} m=${Object.entries(VRSTE)}/><//><${Polje} n="Opis"><${Vnos} v=${o} na=${so} placeholder="Na primer 2. pisno ocenjevanje"/><//></div><${Gumb} mali i="carovnik" onClick=${() => so(opisOcene(nakljucje(String(Math.random())), S.predmeti[p]?.v, t))}>Predlagaj opis<//>
    <ul class="ucenci">${U.map((u, i) => html`<li key=${u.id}><span class="rb">${i + 1}</span><span>${priimekIme(u)}</span><span class="des"><${Stevke} v=${v[u.id]} na=${x => sv({ ...v, [u.id]: v[u.id] === x ? 0 : x })}/></span></li>`)}</ul><div class="noga lep"><${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" disabled=${!n} onClick=${shrani}>Vpiši ocene (${n})<//></div></div>`;
}
export function Redovalnica() {
  const Y = P(), rOd = razrednikOd(), dost = razvrsti(S.razredi, razrediPo).filter(r => jeSkrbnik() || mojiRazredi().includes(r.id));
  const [r0, sr] = useState(dost[0]?.id), r = S.razredi[r0] ? r0 : dost[0]?.id, R = S.razredi[r];
  const vidi = R ? Object.keys(R.predmeti || {}).filter(p => ucim(r, p) || rOd.includes(r) || jeSkrbnik()).sort((a, b) => ucim(r, b) - ucim(r, a) || (b === R.primarni) - (a === R.primarni) || S.predmeti[a]?.n.localeCompare(S.predmeti[b]?.n, 'sl')) : [];
  const [p0, sp] = useState(null), p = vidi.includes(p0) ? p0 : vidi[0], [nac, sn] = useState('predmet');
  if (!R) return html`<${Glava} n="Redovalnica"/><${Prazno} i="redovalnica" n="Ni razreda za prikaz">Ko ti administrator dodeli predmet ali razredništvo, se razred pokaže tukaj.<//>`;
  const vse = rOd.includes(r) || jeSkrbnik(), U = ucenciRazreda(S, r), O = razvrsti(Y.ocene, (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.ts - b.ts).filter(o => o.r === r), lahko = ucim(r, p) && smem(), C = Object.values(Y.naloge).filter(n => n.r === r && !n.z);
  const zak = async (s, v) => { const u = { [L('zakljucne', `${s}/${p}`)]: v ? { v: +v, u: S.jaz, ts: zdaj(), d: S.dan.datum } : null }; if (v) Object.assign(u, zadolzitve(r, s, p, +v, 'zak', true)); await zapisi(u).catch(napaka); obvesti(v ? 'Zaključna ocena je vpisana.' : 'Zaključna ocena je odstranjena.'); };
  const mreza = nac === 'razred' && vse;
  return html`<${Glava} n="Redovalnica"><${GumbPdf} f=${m => mreza ? m.redovalnicaRazreda(r) : m.redovalnicaPredmet(r, p)} disabled=${!p}/>${ucim(r, p) && !mreza && html`<${Gumb} i="osebe" vrsta="glavni" disabled=${!lahko} onClick=${() => odpri(html`<${Skupinski} r=${r} p=${p}/>`, { n: `${R.ime}, ${S.predmeti[p].n}`, sirina: 720, trdo: true })}>Vpiši ocene razredu<//>`}<//>
    <div class="orodja"><${Izbira} aria-label="Razred" v=${r} na=${sr} m=${dost.map(x => [x.id, x.ime])}/>${!mreza && html`<${Izbira} aria-label="Predmet" v=${p} na=${sp} m=${vidi.map(x => [x, S.predmeti[x]?.n + (x === R.primarni ? ' (primarni)' : '')])}/>`}${vse && html`<${Preklop} v=${nac} na=${sn} m=${[['predmet', 'Predmet'], ['razred', 'Ves razred']]}/>`}<span class="razpni"></span><span class="leg-o"><i class="oc oc-P">4</i>pisno <i class="oc oc-U">4</i>ustno <i class="oc oc-D">4</i>drugo</span></div>
    ${ucim(r, p) && html`<${Zapora}/>`}
    ${!p ? html`<${Prazno} n="Razred nima predmetov"/>` : !U.length ? html`<${Prazno} i="osebe" n="V razredu ni učencev">Doda jih administrator.<//>` : mreza ? html`<div class="drsnik"><table class="tab gosta"><thead><tr><th>Učenec</th>${vidi.map(x => html`<th title=${S.predmeti[x]?.n}>${S.predmeti[x]?.k}${x === R.primarni ? html`<span class="prim" title="Primarni predmet"></span>` : ''}</th>`)}<th class="d">Povprečje</th></tr></thead><tbody>${U.map(u => { const a = O.filter(o => o.s === u.id); return html`<tr key=${u.id}><th><button class="pov" onClick=${() => odpriUcenca(u.id)}>${priimekIme(u)}</button></th>${vidi.map(x => { const c = C.find(n => n.s === u.id && n.p === x); return html`<td><span class="ocs">${a.filter(o => o.p === x).map(o => html`<${Ocena} key=${o.id} o=${o} onClick=${() => odpriOceno(o.id)}/>`)}${c && html`<span class="oc caka" title="Umetni učitelj bo oceno vpisal v roku ene šolske ure">…</span>`}${Y.zakljucne[u.id]?.[x] && html`<b class="zak">${Y.zakljucne[u.id][x].v}</b>`}</span></td>`; })}<td class="d"><b>${dec(povp(a.map(o => o.v)))}</b></td></tr>`; })}</tbody></table></div>`
      : html`<p class="siv uci">Uči <${Ucitelj} u=${R.predmeti[p].u}/></p><div class="drsnik"><table class="tab"><thead><tr><th>Učenec</th><th>1. ocenjevalno obdobje</th><th>2. ocenjevalno obdobje</th><th class="d">Povprečje</th><th class="d">Zaključeno</th></tr></thead><tbody>${U.map(u => { const a = O.filter(o => o.s === u.id && o.p === p), z = Y.zakljucne[u.id]?.[p], c = C.find(n => n.s === u.id && n.p === p), ob = obdobje(S.dan?.datum || S.nastavitve.zacetek, S.nastavitve.konecObd); return html`<tr key=${u.id}><th><button class="pov" onClick=${() => odpriUcenca(u.id)}>${priimekIme(u)}</button></th>${[1, 2].map(k => html`<td><span class="ocs">${a.filter(o => o.ob === k).map(o => html`<${Ocena} key=${o.id} o=${o} onClick=${() => odpriOceno(o.id)}/>`)}${c && k === ob && html`<span class="oc caka" title="Ocena bo vpisana v roku ene šolske ure">…</span>`}${lahko && k === ob && html`<button class="oc dodaj" aria-label=${`Dodaj oceno, ${ime(u)}`} onClick=${() => odpriVpisOcene({ r, p, s: u.id })}><${Ik} i="plus" v=${15}/></button>`}</span></td>`)}<td class="d"><b>${dec(povp(a.map(o => o.v)))}</b></td><td class="d">${lahko ? html`<${Izbira} aria-label=${`Zaključna ocena, ${ime(u)}`} v=${z?.v} prazno="" na=${v => zak(u.id, v)} m=${[5, 4, 3, 2, 1].map(v => [v, v])}/>` : z ? html`<b class="zak">${z.v}</b>` : ''}</td></tr>`; })}</tbody></table></div>`}`;
}
