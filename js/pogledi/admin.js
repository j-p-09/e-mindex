import { html, useState, Ik, Gumb, Polje, Vnos, Besedilo, Glava, Izbira, Zavihki, Preklop, Prazno, Znacka, Predmet, Ucitelj, GumbPdf, pokaziPdf, odpri, zapri, obvesti, potrdi, napaka } from '../ui.js';
import { S, L, zapisi, beri, prepisi, zdaj, noviId, novoGeslo, zamenjajGeslo } from '../baza.js';
import { razvrsti, razrediPo, poPriimku, ucenciRazreda, priimekIme, ime, jeBot, uporabnisko, dat, datL, prost, dodaj, dvt, DNEVI, vrsteUkrepov, pragi, UKREPI, PRAGI, izvedena, nakljucje } from '../domena.js';
import { osebe, IMENA, PREDMETI } from '../vsebine.js';
import { nacrtZaDan } from '../motor.js';

const ljudje = () => razvrsti(S.uporabniki, poPriimku).filter(u => !u.arhiv);
const cloveki = () => ljudje().filter(u => !jeBot(u));
const predmeti = () => razvrsti(S.predmeti, (a, b) => a.n.localeCompare(b.n, 'sl'));
const razredi = () => razvrsti(S.razredi, razrediPo);
const ureR = R => Object.values(R.predmeti || {}).reduce((a, p) => a + (+p.t || 0), 0);
const naUrniku = r => { const n = {}; Object.values(S.urnik[r] || {}).forEach(d => Object.values(d).forEach(p => { n[p] = (n[p] || 0) + 1; })); return n; };
const geslo = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; return [...crypto.getRandomValues(new Uint8Array(10))].map(x => a[x % a.length]).join('').replace(/(.{5})/, '$1-'); };
const delaUc = u => Object.entries(S.razredi).filter(([, R]) => R.razrednik === u || Object.values(R.predmeti || {}).some(p => p.u === u)).map(([, R]) => R.ime);

export function koraki() {
  const R = Object.entries(S.razredi), u = ljudje();
  return [
    { z: 'ucitelji', n: 'dodaj vsaj enega učitelja uporabnika', g: 'Dodaj učitelje', ok: u.some(x => !jeBot(x) && !x.admin) || delaUc(S.jaz).length > 0 },
    { z: 'ucitelji', n: 'dodaj umetne učitelje za ostale predmete', g: 'Dodaj umetne učitelje', ok: u.some(jeBot) },
    { z: 'razredi', n: 'ustvari razrede ter jim določi razrednika, primarni predmet in učitelje', g: 'Uredi razrede', ok: R.length > 0 && R.every(([, x]) => x.razrednik && x.primarni && x.predmeti?.[x.primarni]?.u && Object.values(x.predmeti).every(p => p.u)) },
    { z: 'ucenci', n: 'dodaj učence v vse razrede', g: 'Dodaj učence', ok: R.length > 0 && R.every(([r]) => Object.values(S.ucenci).some(u => u.r === r && !u.arhiv)) },
    { z: 'urniki', n: 'sestavi urnik vsakega razreda', g: 'Sestavi urnike', ok: R.length > 0 && R.every(([r]) => S.urnik[r]) },
  ];
}
const ZAV = [['pregled', 'Postavitev'], ['ucitelji', 'Učitelji'], ['predmeti', 'Predmeti'], ['razredi', 'Razredi'], ['ucenci', 'Učenci'], ['urniki', 'Urniki'], ['koledar', 'Koledar'], ['nastavitve', 'Nastavitve'], ['podatki', 'Podatki']];
export function Administracija({ arg }) {
  const z = ZAV.some(x => x[0] === arg[0]) ? arg[0] : 'pregled', V = { pregled: Pregled, ucitelji: Ucitelji, predmeti: Predmeti, razredi: Razredi, ucenci: Ucenci, urniki: Urniki, koledar: Koledar, nastavitve: Nastavitve, podatki: Podatki }[z];
  return html`<${Glava} n="Administracija"/><${Zavihki} v=${z} na=${x => { location.hash = '#/admin/' + x; }} m=${ZAV}/><${V} key=${z}/>`;
}
function Pregled() {
  const k = koraki();
  return html`<div class="mreza"><section class="list"><h2>Koraki do prvega šolskega dne</h2><ol class="koraki">${k.map(x => html`<li class=${x.ok ? 'ok' : ''}><span class="kr">${x.ok && html`<${Ik} i="kljuka" v=${14}/>`}</span><span>${x.n[0].toUpperCase() + x.n.slice(1)}</span><a class="g mali" href=${'#/admin/' + x.z}>${x.ok ? 'Odpri' : x.g}</a></li>`)}</ol></section><${Vzorcna}/></div>`;
}

