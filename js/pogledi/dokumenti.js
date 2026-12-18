import { html, useState, Ik, Polje, Vnos, Glava, Izbira, Prazno, GumbPdf, jeSkrbnik, mojiRazredi, razrednikOd } from '../ui.js';
import { S, P } from '../baza.js';
import { razvrsti, razrediPo, ucenciRazreda, priimekIme, ime, poPriimku, ponedeljek, dodaj } from '../domena.js';

const Vrstica = ({ n, o, f, d }) => html`<li><${Ik} i="dokumenti" v=${22}/><div><b>${n}</b><small>${o}</small></div><${GumbPdf} f=${f} disabled=${d}>Pripravi<//></li>`;
export function Dokumenti() {
  const dost = razvrsti(S.razredi, razrediPo).filter(r => jeSkrbnik() || mojiRazredi().includes(r.id)), zad = S.dan?.datum || S.nastavitve.zacetek;
  const [r0, sr] = useState(razrednikOd()[0] || dost[0]?.id), r = S.razredi[r0] ? r0 : dost[0]?.id, [s0, ss] = useState(''), [p0, sp] = useState(''), [od, so] = useState(ponedeljek(zad)), [doo, sd] = useState(zad), [u, su] = useState(S.jaz);
  if (!r) return html`<${Glava} n="Dokumenti PDF"/><${Prazno} i="dokumenti" n="Ni razreda za izpis"/>`;
  const vse = jeSkrbnik() || razrednikOd().includes(r), U = ucenciRazreda(S, r), s = U.find(x => x.id === s0)?.id || U[0]?.id, pp = Object.keys(S.razredi[r].predmeti || {}).filter(p => vse || S.razredi[r].predmeti[p].u === S.jaz), p = pp.includes(p0) ? p0 : pp[0];
  const ljudje = razvrsti(S.uporabniki, poPriimku).filter(x => !x.arhiv && (jeSkrbnik() || x.id === S.jaz));
  return html`<${Glava} n="Dokumenti PDF" pod="Besedilo v dokumentih je zapisano brez šumnikov."/>
    <div class="orodja"><${Polje} n="Razred"><${Izbira} v=${r} na=${sr} m=${dost.map(x => [x.id, x.ime])}/><//></div>
    <div class="mreza"><section class="list"><h2>Dnevnik</h2><div class="pol2"><${Polje} n="Od"><${Vnos} type="date" v=${od} na=${so}/><//><${Polje} n="Do"><${Vnos} type="date" v=${doo} na=${sd}/><//></div><ul class="doki"><${Vrstica} n="Dnevnik dela" o="Ure, snov, odsotni in učitelji po dnevih" f=${m => m.dnevnik(r, od, doo)} d=${!od || !doo}/><${Vrstica} n="Urnik razreda" o="Ležeča stran A4" f=${m => m.urnik('razred', r)}/><${Vrstica} n="Seznam učencev" o="Osnovni podatki razreda" f=${m => m.seznam(r)}/></ul></section>
      <section class="list"><h2>Ocene</h2><${Polje} n="Predmet"><${Izbira} v=${p} na=${sp} m=${pp.map(x => [x, S.predmeti[x]?.n])}/><//><ul class="doki"><${Vrstica} n="Redovalnica predmeta" o="Ocene, povprečja in porazdelitev" f=${m => m.redovalnicaPredmet(r, p)} d=${!p}/>${vse && html`<${Vrstica} n="Redovalnica razreda" o="Vsi predmeti na ležeči strani" f=${m => m.redovalnicaRazreda(r)}/><${Vrstica} n="Obvestila za ves razred" o="Vsak učenec na svoji strani" f=${m => m.obvestilaRazreda(r)} d=${!U.length}/>`}</ul></section>
      ${vse && html`<section class="list"><h2>Učenec</h2><${Polje} n="Učenec"><${Izbira} v=${s} na=${ss} m=${U.map(x => [x.id, priimekIme(x)])}/><//><ul class="doki"><${Vrstica} n="Obvestilo o ocenah in prisotnosti" o="Za govorilne ure ali starše" f=${m => m.obvestilo(s)} d=${!s}/><${Vrstica} n="Izostanki učenca" o="Vsaka ura s stanjem in razlogom" f=${m => m.odsotnostiUcenca(s)} d=${!s}/></ul></section>
      <section class="list"><h2>Izostanki in vedenje</h2><ul class="doki"><${Vrstica} n="Izostanki razreda" o="Opravičene, neopravičene in čakajoče ure" f=${m => m.odsotnosti(r)}/><${Vrstica} n="Pohvale, opombe in ukrepi" o="Posamezen ukrep natisneš v Pohvalah in ukrepih" f=${m => m.vedenjeR(r)}/></ul></section>`}
      <section class="list"><h2>Učitelj</h2><${Polje} n="Učitelj"><${Izbira} v=${u} na=${su} m=${ljudje.map(x => [x.id, ime(x) + (x.tip === 'bot' ? ' (umetni)' : '')])}/><//><ul class="doki"><${Vrstica} n="Urnik učitelja" o="Ležeča stran A4" f=${m => m.urnik('ucitelj', u)}/><${Vrstica} n="Evidenca delovnega časa" o="Prihodi in odhodi" f=${m => m.delovniCas(u)}/></ul></section></div>`;
}
