import { html, Ik, Gumb, Glava, Prazno, Znacka, Predmet, Ucitelj, odpri, jaz, jeSkrbnik, naDelu, razrednikOd, mojiRazredi } from '../ui.js';
import { S, L, zdaj } from '../baza.js';
import { stanjeUre, izvedena, dat, datL, ime, razvrsti, mmss, jeBot, ponedeljek, dodaj } from '../domena.js';
import { odpriUro } from './ura.js';
import { odpriUcenca } from './ucenec.js';
import { predlogiPragov } from './ukrepi.js';
import { koraki } from './admin.js';

export function nevpisane(uid) {
  const v = [], t = zdaj();
  for (const d of Object.keys(S.dnevi).sort()) for (const [k, c] of Object.entries(S.L.nacrti[d] || {})) {
    if (c.u !== uid || S.L.vpisi[d]?.[k]) continue; const i = k.lastIndexOf('_u'), n = +k.slice(i + 2);
    if (S.dnevi[d].zacetek && izvedena(S.dnevi[d], n, t)) v.push({ d, r: k.slice(0, i), n, ...c });
  }
  return v.sort((a, b) => a.d + a.n < b.d + b.n ? -1 : 1);
}
export function cakajoce() {
  const m = razrednikOd();
  return { dnevnik: nevpisane(S.jaz).length, odsotnosti: new Set(Object.values(S.L.odsotnosti).filter(o => o.st === 'N' && m.includes(o.r)).map(o => o.s)).size, ukrepi: Object.values(S.L.ukrepi).filter(u => u.st === 'predlog' && m.includes(u.r)).length + m.reduce((a, r) => a + predlogiPragov(r).length, 0) };
}

