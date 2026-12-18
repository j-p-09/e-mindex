import { html, useState, Ik, Gumb, Polje, Vnos, Besedilo, Glava, Izbira, Zavihki, Preklop, Prazno, Znacka, Ucitelj, GumbPdf, odpri, zapri, obvesti, potrdi, jeSkrbnik, smem, Zapora, razrednikOd, mojiRazredi } from '../ui.js';
import { S, P, L, zapisi, zdaj, noviId } from '../baza.js';
import { ucenciRazreda, priimekIme, ime, razvrsti, razrediPo, dat, vrsteUkrepov, pragi, stanjeUre } from '../domena.js';
import { odpriUcenca } from './ucenec.js';

/** Ucenci, ki so presegli prag neopravicenih ur in za ta prag se nimajo ukrepa. */
export function predlogiPragov(r) {
  const n = {}; Object.values(S.L.odsotnosti).forEach(o => { if (o.r === r && o.st === 'X' && o.v === 'O') n[o.s] = (n[o.s] || 0) + 1; });
  const v = []; for (const s in n) { const p = pragi(S.nastavitve).filter(([h]) => n[s] >= h).pop(); if (p && S.ucenci[s] && !Object.values(S.L.ukrepi).some(u => u.s === s && u.prag >= p[0] && u.st !== 'predlog')) v.push({ s, r, ur: n[s], prag: p[0], vrsta: p[1], razlog: `Neopravičena odsotnost v obsegu ${n[s]} ur.` }); }
  return v;
}
export const odpriOpombo = x => odpri(html`<${Opomba} ...${x}/>`, { n: 'Pohvala ali opomba', sirina: 500 });
function Opomba({ r, s: s0, d, h, p }) {
  const [t, st] = useState('O'), [b, sb] = useState(''), [s, ss] = useState(s0 || '');
  const shrani = async () => { if (!smem()) return obvesti('Šolski dan ni odprt ali nisi na delu.', 'napaka'); await zapisi({ [L('opombe', noviId())]: { s, r, d: d || S.dan.datum, h: h || stanjeUre(S.dan, zdaj()).st || null, p: p || null, u: S.jaz, t, b: b.trim(), ts: zdaj() } }); zapri(); obvesti(t === 'P' ? 'Pohvala je vpisana.' : 'Opomba je vpisana.'); };
  return html`<div class="kup">${s0 ? html`<b>${ime(S.ucenci[s])}</b>` : html`<${Polje} n="Učenec"><${Izbira} v=${s} na=${ss} prazno="Izberi učenca" m=${ucenciRazreda(S, r).map(u => [u.id, priimekIme(u)])}/><//>`}<${Preklop} v=${t} na=${st} m=${[['P', 'Pohvala', 'p'], ['O', 'Opomba', 'o']]}/><${Polje} n="Vpis"><${Besedilo} v=${b} na=${sb}/><//><div class="noga"><${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" disabled=${!b.trim() || !s} onClick=${shrani}>${t === 'P' ? 'Vpiši pohvalo' : 'Vpiši opombo'}<//></div></div>`;
}
function Ukrep({ r, zac = {}, id }) {
  const V = vrsteUkrepov(S.nastavitve), izda = jeSkrbnik() || S.razredi[r].razrednik === S.jaz;
  const [s, ss] = useState(zac.s || ''), [v, sv] = useState(zac.vrsta || V[0]), [raz, sr] = useState(zac.razlog || ''), [dg, sd] = useState(zac.dogovor || '');
  const shrani = async () => {
    if (!smem()) return obvesti('Šolski dan ni odprt ali nisi na delu.', 'napaka');
    const st = izda ? 'izdan' : 'predlog', n = Math.max(0, ...Object.values(S.L.ukrepi).map(u => u.zst || 0)) + 1;
    const o = { s, r, d: zac.d || S.dan.datum, vrsta: v, razlog: raz.trim(), dogovor: dg.trim() || null, u: zac.u || S.jaz, st, prag: zac.prag || null, ts: zdaj(), bot: zac.bot || null, ...(izda ? { iz: S.jaz, di: S.dan.datum, zst: n, stev: `${n}/${S.L.sl}` } : {}) };
    await zapisi({ [L('ukrepi', id || noviId())]: o }); zapri(); obvesti(izda ? 'Ukrep je izdan. PDF je na voljo na seznamu.' : 'Predlog je poslan razredniku.');
  };
  return html`<div class="kup">${zac.ur && html`<div class="zapora"><${Ik} i="opozorilo"/>Učenec ima ${zac.ur} neopravičenih ur, prag za ta ukrep je ${zac.prag}.</div>`}<${Polje} n="Učenec"><${Izbira} v=${s} na=${ss} disabled=${!!zac.s} prazno="Izberi učenca" m=${ucenciRazreda(S, r).map(u => [u.id, priimekIme(u)])}/><//><${Polje} n="Ukrep"><${Izbira} v=${v} na=${sv} m=${[...new Set([...V, v])].map(x => [x, x])}/><//><${Polje} n="Razlog" pomoc="Opiši dejanje, ne učenca. Besedilo se izpiše v PDF."><${Besedilo} v=${raz} na=${sr} rows="4"/><//><${Polje} n="Dogovor in pomoč učencu"><${Besedilo} v=${dg} na=${sd} rows="2"/><//><div class="noga"><${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" disabled=${!s || !raz.trim()} onClick=${shrani}>${izda ? 'Izdaj ukrep' : 'Predlagaj ukrep'}<//></div></div>`;
}
export function Ukrepi() {
  const Y = P(), rOd = razrednikOd(), dost = razvrsti(S.razredi, razrediPo).filter(r => jeSkrbnik() || mojiRazredi().includes(r.id)), [r0, sr] = useState(rOd[0] || dost[0]?.id), r = S.razredi[r0] ? r0 : dost[0]?.id, [z, sz] = useState('ukrepi');
  if (!r) return html`<${Glava} n="Pohvale in ukrepi"/><${Prazno} i="ukrepi" n="Ni razreda za prikaz"/>`;
  const raznik = rOd.includes(r) || jeSkrbnik(), K = razvrsti(Y.ukrepi, (a, b) => b.ts - a.ts).filter(u => u.r === r), izd = K.filter(u => u.st === 'izdan'), pre = K.filter(u => u.st === 'predlog'), pg = S.arhiv ? [] : predlogiPragov(r), M = razvrsti(Y.opombe, (a, b) => b.ts - a.ts).filter(o => o.r === r);
  const novUkrep = (zac, id) => odpri(html`<${Ukrep} r=${r} zac=${zac} id=${id}/>`, { n: raznik ? 'Izdaja ukrepa' : 'Predlog ukrepa', sirina: 560, trdo: true });
  const zavrni = async u => { if (await potrdi('Zavrni predlog', `Predlog za učenca ${ime(S.ucenci[u.s])} bo zavrnjen.`, 'Zavrni predlog')) await zapisi({ [L('ukrepi', u.id + '/st')]: 'zavrnjen' }); };
  const brisi = async o => { if (await potrdi('Izbriši vpis', 'Vpis bo trajno izbrisan.', 'Izbriši vpis', true)) { await zapisi({ [L('opombe', o.id)]: null }); obvesti('Vpis je izbrisan.'); } };
  const uc = s => html`<button class="pov" onClick=${() => odpriUcenca(s)}>${ime(S.ucenci[s])}</button>`;
  return html`<${Glava} n="Pohvale in ukrepi"><${GumbPdf} f=${m => m.vedenjeR(r)}>PDF razreda<//><${Gumb} i="plus" disabled=${!smem()} onClick=${() => odpriOpombo({ r })}>Pohvala ali opomba<//><${Gumb} vrsta="glavni" i="ukrepi" disabled=${!smem()} onClick=${() => novUkrep({})}>${raznik ? 'Izdaj ukrep' : 'Predlagaj ukrep'}<//><//>
    <div class="orodja"><${Izbira} aria-label="Razred" v=${r} na=${sr} m=${dost.map(x => [x.id, x.ime])}/></div><${Zapora}/>
    <${Zavihki} v=${z} na=${sz} m=${[['ukrepi', 'Izdani ukrepi', izd.length], raznik && ['predlogi', 'Predlogi', pre.length + pg.length], ['opombe', 'Pohvale in opombe', M.length]]}/>
    ${z === 'ukrepi' && (izd.length ? html`<div class="drsnik"><table class="tab"><thead><tr><th>Učenec</th><th>Ukrep</th><th>Razlog</th><th>Datum</th><th>Izdal</th><th></th></tr></thead><tbody>${izd.map(u => html`<tr key=${u.id}><th>${uc(u.s)}</th><td><b>${u.vrsta}</b></td><td class="dolg">${u.razlog}</td><td>${dat(u.di)}</td><td><${Ucitelj} u=${u.iz}/></td><td class="d"><${GumbPdf} mali f=${m => m.ukrep(u)}/></td></tr>`)}</tbody></table></div>` : html`<${Prazno} i="ukrepi" n="Ni izdanih ukrepov">${raznik ? 'Ukrep izdaš z gumbom zgoraj ali iz predloga.' : ''}<//>`)}
    ${z === 'predlogi' && (pre.length + pg.length ? html`<ul class="vpisi">${pg.map(u => html`<li key=${u.s}><${Ik} i="opozorilo"/><div><p>${uc(u.s)}: <b>${u.vrsta}</b></p><p>${u.razlog}</p><small>Predlaga sistem zaradi praga ${u.prag} neopravičenih ur</small></div><${Gumb} mali vrsta="glavni" disabled=${!smem()} onClick=${() => novUkrep(u)}>Izdaj<//></li>`)}${pre.map(u => html`<li key=${u.id}><${Ik} i="ukrepi"/><div><p>${uc(u.s)}: <b>${u.vrsta}</b></p><p>${u.razlog}</p><small>${dat(u.d)}, predlaga <${Ucitelj} u=${u.u}/></small></div><${Gumb} mali disabled=${!smem()} onClick=${() => zavrni(u)}>Zavrni<//><${Gumb} mali vrsta="glavni" disabled=${!smem()} onClick=${() => novUkrep(u, u.id)}>Izdaj<//></li>`)}</ul>` : html`<${Prazno} i="kljuka" n="Ni odprtih predlogov">Sem pridejo predlogi učiteljev in opozorila o preseženih neopravičenih urah.<//>`)}
    ${z === 'opombe' && (M.length ? html`<ul class="vpisi">${M.map(o => html`<li key=${o.id} class=${o.t}><${Ik} i=${o.t === 'P' ? 'pohvala' : 'opomba'}/><div><p>${uc(o.s)}</p><p>${o.b}</p><small>${dat(o.d)}${o.h ? `, ${o.h}. ura` : ''}, ${S.predmeti[o.p]?.n || 'splošno'}, <${Ucitelj} u=${o.u}/></small></div>${o.u === S.jaz && smem() && html`<${Gumb} mali vrsta="tih" i="smeti" aria-label="Izbriši vpis" onClick=${() => brisi(o)}/>`}</li>`)}</ul>` : html`<${Prazno} i="opomba" n="Ni pohval in opomb"/>`)}`;
}
