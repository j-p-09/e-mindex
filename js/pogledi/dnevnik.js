import { html, useState, Ik, Gumb, Glava, Preklop, Izbira, Prazno, Znacka, GumbPdf, Vnos, jeSkrbnik, mojiRazredi } from '../ui.js';
import { S, P, zdaj } from '../baza.js';
import { ponedeljek, dodaj, dat, datK, DNEVI, izvedena, razrediPo, razvrsti, ime, prost, stanjeUre, solskoLeto } from '../domena.js';
import { odpriUro } from './ura.js';

const velika = s => s[0].toUpperCase() + s.slice(1);
export function Dnevnik() {
  const Y = P(), vsiD = Object.keys(S.dnevi).filter(d => solskoLeto(d) === Y.sl).sort(), zad = vsiD[vsiD.length - 1] || S.nastavitve.zacetek;
  const raz = razvrsti(S.razredi, razrediPo), ucim = Object.values(S.razredi).some(r => Object.values(r.predmeti || {}).some(p => p.u === S.jaz));
  const [nac, sn] = useState(ucim ? 'moj' : 'razred'), [r, sr] = useState(mojiRazredi().sort((a, b) => razrediPo(S.razredi[a], S.razredi[b]))[0] || raz[0]?.id), [pon, sp] = useState(ponedeljek(zad));
  if (!raz.length) return html`<${Glava} n="Dnevnik"/><${Prazno} i="osebe" n="Razredov še ni">Administrator najprej doda razrede in urnik.<//>`;
  const N = Math.max(+S.nastavitve.ur, ...[0, 1, 2, 3, 4].map(i => S.dnevi[dodaj(pon, i)]?.n || 0)), t = zdaj(), u = stanjeUre(S.dan, t);
  const celice = (d, n) => {
    const z = S.dnevi[d], v = [];
    if (z) { for (const [k, c] of Object.entries(Y.nacrti[d] || {})) { const i = k.lastIndexOf('_u'); if (+k.slice(i + 2) !== n) continue; const rr = k.slice(0, i); if (nac === 'moj' ? c.u === S.jaz : rr === r) v.push({ r: rr, ...c, vp: Y.vpisi[d]?.[k], zac: z.zacetek && izvedena(z, n, t), konec: !!z.konec, zdaj: d === S.dan?.datum && u.tip === 'ura' && u.st === n }); } return v; }
    if (S.arhiv || d < (S.dan?.datum || S.nastavitve.zacetek) || prost(d, S.nastavitve)) return v;
    const q = 'd' + (new Date(d + 'T00:00:00Z').getUTCDay());
    for (const x of nac === 'moj' ? Object.keys(S.razredi) : [r]) { const p = S.urnik[x]?.[q]?.['u' + n], uu = S.razredi[x]?.predmeti?.[p]?.u; if (p && uu && (nac !== 'moj' || uu === S.jaz)) v.push({ r: x, p, u: uu, uc: S.razredi[x].ucilnica, nacrt: true }); }
    return v;
  };
  const dnevi = [0, 1, 2, 3, 4].map(i => dodaj(pon, i));
  return html`<${Glava} n="Dnevnik"><${GumbPdf} f=${m => m.dnevnik(r, pon, dodaj(pon, 4))} disabled=${nac === 'moj'} title=${nac === 'moj' ? 'PDF je na voljo v pogledu razreda' : ''}>PDF tedna<//><//>
    <div class="orodja"><${Preklop} v=${nac} na=${sn} m=${[['moj', 'Moj urnik'], ['razred', 'Razred']]}/>${nac === 'razred' && html`<${Izbira} aria-label="Razred" v=${r} na=${sr} m=${raz.map(x => [x.id, x.ime])}/>`}<span class="razpni"></span>
      <${Gumb} i="levo" aria-label="Prejšnji teden" onClick=${() => sp(dodaj(pon, -7))}/><b class="teden">${datK(pon)} do ${dat(dodaj(pon, 4))}</b><${Gumb} i="desno" aria-label="Naslednji teden" onClick=${() => sp(dodaj(pon, 7))}/><${Gumb} onClick=${() => sp(ponedeljek(zad))}>Tekoči teden<//></div>
    <div class="drsnik"><div class="urnik" style=${`--n:${N}`}><div class="u-gl"></div>${dnevi.map(d => { const pr = prost(d, S.nastavitve); return html`<div class=${'u-gl ' + (d === S.dan?.datum && S.dan.odprt ? 'danes' : '')}><b>${velika(DNEVI[new Date(d + 'T00:00:00Z').getUTCDay()])}</b><small>${datK(d)}${pr ? ', ' + pr : S.dnevi[d] ? `, ${S.dnevi[d].st}. dan` : ''}</small></div>`; })}
      ${Array.from({ length: N }, (_, i) => i + 1).map(n => html`<div class="u-n" key=${'n' + n}>${n}.</div>${dnevi.map(d => html`<div class="u-c" key=${d + n}>${celice(d, n).map(c => html`<${Celica} c=${c} d=${d} n=${n} moj=${nac === 'moj'}/>`)}</div>`)}`)}</div></div>
    <div class="legenda"><span><i class="l ok"></i>vpisana ura</span><span><i class="l ni"></i>čaka na vpis</span><span><i class="l zd"></i>poteka zdaj</span><span><i class="l na"></i>načrtovana</span><span><i class="l od"></i>ni izvedena</span></div>`;
}
function Celica({ c, d, n, moj }) {
  const p = S.predmeti[c.p], st = c.vp ? 'ok' : c.nacrt ? 'na' : c.zdaj ? 'zd' : c.zac ? 'ni' : c.konec ? 'od' : 'na', uc = S.uporabniki[c.u];
  const o = Object.values(P().ocenjevanja).find(x => x.r === c.r && x.p === c.p && x.d === d);
  const manjka = c.vp ? Object.values(P().odsotnosti).filter(x => x.d === d && x.h === n && x.r === c.r && x.v === 'O').length : 0;
  const tel = html`<span class="c-v"><b>${p?.k}</b>${moj ? html`<b class="c-r">${S.razredi[c.r]?.ime}</b>` : uc?.tip === 'bot' && html`<${Ik} i="bot" v=${14}/>`}${o && html`<${Znacka} v="rum">ocenj.<//>`}</span><span class="c-s">${c.vp ? c.vp.snov : moj ? p?.n : ime(uc)}</span><small>${st === 'od' ? 'ni izvedena' : st === 'ni' ? 'čaka na vpis' : st === 'zd' ? 'poteka zdaj' : [c.uc, manjka ? `odsotnih ${manjka}` : ''].filter(Boolean).join(', ')}</small>`;
  return c.nacrt || st === 'od' ? html`<div class=${'cel s-' + st} style=${`--b:${p?.b}`}>${tel}</div>` : html`<button type="button" class=${'cel s-' + st} style=${`--b:${p?.b}`} onClick=${() => odpriUro(d, c.r, n)}>${tel}</button>`;
}