// ---------- vzorcna sola ----------
const VZ = [['slj', 4], ['mat', 4], ['tja', 3], ['zgo', 2], ['geo', 2], ['bio', 2], ['kem', 2], ['fiz', 2], ['špo', 2], ['lum', 1], ['gum', 1], ['tit', 1], ['rac', 1]];
function Vzorcna() {
  const [n, sn] = useState('3'), [m, sm] = useState('18'), uc = cloveki().filter(u => !u.admin), ima = Object.keys(S.razredi).length > 0;
  const ustvari = async () => {
    const u = {}, R = {}, U = {}, zas = new Set(), bot = {}, kr = +n, P0 = VZ.filter(([p]) => S.predmeti[p]); let vs = 0; const PP = P0.filter(([, t]) => (vs += t) <= +S.nastavitve.ur * 5);
    const prim = ['mat', 'slj', 'tja', 'zgo', 'geo', 'bio'].filter(p => PP.some(x => x[0] === p));
    if (!prim.length) return obvesti('V šifrantu manjkajo osnovni predmeti.', 'napaka');
    for (const [p] of PP) { const [o] = osebe(1, zas), id = noviId(); bot[p] = id; u['uporabniki/' + id] = { ime: o.ime, priimek: o.priimek, spol: o.spol, tip: 'bot' }; }
    for (let i = 0; i < kr; i++) {
      const id = noviId(), pr = prim[i % Math.min(prim.length, uc.length)], cl = uc[i % uc.length].id, pd = {};
      PP.forEach(([p, t]) => { pd[p] = { u: p === pr ? cl : bot[p], t }; });
      R[id] = { ime: `${6 + i % 4}. ${'abc'[i / 4 | 0]}`, razrednik: cl, primarni: pr, ucilnica: String(101 + i), predmeti: pd }; u['razredi/' + id] = R[id];
      osebe(+m, zas).forEach(o => { u['ucenci/' + noviId()] = ucenec(o, id, 12 + i % 4); });
    }
    const { urnik, ostanek } = sestavi(R, +S.nastavitve.ur); for (const r in urnik) u['urnik/' + r] = urnik[r];
    await zapisi(u); obvesti(ostanek ? `Šola je ustvarjena, ${ostanek} ur ni bilo mogoče uvrstiti.` : 'Vzorčna šola je ustvarjena. Lahko odpreš prvi šolski dan.');
  };
  return html`<section class="list"><h2>Hitra postavitev</h2><p>Ustvari razrede, učence, umetne učitelje in urnike. Razredništvo in primarne predmete razdeli med učitelje, ki si jih že dodal. Vse lahko potem spreminjaš.</p>${!uc.length ? html`<div class="zapora"><${Ik} i="oseba"/>Najprej dodaj vsaj enega učitelja uporabnika.</div>` : ima ? html`<div class="zapora">Razredi že obstajajo, zato hitra postavitev ni na voljo.</div>` : html`<div class="pol2"><${Polje} n="Število razredov"><${Izbira} v=${n} na=${sn} m=${[1, 2, 3, 4, 5, 6].map(x => [x, x])}/><//><${Polje} n="Učencev v razredu"><${Izbira} v=${m} na=${sm} m=${[10, 14, 18, 22, 26].map(x => [x, x])}/><//></div><${Gumb} vrsta="glavni" i="carovnik" onClick=${ustvari}>Ustvari vzorčno šolo<//>`}</section>`;
}
function ucenec(o, r, starost) {
  const g = nakljucje(String(Math.random())), l = +S.nastavitve.zacetek.slice(0, 4) - starost, sk = g() < .5 ? 'm' : 'z';
  return { ime: o.ime, priimek: o.priimek, spol: o.spol, r, rojen: `${l}-${String(g.med(1, 12)).padStart(2, '0')}-${String(g.med(1, 28)).padStart(2, '0')}`, skrbnik: `${g.iz(IMENA[sk])} ${o.priimek}` };
}

