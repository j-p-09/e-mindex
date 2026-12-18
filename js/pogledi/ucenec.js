import { html, useState, Ik, Gumb, Zavihki, Prazno, Znacka, Ocena, Predmet, Ucitelj, GumbPdf, odpri, razrednikOd, jeSkrbnik } from '../ui.js';
import { S, P, useStanje } from '../baza.js';
import { ime, dat, povp, dec, razvrsti, letoP } from '../domena.js';
import { odpriOceno } from './redovalnica.js';

export const odpriUcenca = s => odpri(html`<${Ucenec} s=${s}/>`, { n: ime(S.ucenci[s]), stran: true });
export const ZnOds = ({ o }) => html`<${Znacka} v=${{ O: 'ok', X: 'rd', N: 'rum' }[o.st]}>${{ O: 'opravičeno', X: 'neopravičeno', N: 'čaka' }[o.st]}<//>`;
function Ucenec({ s }) {
  useStanje(); const [z, sz] = useState('ocene'), u = S.ucenci[s], Y = P(), R = S.razredi[u?.r]; if (!u || !R) return html`<${Prazno} n="Učenca ni več v evidenci"/>`;
  const vse = jeSkrbnik() || razrednikOd().includes(u.r), moj = p => vse || R.predmeti?.[p]?.u === S.jaz;
  const O = razvrsti(Y.ocene, (a, b) => a.ts - b.ts).filter(o => o.s === s && moj(o.p)), A = razvrsti(Y.odsotnosti, (a, b) => a.d + a.h > b.d + b.h ? -1 : 1).filter(o => o.s === s), M = razvrsti(Y.opombe, (a, b) => b.ts - a.ts).filter(o => o.s === s), K = razvrsti(Y.ukrepi, (a, b) => b.ts - a.ts).filter(o => o.s === s && o.st === 'izdan');
  const n = k => A.filter(a => a.v === 'O' && a.st === k).length;
  return html`<div class="kup"><dl class="pod vod"><dt>Razred</dt><dd>${R.ime}</dd><dt>Razrednik</dt><dd><${Ucitelj} u=${R.razrednik}/></dd><dt>Rojen/-a</dt><dd>${dat(u.rojen) || 'ni podatka'}</dd><dt>Skrbnik</dt><dd>${u.skrbnik || 'ni podatka'}</dd></dl>
    ${vse && html`<div class="orodja"><${GumbPdf} f=${m => m.obvestilo(s)}>Obvestilo o ocenah<//><${GumbPdf} f=${m => m.odsotnostiUcenca(s)}>Izpis izostankov<//></div>`}
    <${Zavihki} v=${z} na=${sz} m=${[['ocene', 'Ocene'], ['ods', 'Izostanki', A.length], ['ved', 'Pohvale in opombe', M.length], ['ukr', 'Ukrepi', K.length]]}/>
    ${z === 'ocene' && html`<table class="tab"><tbody>${Object.keys(R.predmeti || {}).filter(moj).map(p => { const a = O.filter(o => o.p === p); return html`<tr key=${p}><th>${S.predmeti[p]?.n}</th><td><span class="ocs">${a.map(o => html`<${Ocena} o=${o} onClick=${() => odpriOceno(o.id)}/>`)}</span></td><td class="d">${dec(povp(a.map(o => o.v)))}</td><td class="d">${Y.zakljucne[s]?.[p] ? html`<b class="zak">${Y.zakljucne[s][p].v}</b>` : ''}</td></tr>`; })}</tbody></table>`}
    ${z === 'ods' && html`<p>Opravičenih <b>${n('O')}</b>, neopravičenih <b>${n('X')}</b>, čaka <b>${n('N')}</b>.</p>${A.length ? html`<table class="tab"><tbody>${A.map(o => html`<tr key=${o.id}><td>${dat(o.d)}</td><td>${o.h}. ura</td><td><${Predmet} p=${o.p}/></td><td>${o.v === 'Z' ? `zamuda ${o.m} min` : 'odsotnost'}</td><td class="d"><${ZnOds} o=${o}/></td></tr>`)}</tbody></table>` : html`<${Prazno} i="kljuka" n="Brez izostankov"/>`}`}
    ${z === 'ved' && (M.length ? html`<ul class="vpisi">${M.map(o => html`<li key=${o.id} class=${o.t}><${Ik} i=${o.t === 'P' ? 'pohvala' : 'opomba'}/><div><p>${o.b}</p><small>${dat(o.d)}, ${S.predmeti[o.p]?.n || 'splošno'}, <${Ucitelj} u=${o.u}/></small></div></li>`)}</ul>` : html`<${Prazno} i="opomba" n="Ni pohval in opomb"/>`)}
    ${z === 'ukr' && (K.length ? html`<ul class="vpisi">${K.map(o => html`<li key=${o.id}><${Ik} i="ukrepi"/><div><p><b>${o.vrsta}</b></p><p>${o.razlog}</p><small>${dat(o.di || o.d)}, izdal <${Ucitelj} u=${o.iz}/></small></div></li>`)}</ul>` : html`<${Prazno} i="kljuka" n="Ni izdanih ukrepov"/>`)}</div>`;
}
