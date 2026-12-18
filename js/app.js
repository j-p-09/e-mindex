import { render } from '../vendor/jedro.js';
import { html, useState, useEffect, Ik, Gumb, Polje, Vnos, Izbira, Okna, Obvestila, odpri, zapri, obvesti, potrdi, jaz, jeSkrbnik, naDelu, razrednikOd } from './ui.js';
import { S, useStanje, zazeni, zdaj, prijava, obnoviSejo, odjava, odpriArhiv, beri, preveriGeslo, zamenjajGeslo } from './baza.js';
import { stanjeUre, zacUre, datL, mmss, ime, letoP, hhmm, solskoLeto } from './domena.js';
import { prihod, odhod, zazeniMotor, ustaviMotor } from './motor.js';
import { Domov, cakajoce } from './pogledi/domov.js';
import { Dnevnik } from './pogledi/dnevnik.js';
import { Redovalnica } from './pogledi/redovalnica.js';
import { Odsotnosti } from './pogledi/odsotnosti.js';
import { Ukrepi } from './pogledi/ukrepi.js';
import { Ocenjevanja } from './pogledi/ocenjevanja.js';
import { Dokumenti } from './pogledi/dokumenti.js';
import { Administracija } from './pogledi/admin.js';

const POGLEDI = { domov: ['Domov', 'dom', Domov], dnevnik: ['Dnevnik', 'dnevnik', Dnevnik], redovalnica: ['Redovalnica', 'redovalnica', Redovalnica], odsotnosti: ['Odsotnosti', 'odsotnosti', Odsotnosti], ukrepi: ['Pohvale in ukrepi', 'ukrepi', Ukrepi], ocenjevanja: ['Ocenjevanja', 'ocenjevanja', Ocenjevanja], dokumenti: ['Dokumenti PDF', 'dokumenti', Dokumenti], admin: ['Administracija', 'admin', Administracija] };
const pot = () => { const [a, ...b] = location.hash.replace(/^#\/?/, '').split('/'); return [POGLEDI[a] ? a : 'domov', b]; };

// ---------- zvonec ----------
let zvok = false; try { zvok = localStorage.getItem('mindex_zvok') === '1'; } catch { /* brez shrambe */ }
function zazvoni() { try { const a = new AudioContext(); [0, .22, .44].forEach(z => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1180; g.gain.setValueAtTime(.0001, a.currentTime + z); g.gain.exponentialRampToValueAtTime(.16, a.currentTime + z + .01); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + z + .2); o.connect(g).connect(a.destination); o.start(a.currentTime + z); o.stop(a.currentTime + z + .22); }); setTimeout(() => a.close(), 1200); } catch { /* brez zvoka */ } }
addEventListener('zvonec', e => { if (!S.jaz) return; const u = e.detail; if (zvok && ['ura', 'odmor', 'konec'].includes(u.tip)) zazvoni(); if (u.tip === 'ura') obvesti(`Začela se je ${u.st}. ura.`); if (u.tip === 'konec') obvesti('Zadnja ura se je končala.'); if (u.tip === 'zaprt') obvesti('Šolski dan je zaključen.'); });