// ---------- ucitelji ----------
function Ucitelji() {
  const [f, sf] = useState('vsi'), v = ljudje().filter(u => f === 'vsi' || (f === 'bot') === jeBot(u));
  return html`<div class="orodja"><${Preklop} v=${f} na=${sf} m=${[['vsi', 'Vsi'], ['clovek', 'Uporabniki'], ['bot', 'Umetni uporabniki']]}/><span class="razpni"></span><${Gumb} i="bot" onClick=${() => odpri(VecBotov, { n: 'Dodaj več umetnih učiteljev', sirina: 420 })}>Dodaj več umetnih<//><${Gumb} vrsta="glavni" i="plus" onClick=${() => odpri(html`<${UredU}/>`, { n: 'Nov učitelj', sirina: 560, trdo: true })}>Dodaj učitelja<//></div>
    <div class="drsnik"><table class="tab"><thead><tr><th>Ime</th><th>Vrsta</th><th>Uporabniško ime</th><th>Razredi</th><th></th></tr></thead><tbody>${v.map(u => html`<tr key=${u.id}><th>${priimekIme(u)}</th><td>${jeBot(u) ? html`<${Znacka}><${Ik} i="bot" v=${14}/> umetni uporabnik<//>` : html`<${Znacka} v="ok">${u.admin ? 'administrator' : 'uporabnik'}<//>`}</td><td>${u.uporabnisko || ''}</td><td>${delaUc(u.id).join(', ')}</td><td class="d"><${Gumb} mali i="uredi" onClick=${() => odpri(html`<${UredU} u=${u}/>`, { n: ime(u), sirina: 560, trdo: true })}>Uredi<//></td></tr>`)}</tbody></table></div>`;
}
function VecBotov() { const [n, sn] = useState('8'); return html`<div class="kup"><${Polje} n="Koliko" pomoc="Imena se izberejo naključno. Predmete jim dodeliš pri razredih."><${Vnos} type="number" min="1" max="40" v=${n} na=${sn}/><//><div class="noga"><${Gumb} vrsta="glavni" onClick=${async () => { const u = {}, z = new Set(Object.values(S.uporabniki).map(x => x.ime + x.priimek)), k = Math.min(40, Math.max(1, +n || 1)); osebe(k, z).forEach(o => { u['uporabniki/' + noviId()] = { ...o, tip: 'bot' }; }); await zapisi(u); zapri(); obvesti(`Dodanih umetnih učiteljev: ${k}.`); }}>Dodaj<//></div></div>`; }
function UredU({ u }) {
  const [i, si] = useState(u?.ime || ''), [p, sp] = useState(u?.priimek || ''), [t, st] = useState(u?.tip || 'clovek'), [un, su] = useState(u?.uporabnisko || ''), [ad, sa] = useState(!!u?.admin), [g, sg] = useState(u ? '' : geslo()), [e, se] = useState('');
  const bot = t === 'bot', pred = uporabnisko(i, p), im = un || pred;
  const shrani = async () => {
    se(''); if (!i.trim() || !p.trim()) return se('Vpiši ime in priimek.');
    const id = u?.id || noviId(), sp2 = {}, o = { ime: i.trim(), priimek: p.trim(), tip: t, spol: u?.spol || null };
    if (bot) { if (u?.id === S.jaz) return se('Svojega računa ne moreš spremeniti v umetnega.'); const kr = Object.values(S.razredi).filter(R => R.razrednik === id || R.predmeti?.[R.primarni]?.u === id).map(R => R.ime); if (kr.length) return se(`Ta učitelj je razrednik ali uči primarni predmet (${kr.join(', ')}). Najprej tam določi drugega uporabnika.`); sp2['gesla/' + id] = null; } else {
      o.uporabnisko = im.toLowerCase(); o.admin = ad || null;
      if (!/^[a-z0-9._-]{3,}$/.test(o.uporabnisko)) return se('Uporabniško ime naj ima vsaj 3 znake: male črke brez šumnikov, številke, piko ali vezaj.');
      if (Object.entries(S.uporabniki).some(([k, x]) => k !== id && !x.arhiv && x.uporabnisko === o.uporabnisko)) return se('To uporabniško ime že obstaja.');
      if (g && g.length < 8) return se('Geslo naj ima vsaj 8 znakov.'); if (!g && (!u || jeBot(u))) return se('Določi geslo.');
      if (u?.admin && !ad && cloveki().filter(x => x.admin).length < 2) return se('Vsaj en uporabnik mora ostati administrator.');
      if (g && id !== S.jaz) sp2['gesla/' + id] = await novoGeslo(g);
    }
    sp2['uporabniki/' + id] = o; await zapisi(sp2); if (g && id === S.jaz) await zamenjajGeslo(id, g); zapri();
    if (g && !bot) odpri(html`<div class="kup"><p>Geslo je prikazano samo zdaj. Predaj ga učitelju, ta ga lahko zamenja pod svojim imenom.</p><dl class="pod vod"><dt>Ime</dt><dd>${ime(o)}</dd><dt>Uporabniško ime</dt><dd><code>${o.uporabnisko}</code></dd><dt>Geslo</dt><dd><code>${g}</code></dd></dl><div class="noga"><${Gumb} i="kopiraj" onClick=${async () => { await navigator.clipboard.writeText(`Uporabniško ime: ${o.uporabnisko}\nGeslo: ${g}`); obvesti('Kopirano.'); }}>Kopiraj<//><${GumbPdf} f=${m => m.prijavniList(o, g)}>Prijavni list PDF<//></div></div>`, { n: 'Prijavni podatki', sirina: 480 });
    else obvesti('Učitelj je shranjen.');
  };
  const odstrani = async () => { const k = delaUc(u.id); if (k.length) return se(`Najprej ga odstrani iz razredov: ${k.join(', ')}.`); if (u.id === S.jaz) return se('Svojega računa ne moreš odstraniti.'); if (await potrdi('Odstrani učitelja', `${ime(u)} se ne bo mogel več prijaviti. Njegovi pretekli vpisi ostanejo.`, 'Odstrani učitelja', true)) { await zapisi({ [`uporabniki/${u.id}/arhiv`]: true, ['gesla/' + u.id]: null }); zapri(); obvesti('Učitelj je odstranjen.'); } };
  return html`<div class="kup"><div class="izb2"><button type="button" aria-pressed=${!bot} onClick=${() => st('clovek')}><${Ik} i="oseba" v=${22}/><b>Uporabnik</b><small>Resnična oseba. Se prijavi, vpisuje ure in ocene, lahko je razrednik.</small></button><button type="button" aria-pressed=${bot} onClick=${() => st('bot')}><${Ik} i="bot" v=${22}/><b>Umetni uporabnik</b><small>Ure, odsotnosti, opombe in ocene vpisuje sam.</small></button></div>
    <div class="pol2"><${Polje} n="Ime"><${Vnos} v=${i} na=${si} autofocus/><//><${Polje} n="Priimek"><${Vnos} v=${p} na=${sp}/><//></div>${!bot && html`<div class="pol2"><${Polje} n="Uporabniško ime"><${Vnos} v=${un} na=${su} placeholder=${pred} autocapitalize="none"/><//><${Polje} n=${u ? 'Novo geslo' : 'Geslo'} pomoc=${u ? 'Pusti prazno, če ostane isto' : ''}><${Vnos} v=${g} na=${sg}/><//></div><label class="kljuk"><input type="checkbox" checked=${ad} onChange=${x => sa(x.target.checked)}/>Je tudi administrator</label>`}
    ${e && html`<p class="p-e">${e}</p>`}<div class="noga">${u && html`<${Gumb} vrsta="nevarno" i="smeti" onClick=${odstrani}>Odstrani<//><span class="razpni"></span>`}<${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" onClick=${shrani}>${u ? 'Shrani' : 'Dodaj učitelja'}<//></div></div>`;
}

// ---------- predmeti ----------
function Predmeti() {
  return html`<div class="orodja"><span class="razpni"></span><${Gumb} vrsta="glavni" i="plus" onClick=${() => odpri(html`<${UredP}/>`, { n: 'Nov predmet', sirina: 460 })}>Dodaj predmet<//></div><div class="drsnik"><table class="tab"><thead><tr><th>Kratica</th><th>Predmet</th><th>Razredi</th><th></th></tr></thead><tbody>${predmeti().map(p => html`<tr key=${p.id}><td><${Predmet} p=${p.id}/></td><th>${p.n}</th><td>${razredi().filter(r => r.predmeti?.[p.id]).map(r => r.ime).join(', ')}</td><td class="d"><${Gumb} mali i="uredi" onClick=${() => odpri(html`<${UredP} p=${p}/>`, { n: p.n, sirina: 460 })}>Uredi<//></td></tr>`)}</tbody></table></div>`;
}
function UredP({ p }) {
  const [k, sk] = useState(p?.k || ''), [n, sn] = useState(p?.n || ''), [b, sb] = useState(p?.b || '#3A7D8C'), [v, sv] = useState(p?.v || 'SPL'), vr = p && Object.values(S.razredi).some(r => r.predmeti?.[p.id]);
  return html`<div class="kup"><div class="pol2"><${Polje} n="Kratica"><${Vnos} v=${k} na=${x => sk(x.toUpperCase())} maxlength="5"/><//><${Polje} n="Barva"><input type="color" class="vnos" value=${b} onInput=${e => sb(e.target.value)}/><//></div><${Polje} n="Ime predmeta"><${Vnos} v=${n} na=${sn}/><//><${Polje} n="Vsebine za umetnega učitelja"><${Izbira} v=${v} na=${sv} m=${[['SPL', 'Splošne vsebine'], ...PREDMETI.map(x => [x.k, x.n])]}/><//><div class="noga">${p && html`<${Gumb} vrsta="nevarno" i="smeti" disabled=${vr} title=${vr ? 'Predmet je dodeljen razredu' : ''} onClick=${async () => { if (await potrdi('Odstrani predmet', p.n, 'Odstrani predmet', true)) { await zapisi({ ['predmeti/' + p.id]: null }); zapri(); } }}>Odstrani<//><span class="razpni"></span>`}<${Gumb} vrsta="glavni" disabled=${!k.trim() || !n.trim()} onClick=${async () => { await zapisi({ ['predmeti/' + (p?.id || noviId())]: { k: k.trim(), n: n.trim(), b, v } }); zapri(); obvesti('Predmet je shranjen.'); }}>Shrani predmet<//></div></div>`;
}

// ---------- razredi ----------
function Razredi() {
  const v = razredi();
  return html`<div class="orodja"><span class="razpni"></span><${Gumb} vrsta="glavni" i="plus" onClick=${() => odpri(html`<${UredR}/>`, { n: 'Nov razred', sirina: 760, trdo: true })}>Dodaj razred<//></div>${v.length ? html`<div class="drsnik"><table class="tab"><thead><tr><th>Razred</th><th>Razrednik</th><th>Primarni predmet</th><th class="d">Učencev</th><th class="d">Predmetov</th><th class="d">Ur na teden</th><th></th></tr></thead><tbody>${v.map(r => html`<tr key=${r.id}><th>${r.ime}</th><td><${Ucitelj} u=${r.razrednik}/></td><td>${r.primarni ? html`<${Predmet} p=${r.primarni}/> <${Ucitelj} u=${r.predmeti?.[r.primarni]?.u}/>` : html`<${Znacka} v="rd">ni določen<//>`}</td><td class="d">${ucenciRazreda(S, r.id).length}</td><td class="d">${Object.keys(r.predmeti || {}).length}</td><td class="d">${ureR(r)}</td><td class="d"><${Gumb} mali i="uredi" onClick=${() => odpri(html`<${UredR} r=${r}/>`, { n: `Razred ${r.ime}`, sirina: 760, trdo: true })}>Uredi<//></td></tr>`)}</tbody></table></div>` : html`<${Prazno} i="osebe" n="Razredov še ni">Vsak razred potrebuje razrednika in primarni predmet, ki ju prevzame uporabnik.<//>`}`;
}
function UredR({ r }) {
  const [n, sn] = useState(r?.ime || ''), [raz, sr] = useState(r?.razrednik || ''), [uc, su] = useState(r?.ucilnica || ''), [prim, sp] = useState(r?.primarni || ''), [pd, spd] = useState(() => { const o = {}; for (const k in r?.predmeti || {}) o[k] = { ...r.predmeti[k] }; return o; }), [e, se] = useState('');
  const mC = cloveki().map(u => [u.id, ime(u)]), mV = ljudje().map(u => [u.id, ime(u) + (jeBot(u) ? ' (umetni)' : '')]), proste = predmeti().filter(p => !pd[p.id]), sk = Object.values(pd).reduce((a, p) => a + (+p.t || 0), 0), mest = +S.nastavitve.ur * 5;
  const nast = (p, o) => spd({ ...pd, [p]: { ...pd[p], ...o } });
  const izbPrim = p => { sp(p); if (p && jeBot(S.uporabniki[pd[p]?.u])) nast(p, { u: '' }); };
  const shrani = async () => {
    se(''); if (!n.trim()) return se('Vpiši ime razreda.'); if (Object.entries(S.razredi).some(([k, x]) => k !== r?.id && x.ime === n.trim())) return se('Razred s tem imenom že obstaja.');
    if (!raz || jeBot(S.uporabniki[raz])) return se('Razrednik mora biti uporabnik, ne umetni učitelj.'); if (!prim) return se('Izberi primarni predmet.'); if (!pd[prim].u || jeBot(S.uporabniki[pd[prim].u])) return se('Primarni predmet mora poučevati uporabnik, ne umetni učitelj.');
    const br = Object.keys(pd).filter(p => !pd[p].u); if (br.length) return se(`Učitelja nimajo: ${br.map(p => S.predmeti[p].n).join(', ')}.`);
    const id = r?.id || noviId(), o = {}, u = {}; for (const p in pd) o[p] = { u: pd[p].u, t: Math.max(1, +pd[p].t || 1) };
    u['razredi/' + id] = { ime: n.trim(), razrednik: raz, primarni: prim, ucilnica: uc.trim() || null, predmeti: o };
    for (const d in S.urnik[id] || {}) for (const h in S.urnik[id][d]) if (!o[S.urnik[id][d][h]]) u[`urnik/${id}/${d}/${h}`] = null;
    await zapisi(u); zapri(); obvesti('Razred je shranjen.');
  };
  const odstrani = async () => { if (S.dan?.odprt) return se('Med odprtim šolskim dnem razreda ni mogoče odstraniti.'); if (!await potrdi('Odstrani razred', `Razred ${r.ime} in njegov urnik bosta izbrisana, učenci pa izpisani.`, 'Odstrani razred', true)) return; const u = { ['razredi/' + r.id]: null, ['urnik/' + r.id]: null }; ucenciRazreda(S, r.id).forEach(x => { u[`ucenci/${x.id}/arhiv`] = true; }); await zapisi(u); zapri(); };
  return html`<div class="kup"><div class="pol3"><${Polje} n="Ime razreda"><${Vnos} v=${n} na=${sn} placeholder="7. a" autofocus/><//><${Polje} n="Razrednik" pomoc="Samo uporabniki"><${Izbira} v=${raz} na=${sr} prazno="Izberi" m=${mC}/><//><${Polje} n="Učilnica"><${Vnos} v=${uc} na=${su}/><//></div>
    <table class="tab oz"><thead><tr><th>Predmet</th><th>Učitelj</th><th>Ur na teden</th><th>Primarni</th><th></th></tr></thead><tbody>${Object.keys(pd).map(p => html`<tr key=${p}><th>${S.predmeti[p]?.n}</th><td><${Izbira} aria-label="Učitelj" v=${pd[p].u} na=${u => nast(p, { u })} prazno="Izberi" m=${p === prim ? mC : mV}/></td><td><${Vnos} type="number" min="1" max="10" aria-label="Ur na teden" v=${pd[p].t} na=${t => nast(p, { t })}/></td><td class="sr"><input type="radio" name="prim" aria-label="Primarni predmet" checked=${p === prim} onChange=${() => izbPrim(p)}/></td><td class="d"><${Gumb} mali vrsta="tih" i="smeti" aria-label="Odstrani predmet" onClick=${() => { const o = { ...pd }; delete o[p]; spd(o); if (p === prim) sp(''); }}/></td></tr>`)}</tbody></table>
    <div class="orodja"><${Izbira} aria-label="Dodaj predmet" v="" na=${p => p && nast(p, { u: '', t: 2 })} prazno="Dodaj predmet" m=${proste.map(p => [p.id, p.n])}/><span class=${sk > mest ? 'p-e' : 'siv'}>Skupaj ${sk} od ${mest} mest na urniku</span></div>
    ${e && html`<p class="p-e">${e}</p>`}<div class="noga">${r && html`<${Gumb} vrsta="nevarno" i="smeti" onClick=${odstrani}>Odstrani<//><span class="razpni"></span>`}<${Gumb} onClick=${() => zapri()}>Prekliči<//><${Gumb} vrsta="glavni" onClick=${shrani}>Shrani razred<//></div></div>`;
}

// ---------- ucenci ----------
function Ucenci() {
  const R = razredi(), [r0, sr] = useState(R[0]?.id), r = S.razredi[r0] ? r0 : R[0]?.id, [n, sn] = useState('18'); if (!r) return html`<${Prazno} i="osebe" n="Najprej ustvari razred"/>`;
  const U = ucenciRazreda(S, r), k = Math.min(35, Math.max(1, +n || 1));
  const ustvari = async () => { const zas = new Set(Object.values(S.ucenci).map(u => u.ime + u.priimek)), u = {}, st = Math.min(18, Math.max(6, (parseInt(S.razredi[r].ime) || 8) + (S.nastavitve.vrsta === 'ss' ? 14 : 5))); osebe(k, zas).forEach(o => { u['ucenci/' + noviId()] = ucenec(o, r, st); }); await zapisi(u); obvesti(`Dodanih učencev: ${k}.`); };
  return html`<div class="orodja"><${Izbira} aria-label="Razred" v=${r} na=${sr} m=${R.map(x => [x.id, x.ime])}/><span class="razpni"></span><input class="vnos min" type="number" min="1" max="35" aria-label="Število učencev" value=${n} onInput=${e => sn(e.target.value)}/><${Gumb} i="carovnik" onClick=${ustvari}>Ustvari izmišljene učence<//><${Gumb} onClick=${() => odpri(html`<${Seznam} r=${r}/>`, { n: 'Prilepi seznam', sirina: 460 })}>Prilepi seznam<//><${Gumb} vrsta="glavni" i="plus" onClick=${() => odpri(html`<${UredS} r=${r}/>`, { n: 'Nov učenec', sirina: 480 })}>Dodaj učenca<//></div>
    ${U.length ? html`<div class="drsnik"><table class="tab"><thead><tr><th>Učenec</th><th>Datum rojstva</th><th>Skrbnik</th><th></th></tr></thead><tbody>${U.map(u => html`<tr key=${u.id}><th>${priimekIme(u)}</th><td>${dat(u.rojen)}</td><td>${u.skrbnik || ''}</td><td class="d"><${Gumb} mali i="uredi" onClick=${() => odpri(html`<${UredS} r=${r} u=${u}/>`, { n: ime(u), sirina: 480 })}>Uredi<//></td></tr>`)}</tbody></table></div>` : html`<${Prazno} i="osebe" n="Razred je prazen">Ustvari izmišljene učence ali jih dodaj ročno.<//>`}`;
}
function Seznam({ r }) { const [b, sb] = useState(''), v = b.split('\n').map(x => x.trim().split(/\s+/)).filter(x => x.length > 1); return html`<div class="kup"><${Polje} n="En učenec v vrstici: ime priimek" pomoc="Uporabi izmišljena imena."><${Besedilo} v=${b} na=${sb} rows="10"/><//><div class="noga"><${Gumb} vrsta="glavni" disabled=${!v.length} onClick=${async () => { const u = {}; v.forEach(([i, ...p]) => { u['ucenci/' + noviId()] = ucenec({ ime: i, priimek: p.join(' '), spol: IMENA.z.includes(i) || (/a$/i.test(i) && !['Luka', 'Jaka', 'Miha', 'Matija', 'Žiga'].includes(i)) ? 'z' : 'm' }, r, 13); }); await zapisi(u); zapri(); }}>Dodaj učence (${v.length})<//></div></div>`; }
function UredS({ r, u }) {
  const [o, so] = useState({ ime: '', priimek: '', spol: 'm', rojen: '', skrbnik: '', r, ...u }), n = (k, v) => so({ ...o, [k]: v });
  return html`<div class="kup"><div class="pol2"><${Polje} n="Ime"><${Vnos} v=${o.ime} na=${v => n('ime', v)}/><//><${Polje} n="Priimek"><${Vnos} v=${o.priimek} na=${v => n('priimek', v)}/><//></div><div class="pol2"><${Polje} n="Spol"><${Izbira} v=${o.spol} na=${v => n('spol', v)} m=${[['m', 'moški'], ['z', 'ženski']]}/><//><${Polje} n="Datum rojstva"><${Vnos} type="date" v=${o.rojen} na=${v => n('rojen', v)}/><//></div><div class="pol2"><${Polje} n="Skrbnik"><${Vnos} v=${o.skrbnik} na=${v => n('skrbnik', v)}/><//><${Polje} n="Razred"><${Izbira} v=${o.r} na=${v => n('r', v)} m=${razredi().map(x => [x.id, x.ime])}/><//></div><div class="noga">${u && html`<${Gumb} vrsta="nevarno" i="smeti" onClick=${async () => { if (await potrdi('Izpiši učenca', `${ime(u)} ne bo več na seznamu razreda. Pretekli vpisi ostanejo.`, 'Izpiši učenca', true)) { await zapisi({ [`ucenci/${u.id}/arhiv`]: true }); zapri(); } }}>Izpiši<//><span class="razpni"></span>`}<${Gumb} vrsta="glavni" disabled=${!o.ime.trim() || !o.priimek.trim()} onClick=${async () => { const { id, ...x } = o; await zapisi({ ['ucenci/' + (u?.id || noviId())]: { ...x, ime: x.ime.trim(), priimek: x.priimek.trim() } }); zapri(); obvesti('Učenec je shranjen.'); }}>Shrani učenca<//></div></div>`;
}

// ---------- urniki ----------
/** Samodejna sestava: lokalno iskanje brez prekrivanja uciteljev, brez lukenj in z najvec eno uro predmeta na dan, kjer gre. */
export function sestavi(R, N) {
  const r = nakljucje(String(Math.random()) + Date.now()), raz = Object.keys(R), G = {}; let ostanek = 0;
  for (const c of raz) {
    const l = []; for (const p in R[c].predmeti || {}) for (let i = 0; i < +R[c].predmeti[p].t; i++) l.push(p);
    for (let i = l.length - 1; i > 0; i--) { const j = r.med(0, i); [l[i], l[j]] = [l[j], l[i]]; }
    ostanek += Math.max(0, l.length - N * 5); l.length = Math.min(l.length, N * 5); G[c] = [];
    const na = [0, 1, 2, 3, 4].map(i => Math.floor(l.length / 5) + (i < l.length % 5 ? 1 : 0)); let k = 0; na.forEach((n, d) => { for (let h = 0; h < n; h++) G[c].push({ d, h, p: l[k++] }); });
  }
  const uc = (c, p) => R[c].predmeti[p].u, Z = {}, K = (u, d, h) => `${u}|${d}|${h}`;
  raz.forEach(c => G[c].forEach(s => { const k = K(uc(c, s.p), s.d, s.h); Z[k] = (Z[k] || 0) + 1; }));
  const nd = (c, d, p) => G[c].reduce((a, s) => a + (s.d === d && s.p === p), 0);
  const ok = raz.filter(c => G[c].length > 1);
  for (let i = 0, T = 3, M = 60000 + raz.length * 25000; ok.length && i < M; i++) {
    T = 3 * (1 - i / M) + .02; const c = r.iz(ok), a = r.iz(G[c]), b = r.iz(G[c]); if (a === b || a.p === b.p) continue;
    const ua = uc(c, a.p), ub = uc(c, b.p), cen = () => 12 * ((Z[K(uc(c, a.p), a.d, a.h)] || 0) - 1 + (Z[K(uc(c, b.p), b.d, b.h)] || 0) - 1) + 2 * [[a.d, a.p], [b.d, b.p], [a.d, b.p], [b.d, a.p]].reduce((x, [d, p]) => x + Math.max(0, nd(c, d, p) - 1) ** 2, 0);
    const c0 = cen(), men = (x, y, ux, uy) => { Z[K(ux, x.d, x.h)]--; Z[K(uy, y.d, y.h)]--; [x.p, y.p] = [y.p, x.p]; Z[K(uy, x.d, x.h)] = (Z[K(uy, x.d, x.h)] || 0) + 1; Z[K(ux, y.d, y.h)] = (Z[K(ux, y.d, y.h)] || 0) + 1; };
    men(a, b, ua, ub); const dl = cen() - c0; if (dl > 0 && r() >= Math.exp(-dl / T)) men(a, b, ub, ua);
  }
  const urnik = {}, zas = new Set();
  raz.forEach(c => { urnik[c] = {}; G[c].forEach(s => { const k = K(uc(c, s.p), s.d, s.h); if (zas.has(k)) { ostanek++; return; } zas.add(k); (urnik[c]['d' + (s.d + 1)] ||= {})['u' + (s.h + 1)] = s.p; }); });
  return { urnik, ostanek };
}
function Urniki() {
  const R = razredi(), [r0, sr] = useState(R[0]?.id), r = S.razredi[r0] ? r0 : R[0]?.id, [b, sb] = useState(null); if (!r) return html`<${Prazno} i="dnevnik" n="Najprej ustvari razred"/>`;
  const C = S.razredi[r], N = +S.nastavitve.ur, na = naUrniku(r), uc = p => C.predmeti?.[p]?.u;
  const trk = (d, h, p) => p && Object.keys(S.razredi).find(x => x !== r && S.urnik[x]?.['d' + d]?.['u' + h] && S.razredi[x].predmeti?.[S.urnik[x]['d' + d]['u' + h]]?.u === uc(p));
  const klik = async (d, h) => { const t = S.urnik[r]?.['d' + d]?.['u' + h]; if (!b && !t) return obvesti('Najprej izberi predmet zgoraj.'); const n = b === t || !b ? null : b, x = n && trk(d, h, n); if (x) return obvesti(`${ime(S.uporabniki[uc(n)])} ima takrat pouk v ${S.razredi[x].ime}.`, 'napaka'); await zapisi({ [`urnik/${r}/d${d}/u${h}`]: n }); };
  const vse = async () => { if (Object.keys(S.urnik).length && !await potrdi('Sestavi vse urnike', 'Obstoječi urniki vseh razredov bodo zamenjani.', 'Sestavi urnike')) return; const { urnik, ostanek } = sestavi(S.razredi, N), u = {}; for (const c in S.razredi) u['urnik/' + c] = urnik[c]; await zapisi(u); obvesti(ostanek ? `Urniki so sestavljeni. ${ostanek} ur ni bilo mogoče uvrstiti brez prekrivanja.` : 'Urniki so sestavljeni brez prekrivanj.', ostanek ? 'napaka' : ''); };
  const danes = async () => { const d = S.dan, nov = nacrtZaDan(d.datum, d.n), st = S.L.nacrti[d.datum] || {}, u = {}, t = zdaj(); for (const k of new Set([...Object.keys(nov), ...Object.keys(st)])) if (!izvedena(d, +k.slice(k.lastIndexOf('_u') + 2), t)) u[L('nacrti', `${d.datum}/${k}`)] = nov[k] || null; await zapisi(u); obvesti('Današnje ure, ki se še niso začele, so usklajene z urnikom.'); };
  return html`<div class="orodja"><${Izbira} aria-label="Razred" v=${r} na=${x => { sr(x); sb(null); }} m=${R.map(x => [x.id, x.ime])}/><span class="razpni"></span>${S.dan?.odprt && html`<${Gumb} i="zamenjaj" onClick=${danes}>Uporabi za danes<//>`}<${GumbPdf} f=${m => m.urnik('razred', r)}>PDF urnika<//><${Gumb} vrsta="glavni" i="carovnik" onClick=${vse}>Sestavi vse urnike<//></div>
    <p class="siv">Izberi predmet, nato klikaj polja v urniku. Klik na isto uro jo izbriše.</p><div class="paleta">${Object.keys(C.predmeti || {}).map(p => html`<button type="button" key=${p} aria-pressed=${b === p} style=${`--b:${S.predmeti[p]?.b}`} onClick=${() => sb(b === p ? null : p)}><b>${S.predmeti[p]?.k}</b><small class=${(na[p] || 0) === +C.predmeti[p].t ? 'ok' : ''}>${na[p] || 0}/${C.predmeti[p].t}</small></button>`)}</div>
    <div class="drsnik"><div class="urnik ured" style=${`--n:${N}`}><div class="u-gl"></div>${[1, 2, 3, 4, 5].map(d => html`<div class="u-gl"><b>${DNEVI[d][0].toUpperCase() + DNEVI[d].slice(1)}</b></div>`)}${Array.from({ length: N }, (_, i) => i + 1).map(h => html`<div class="u-n">${h}.</div>${[1, 2, 3, 4, 5].map(d => { const p = S.urnik[r]?.['d' + d]?.['u' + h], x = trk(d, h, p), zb = b && trk(d, h, b); return html`<div class="u-c"><button type="button" class=${'cel ' + (p ? 's-na' : 's-pr') + (zb ? ' zas' : '')} style=${p ? `--b:${S.predmeti[p]?.b}` : ''} aria-label=${`${DNEVI[d]}, ${h}. ura`} onClick=${() => klik(d, h)}>${p ? html`<span class="c-v"><b>${S.predmeti[p]?.k}</b>${x && html`<${Znacka} v="rd">prekrivanje ${S.razredi[x].ime}<//>`}</span><span class="c-s"><${Ucitelj} u=${uc(p)}/></span>` : zb ? html`<small>učitelj zaseden</small>` : ''}</button></div>`; })}`)}</div></div>`;
}

// ---------- koledar, nastavitve, podatki ----------
function Koledar() {
  const [a, sa] = useState(''), [b, sb] = useState(''), [o, so] = useState(''), pr = S.nastavitve.prosti || {}, K = Object.keys(pr).sort();
  let d = S.dan?.datum, nasl = []; for (let i = 0; i < 5; i++) { let x = d ? dodaj(d, 1) : S.nastavitve.zacetek; for (let j = 0; j < 400 && prost(x, S.nastavitve); j++) x = dodaj(x, 1); nasl.push(d = x); }
  const dodajP = async () => { const u = {}, kon = b && b >= a ? b : a; for (let x = a, i = 0; x <= kon && i < 120; x = dodaj(x, 1), i++) if (dvt(x) < 6) u['nastavitve/prosti/' + x] = o.trim() || 'pouka prost dan'; await zapisi(u); sa(''); sb(''); so(''); obvesti('Prosti dnevi so dodani.'); };
  return html`<div class="mreza"><section class="list"><h2>Naslednji šolski dnevi</h2><ul class="cist">${nasl.map(x => html`<li>${datL(x)}</li>`)}</ul><p class="siv">Vikendi, poletne počitnice in državni prazniki se preskočijo sami. Praznike lahko vklopiš nazaj v Nastavitvah.</p></section><section class="list"><h2>Pouka prosti dnevi</h2><div class="pol2"><${Polje} n="Od"><${Vnos} type="date" v=${a} na=${sa}/><//><${Polje} n="Do"><${Vnos} type="date" v=${b} na=${sb}/><//></div><${Polje} n="Opis"><${Vnos} v=${o} na=${so} placeholder="Zimske počitnice"/><//><div><${Gumb} vrsta="glavni" disabled=${!a} onClick=${dodajP}>Dodaj proste dni<//></div><ul class="cist">${K.map(x => html`<li>${dat(x)}, ${pr[x]}<${Gumb} mali vrsta="tih" i="x" aria-label="Odstrani" onClick=${() => zapisi({ ['nastavitve/prosti/' + x]: null })}/></li>`)}</ul></section></div>`;
}
function Nastavitve() {
  const [o, so] = useState(() => { const n = S.nastavitve; return { ...n, uk: vrsteUkrepov(n).join('\n'), pr: pragi(n).map(([h, v]) => `${h}: ${v}`).join('\n') }; }), n = (k, v) => so({ ...o, [k]: v }), [e, se] = useState('');
  const vrsta = v => so({ ...o, vrsta: v, uk: UKREPI[v].join('\n'), pr: PRAGI[v].map(([h, x]) => `${h}: ${x}`).join('\n') });
  const shrani = async () => {
    se(''); const ur = +o.ur, ura = +o.ura, od = +o.odmor; if (!(ur >= 1 && ur <= 9)) return se('Število ur naj bo od 1 do 9.'); if (!(ura >= 1 && ura <= 60) || !(od >= 0 && od <= 30)) return se('Dolžina ure naj bo od 1 do 60 minut, odmora od 0 do 30.');
    const P = o.pr.split('\n').map(x => x.match(/^\s*(\d+)\s*:\s*(.+)$/)).filter(Boolean).map(m => ({ h: +m[1], v: m[2].trim() })), U = o.uk.split('\n').map(x => x.trim()).filter(Boolean); if (!U.length) return se('Vpiši vsaj en ukrep.');
    const { uk, pr, ...x } = o; await zapisi({ nastavitve: { ...x, prosti: S.nastavitve.prosti || null, ur, ura, odmor: od, ukrepi: U, pragi: P } }); obvesti('Nastavitve so shranjene. Dolžina ur velja od naslednjega šolskega dne.');
  };
  return html`<div class="mreza"><section class="list"><h2>Šola</h2><${Polje} n="Ime šole"><${Vnos} v=${o.sola} na=${v => n('sola', v)}/><//><${Polje} n="Naslov"><${Vnos} v=${o.naslov} na=${v => n('naslov', v)}/><//><${Polje} n="Ravnatelj ali ravnateljica"><${Vnos} v=${o.ravnatelj} na=${v => n('ravnatelj', v)}/><//><${Polje} n="Vrsta šole" pomoc="Zamenja seznam ukrepov in pragov"><${Preklop} v=${o.vrsta} na=${vrsta} m=${[['os', 'Osnovna šola'], ['ss', 'Srednja šola']]}/><//></section>
    <section class="list"><h2>Šolski dan</h2><div class="pol3"><${Polje} n="Ura (min)"><${Vnos} type="number" v=${o.ura} na=${v => n('ura', v)}/><//><${Polje} n="Odmor (min)"><${Vnos} type="number" v=${o.odmor} na=${v => n('odmor', v)}/><//><${Polje} n="Ur na dan"><${Vnos} type="number" v=${o.ur} na=${v => n('ur', v)}/><//></div><${Polje} n="Prvi šolski dan" pomoc=${S.dan ? 'Simulacija že teče, zato datuma ni mogoče spremeniti.' : ''}><${Vnos} type="date" v=${o.zacetek} na=${v => n('zacetek', v)} disabled=${!!S.dan}/><//><${Polje} n="Zadnji dan 1. ocenjevalnega obdobja"><${Izbira} v=${o.konecObd} na=${v => n('konecObd', v)} m=${[['01-15', '15. januar'], ['01-31', '31. januar']]}/><//><label class="kljuk"><input type="checkbox" checked=${o.prazniki !== false} onChange=${x => n('prazniki', x.target.checked)}/>Preskoči državne praznike</label></section>
    <section class="list"><h2>Vzgojni ukrepi</h2><${Polje} n="Vrste ukrepov, ena v vrstici"><${Besedilo} v=${o.uk} na=${v => n('uk', v)} rows="6"/><//><${Polje} n="Pragovi neopravičenih ur" pomoc="Število ur, dvopičje, ukrep. Ob prekoračitvi razrednik dobi predlog."><${Besedilo} v=${o.pr} na=${v => n('pr', v)} rows="4"/><//></section></div>${e && html`<p class="p-e">${e}</p>`}<div class="noga lep"><${Gumb} vrsta="glavni" onClick=${shrani}>Shrani nastavitve<//></div>`;
}
function Podatki() {
  const izvoz = async () => { const b = new Blob([JSON.stringify(await beri(''))], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `mindex_${S.dan?.datum || 'zacetek'}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
  const uvoz = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const v = JSON.parse(await f.text()); if (!v?.nastavitve || !v?.uporabniki || !v?.gesla) throw new Error('Datoteka ni varnostna kopija Mindexa.'); if (await potrdi('Obnovi iz kopije', 'Vsi trenutni podatki v bazi bodo zamenjani s podatki iz datoteke.', 'Obnovi podatke', true)) { await prepisi('', v); location.reload(); } } catch (x) { napaka(x); } };
  const nic = async () => { if (await potrdi('Ponastavi simulacijo', 'Izbrišejo se vsi šolski dnevi, vpisi, ocene, izostanki in ukrepi. Učitelji, razredi, učenci in urniki ostanejo. Tega ni mogoče razveljaviti.', 'Izbriši in začni znova', true)) { await zapisi({ dan: null, dnevi: null, delovniCas: null, leta: null, leto: null, motor: null }); location.reload(); } };
  return html`<div class="mreza"><section class="list"><h2>Varnostna kopija</h2><p>Kopija vsebuje celotno bazo, tudi zgoščena gesla. Hrani jo na varnem.</p><div class="orodja"><${Gumb} i="prenos" onClick=${izvoz}>Prenesi kopijo<//><label class="g"><${Ik} i="nalozi"/><span>Obnovi iz kopije</span><input type="file" accept="application/json,.json" hidden onChange=${uvoz}/></label></div></section><section class="list"><h2>Začni znova</h2><p>Simulacija se vrne na prvi šolski dan ${dat(S.nastavitve.zacetek)}. Postavitev šole ostane.</p><div><${Gumb} vrsta="nevarno" i="vrni" onClick=${nic}>Ponastavi simulacijo<//></div></section></div>`;
}