function Danes() {
  const d = S.dan, t = zdaj(), u = stanjeUre(d, t);
  if (!d?.odprt) return html`<section class="list"><h2>Današnji urnik</h2><${Prazno} i="prihod" n=${d ? 'Dan je zaključen' : 'Prvi dan še ni odprt'}>Klikni Prihod na delo zgoraj. ${d ? 'Odprl se bo naslednji šolski dan.' : 'Odprl se bo prvi šolski dan v januarju 2010.'}<//></section>`;
  const c = Object.entries(S.L.nacrti[d.datum] || {}).filter(([, x]) => x.u === S.jaz).map(([k, x]) => { const i = k.lastIndexOf('_u'); return { r: k.slice(0, i), n: +k.slice(i + 2), k, ...x }; }).sort((a, b) => a.n - b.n);
  return html`<section class="list"><h2>Današnji urnik</h2>${!c.length ? html`<${Prazno} i="dnevnik" n="Danes nimaš pouka">${jeSkrbnik() ? 'Ure dodeliš v Administraciji, pod Razredi in Urniki.' : 'Ure ti dodeli administrator.'}<//>` : html`<ul class="ure">${c.map(x => { const vp = S.L.vpisi[d.datum]?.[x.k], z = u.st === x.n && u.tip === 'ura', zac = izvedena(d, x.n, t); return html`<li key=${x.k} class=${z ? 'zdaj' : ''}><b class="nu">${x.n}.</b><${Predmet} p=${x.p}/><span class="u-o"><b>${S.razredi[x.r]?.ime}</b><small>${vp ? vp.snov : z ? 'Ura poteka' : zac ? 'Ura še ni vpisana' : 'Še ni na vrsti'}</small></span><${Gumb} mali vrsta=${zac && !vp ? 'glavni' : ''} i=${vp ? 'uredi' : 'dnevnik'} disabled=${!zac} onClick=${() => odpriUro(d.datum, x.r, x.n)}>${vp ? 'Odpri' : 'Vpiši uro'}<//></li>`; })}</ul>`}</section>`;
}
function Naloge() {
  const nv = nevpisane(S.jaz), c = cakajoce(), n = [];
  if (nv.length) n.push(html`<li><${Ik} i="opozorilo"/><span><b>Nevpisane ure: ${nv.length}</b><small>${nv.slice(0, 3).map(x => `${dat(x.d)}, ${x.n}. ura ${S.razredi[x.r]?.ime}`).join('; ')}</small></span><${Gumb} mali onClick=${() => odpriUro(nv[0].d, nv[0].r, nv[0].n)}>Vpiši prvo<//></li>`);
  if (c.odsotnosti) n.push(html`<li><${Ik} i="odsotnosti"/><span><b>Učenci z neurejenimi izostanki: ${c.odsotnosti}</b><small>Opravičuje samo razrednik.</small></span><a class="g mali" href="#/odsotnosti">Uredi</a></li>`);
  if (c.ukrepi) n.push(html`<li><${Ik} i="ukrepi"/><span><b>Predlogi ukrepov: ${c.ukrepi}</b><small>Potrdi ali zavrni predloge.</small></span><a class="g mali" href="#/ukrepi">Preglej</a></li>`);
  const dn = S.dan?.datum, oc = dn && razvrsti(S.L.ocenjevanja, (a, b) => a.d < b.d ? -1 : 1).filter(o => o.d >= dn && mojiRazredi().includes(o.r)).slice(0, 3) || [];
  oc.forEach(o => n.push(html`<li><${Ik} i="ocenjevanja"/><span><b>${S.predmeti[o.p]?.n}, ${S.razredi[o.r]?.ime}</b><small>Ocenjevanje ${datL(o.d)}${o.o ? ': ' + o.o : ''}</small></span></li>`));
  return html`<section class="list"><h2>Čaka nate</h2>${n.length ? html`<ul class="opravki">${n}</ul>` : html`<${Prazno} i="kljuka" n="Vse je urejeno">Novi opravki se pokažejo tukaj.<//>`}</section>`;
}
function Dogajanje() {
  const mr = jeSkrbnik() ? Object.keys(S.razredi) : mojiRazredi(), v = [];
  Object.values(S.L.ocene).forEach(o => mr.includes(o.r) && v.push({ ts: o.ts, u: o.u, s: o.s, b: html`${S.predmeti[o.p]?.n}, ocena <b>${o.v}</b>` }));
  Object.values(S.L.opombe).forEach(o => mr.includes(o.r) && v.push({ ts: o.ts, u: o.u, s: o.s, b: o.b }));
  const dz = Object.keys(S.L.vpisi).sort().pop(); Object.values(S.L.vpisi[dz] || {}).forEach(o => mr.includes(o.r) && v.push({ ts: o.ts, u: o.u, b: html`${S.razredi[o.r]?.ime}, ${o.h}. ura: ${o.snov}` }));
  v.sort((a, b) => b.ts - a.ts);
  return html`<section class="list siroko"><h2>Zadnji vpisi</h2>${v.length ? html`<ul class="dog">${v.slice(0, 12).map(x => html`<li><${Ucitelj} u=${x.u}/><span>${x.s && html`<button class="pov" onClick=${() => odpriUcenca(x.s)}>${ime(S.ucenci[x.s])}</button> `}${x.b}</span></li>`)}</ul>` : html`<${Prazno} n="Vpisov še ni">Ko se začne prva ura, se tu zvrstijo vpisi vseh učiteljev.<//>`}</section>`;
}
export function Domov() {
  const k = jeSkrbnik() ? koraki() : [], ost = k.filter(x => !x.ok);
  return html`<${Glava} n=${`Pozdravljeni, ${jaz().ime}`} />
    ${ost.length > 0 && html`<section class="list poudarek"><h2>Postavitev šole: ${k.length - ost.length} od ${k.length}</h2><p>Naslednji korak: ${ost[0].n}.</p><a class="g glavni" href=${'#/admin/' + ost[0].z}><span>${ost[0].g}</span></a></section>`}
    <div class="mreza"><${Danes}/><${Naloge}/><${Dogajanje}/></div>`;
}