function Tabla() {
  const [, f] = useState(0), [z, sz] = useState(zvok); useEffect(() => { const i = setInterval(() => f(x => x + 1), 500); return () => clearInterval(i); }, []);
  const d = S.dan, u = stanjeUre(d, zdaj()), tu = naDelu();
  const prisotni = d?.odprt ? Object.entries(S.delovniCas[d.datum] || {}).filter(([, c]) => !c.o).map(([k]) => ime(S.uporabniki[k])) : [];
  const pridi = async () => { obvesti(await prihod() ? 'Šolski dan je odprt. Začela se je 1. ura.' : 'Prihod je zabeležen.'); };
  const odidi = async () => { if (await potrdi('Odhod iz službe', 'S tvojim odhodom se šolski dan zaključi za vse. Ure, ki se še niso začele, odpadejo. Ob naslednjem prihodu bo naslednji šolski dan.', 'Odidi in zaključi dan', true)) await odhod(); };
  const napis = { nic: 'Šolski dan še ni odprt', zaprt: 'Šolski dan je zaključen', konec: 'Pouk je končan', ura: `${u.st}. ura`, odmor: `Odmor po ${u.st}. uri` }[u.tip];
  return html`<div class="tabla"><div class="t-l"><span class="t-d">${d ? `${d.st}. šolski dan, ${datL(d.datum)}` : 'Pripravljeni na prvi šolski dan'}</span><strong class="t-n">${napis}${u.ost != null && html`<span class="t-c">${mmss(u.ost)}</span>`}</strong></div>
    <div class="trak" role="img" aria-label=${napis}>${d?.odprt ? Array.from({ length: d.n }, (_, i) => { const n = i + 1, mim = u.tip === 'konec' || n < u.st || (n === u.st && u.tip === 'odmor'), zd = n === u.st && u.tip === 'ura'; return html`<div key=${n} class=${'tu ' + (mim ? 'mim' : zd ? 'zdaj' : '')}><span>${n}.</span><i style=${`width:${mim ? 100 : zd ? u.del * 100 : 0}%`}></i><small>${hhmm(zacUre(d, n))}</small></div>`; }) : html`<p class="t-p">${d ? 'Naslednji prihod na delo odpre nov šolski dan.' : 'Prvi prihod na delo odpre šolski dan in zažene uro.'}</p>`}</div>
    <div class="t-g">${prisotni.length > 0 && html`<span class="t-pr" title=${prisotni.join(', ')}><${Ik} i="osebe" v=${16}/>${prisotni.length}</span>`}<${Gumb} i=${z ? 'zvonec' : 'zvonecne'} vrsta="kreda" aria-label=${z ? 'Izklopi zvonec' : 'Vklopi zvonec'} title=${z ? 'Zvonec je vklopljen' : 'Zvonec je izklopljen'} onClick=${() => { zvok = !zvok; sz(zvok); try { localStorage.setItem('mindex_zvok', zvok ? '1' : '0'); } catch { /* brez shrambe */ } if (zvok) zazvoni(); }}/>${tu ? html`<${Gumb} i="odjava" vrsta="kreda rob" onClick=${odidi}>Odhod iz službe<//>` : html`<${Gumb} i="prihod" vrsta="rumen" onClick=${pridi}>Prihod na delo<//>`}</div></div>`;
}

function Prijava() {
  const [i, si] = useState(''), [g, sg] = useState(''), [e, se] = useState(''), [d, sd] = useState(false);
  const poslji = async x => { x.preventDefault(); sd(true); se(''); try { if (!await prijava(i, g)) se('Uporabniško ime ali geslo ni pravo. Preveri velike in male črke.'); } catch (n) { se('Baza se ne odziva: ' + n.message); } sd(false); };
  return html`<main class="prijava"><form onSubmit=${poslji}><div class="znak"><${Znak}/><span>Mindex</span></div><h1>${S.nastavitve.sola}</h1><${Polje} n="Uporabniško ime"><${Vnos} v=${i} na=${si} autocomplete="username" autocapitalize="none" required/><//><${Polje} n="Geslo" napaka=${e}><${Vnos} v=${g} na=${sg} type="password" autocomplete="current-password" required/><//><button class="g glavni sirok" disabled=${d}>${d ? 'Preverjam' : 'Prijava'}</button></form><p>Učno okolje za vajo. Ne vpisuj podatkov resničnih učencev.</p></main>`;
}
const Znak = () => html`<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 7.5 15 10v16L4 23.5z" fill="currentColor"/><path d="M28 7.5 17 10v16l11-2.5z" fill="var(--rumena)"/></svg>`;

function MojRacun() {
  const [s, ss] = useState(''), [a, sa] = useState(''), [b, sb] = useState(''), [e, se] = useState('');
  const shrani = async () => { se(''); if (a.length < 8) return se('Novo geslo naj ima vsaj 8 znakov.'); if (a !== b) return se('Novi gesli se ne ujemata.'); if (!await preveriGeslo(S.jaz, s)) return se('Trenutno geslo ni pravo.'); await zamenjajGeslo(S.jaz, a); zapri(); obvesti('Geslo je zamenjano.'); };
  return html`<div class="kup"><p class="siv">${ime(jaz())}, uporabniško ime <b>${jaz().uporabnisko}</b></p><${Polje} n="Trenutno geslo"><${Vnos} type="password" v=${s} na=${ss} autocomplete="current-password"/><//><${Polje} n="Novo geslo" pomoc="Vsaj 8 znakov"><${Vnos} type="password" v=${a} na=${sa} autocomplete="new-password"/><//><${Polje} n="Ponovi novo geslo" napaka=${e}><${Vnos} type="password" v=${b} na=${sb} autocomplete="new-password"/><//><div class="noga"><${Gumb} vrsta="glavni" onClick=${shrani}>Zamenjaj geslo<//></div></div>`;
}

function App() {
  useStanje(); const [p, sp] = useState(pot()), [m, sm] = useState(false), [seja, ss] = useState(false);
  useEffect(() => { const h = () => { sp(pot()); sm(false); scrollTo(0, 0); }; addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  useEffect(() => { if (S.pripravljeno && !seja) obnoviSejo().catch(() => {}).then(() => ss(true)); }, [S.pripravljeno]);
  useEffect(() => { S.jaz ? zazeniMotor() : ustaviMotor(); }, [S.jaz]);
  useEffect(() => { document.title = `${POGLEDI[p[0]][0]} | Mindex`; }, [p]);
  if (S.napaka) return html`<main class="prijava"><form><h1>Baza ne dovoli dostopa</h1><p>V konzoli Firebase odpri Realtime Database, zavihek Rules, prilepi vsebino datoteke <b>database.rules.json</b> in klikni Publish. Nato osveži to stran.</p><p class="siv">Sporočilo baze: ${S.napaka}</p><button class="g glavni sirok" type="button" onClick=${() => location.reload()}>Osveži stran</button></form></main>`;
  if (!S.pripravljeno || !seja) return html`<main class="prijava"><p class="nalaga">Povezujem se z bazo …</p></main>`;
  if (!S.jaz || !jaz()) return html`<${Prijava}/><${Obvestila}/>`;
  const [k, arg] = p, sme = k !== 'admin' || jeSkrbnik(), Pogled = POGLEDI[sme ? k : 'domov'][2];
  const st = cakajoce(), leta = [...new Set([S.L.sl, ...Object.keys(S.dnevi).map(solskoLeto)])].sort().reverse();
  return html`<div class=${'okvir ' + (m ? 'odprt' : '')}>
    <nav class="stranska" aria-label="Glavni meni"><a class="znak" href="#/domov"><${Znak}/><span>Mindex</span></a>
      ${Object.entries(POGLEDI).filter(([x]) => x !== 'admin' || jeSkrbnik()).map(([x, [n, i]]) => html`<a key=${x} class="nav" href=${'#/' + x} aria-current=${x === k ? 'page' : null}><${Ik} i=${i}/><span>${n}</span>${st[x] ? html`<b class="st">${st[x]}</b>` : ''}</a>`)}
      <div class="s-dno">${leta.length > 1 && html`<${Polje} n="Šolsko leto"><${Izbira} v=${S.arhiv?.sl || S.L.sl} na=${odpriArhiv} m=${leta.map(l => [l, letoP(l)])}/><//>`}
        <button type="button" class="jaz" onClick=${() => odpri(MojRacun, { n: 'Moj račun', sirina: 440 })}><span class="krog">${jaz().ime[0]}${jaz().priimek[0]}</span><span><b>${ime(jaz())}</b><small>${jeSkrbnik() ? 'administrator' : razrednikOd().length ? `razrednik ${razrednikOd().map(r => S.razredi[r].ime).join(', ')}` : 'učitelj'}</small></span></button>
        <button type="button" class="nav" onClick=${() => { odjava(); }}><${Ik} i="odjava"/><span>Odjava iz aplikacije</span></button></div></nav>
    <div class="senca" onClick=${() => sm(false)}></div>
    <div class="vsebina"><div class="m-vrh"><${Gumb} i="meni" vrsta="tih" aria-label="Meni" onClick=${() => sm(!m)}/><b>${POGLEDI[k][0]}</b></div><${Tabla}/>${!S.povezan && html`<div class="zapora">Ni povezave z bazo. Vpisi se shranijo, ko se povezava vrne.</div>`}<main class="stran-v" key=${k}>${S.L.nalozeno ? html`<${Pogled} arg=${arg}/>` : html`<p class="nalaga">Nalagam šolsko leto …</p>`}</main></div></div><${Okna}/><${Obvestila}/>`;
}
addEventListener('unhandledrejection', e => console.error(e.reason));
zazeni(); render(html`<${App}/>`, document.getElementById('app'));
