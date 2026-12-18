// PDF dokumenti. Vse besedilo gre skozi cz(), zato v dokumentih ni sumnikov.
import { S, P, zdaj } from './baza.js';
import { ime, priimekIme, brezSumnikov, dat, datL, letoP, dec, povp, ucenciRazreda, dvt, DNEVI, VRSTE, OPISNE, dodaj, hhmm, stanjeUre, obdobje } from './domena.js';

const ZEL = [28, 74, 62], SIVA = [105, 120, 115], CRTA = [208, 217, 213], CRNA = [27, 42, 38], SVETLA = [241, 245, 243];
const RDECA = [184, 50, 42], MODRA = [34, 92, 160];
export const cz = s => brezSumnikov(s).replace(/[–—]/g, '-').replace(/[“”„»«]/g, '"').replace(/[’‘]/g, "'").replace(/…/g, '...').replace(/[^\x20-\x7e\n]/g, '');
let lib = null;
async function dok(naslov, pod = '', lezece = false) {
  lib ||= await import('../vendor/pdf.js');
  const d = new lib.jsPDF({ orientation: lezece ? 'l' : 'p', unit: 'mm', format: 'a4', compress: true });
  d.setProperties({ title: cz(naslov), author: cz(S.nastavitve.sola), creator: 'Mindex' });
  d.x0 = 16; d.sir = d.internal.pageSize.getWidth() - 32; d.vis = d.internal.pageSize.getHeight();
  d.nas = naslov; d.pod = pod; glava(d); return d;
}
const t = (d, s, x, y, o) => d.text(cz(s), x, y, o);
const barva = (d, b) => d.setTextColor(...b);
const pis = (d, v, k = 'normal', b = CRNA) => { d.setFont('helvetica', k); d.setFontSize(v); barva(d, b); };
function glava(d) {
  const W = d.internal.pageSize.getWidth();
  d.setFillColor(...ZEL); d.rect(0, 0, W, 4, 'F');
  // znak: odprta knjiga
  d.setDrawColor(...ZEL); d.setLineWidth(.7); d.lines([[6, 1.6], [0, 8], [-6, -1.6], [0, -8]], 16, 11, [1, 1], 'S', true); d.lines([[-6, 1.6], [0, 8], [6, -1.6], [0, -8]], 28, 11, [1, 1], 'S', true);
  pis(d, 10.5, 'bold'); t(d, S.nastavitve.sola, 33, 14.6);
  pis(d, 8.5, 'normal', SIVA); t(d, S.nastavitve.naslov || '', 33, 19);
  t(d, `Solsko leto ${letoP(P().sl)}`, W - 16, 14.6, { align: 'right' });
  t(d, `Datum izpisa: ${dat(danes())}`, W - 16, 19, { align: 'right' });
  d.setDrawColor(...CRTA); d.setLineWidth(.25); d.line(16, 25.5, W - 16, 25.5);
  pis(d, 17, 'bold', ZEL); t(d, d.nas, 16, 35.5); d.y = 39;
  if (d.pod) { pis(d, 10, 'normal', SIVA); const v = d.splitTextToSize(cz(d.pod), d.sir); d.text(v, 16, 41.5); d.y = 41.5 + v.length * 4.4; }
  d.y += 3;
}
const danes = () => S.dan?.datum || S.nastavitve.zacetek;
function noga(d) {
  const n = d.getNumberOfPages(), W = d.internal.pageSize.getWidth();
  for (let i = 1; i <= n; i++) {
    d.setPage(i); d.setDrawColor(...CRTA); d.setLineWidth(.25); d.line(16, d.vis - 13, W - 16, d.vis - 13);
    pis(d, 7.5, 'normal', SIVA); t(d, 'Mindex, ucno okolje za ucitelje. Podatki so izmisljeni in nimajo uradne veljave.', 16, d.vis - 8.6); t(d, `Stran ${i} od ${n}`, W - 16, d.vis - 8.6, { align: 'right' });
  }
  return d;
}
function prostor(d, v) { if (d.y + v > d.vis - 18) { d.addPage(); d.setFillColor(...ZEL); d.rect(0, 0, d.internal.pageSize.getWidth(), 4, 'F'); d.y = 16; } }
function novaStran(d, nas, pod) { d.addPage(); d.nas = nas; d.pod = pod; glava(d); }
function podnaslov(d, s) { prostor(d, 22); d.y += 5; pis(d, 12, 'bold'); t(d, s, 16, d.y); d.y += 3; }
function tabela(d, head, body, o = {}) {
  if (!body.length) { prostor(d, 12); pis(d, 9.5, 'normal', SIVA); t(d, o.prazno || 'Ni vpisov.', 16, d.y + 5); d.y += 9; return; }
  const c = x => x && typeof x === 'object' && 'content' in x ? { ...x, content: cz(x.content) } : cz(x ?? '');
  lib.autoTable(d, {
    startY: d.y, head: head ? [head.map(c)] : undefined, body: body.map(r => r.map(c)), theme: 'plain', margin: { left: 16, right: 16, top: 16, bottom: 18 },
    styles: { font: 'helvetica', fontSize: o.f || 9, cellPadding: o.pad || { top: 1.9, bottom: 1.9, left: 2, right: 2 }, textColor: CRNA, lineColor: CRTA, lineWidth: { bottom: .2 }, valign: 'middle', overflow: 'linebreak' },
    headStyles: { fillColor: ZEL, textColor: 255, fontStyle: 'bold', lineWidth: 0, fontSize: (o.f || 9) - .3, halign: 'left' }, alternateRowStyles: o.brezProg ? {} : { fillColor: SVETLA },
    columnStyles: o.st || {}, rowPageBreak: 'avoid', didParseCell: h => { if (h.section === 'head' && o.st?.[h.column.index]?.halign) h.cell.styles.halign = o.st[h.column.index].halign; o.celica?.(h); }, didDrawCell: o.risi,
    didDrawPage: h => { if (h.pageNumber > 1) { d.setFillColor(...ZEL); d.rect(0, 0, d.internal.pageSize.getWidth(), 4, 'F'); } },
  });
  d.y = d.lastAutoTable.finalY + 4;
}
function podatki(d, p) {
  const k = d.sir / 2, v = Math.ceil(p.length / 2); prostor(d, v * 7 + 4); d.setFillColor(...SVETLA); d.roundedRect(16, d.y, d.sir, v * 7 + 3.5, 1.5, 1.5, 'F');
  p.forEach(([a, b], i) => { const x = 20 + (i % 2) * k, y = d.y + 6.6 + (i / 2 | 0) * 7; pis(d, 8.5, 'normal', SIVA); t(d, a, x, y); pis(d, 9.5, 'bold'); t(d, b || '-', x + 31, y); });
  d.y += v * 7 + 6;
}
function podpisi(d, l, r) {
  prostor(d, 28); d.y += Math.min(20, d.vis - 18 - d.y - 11); const w = 62; d.setDrawColor(...SIVA); d.setLineWidth(.25);
  [[l, 16], [r, 16 + d.sir - w]].forEach(([p, x]) => { if (!p) return; d.line(x, d.y, x + w, d.y); pis(d, 9.5, 'bold'); t(d, p[0], x, d.y + 5); pis(d, 8.5, 'normal', SIVA); t(d, p[1], x, d.y + 9.2); });
  d.y += 12;
}
const pr = p => S.predmeti[p]?.k || '?', prN = p => S.predmeti[p]?.n || 'Neznan predmet', uI = u => ime(S.uporabniki[u]);
const raz = r => S.razredi[r], razrednik = r => uI(raz(r)?.razrednik);
const oceneNiz = a => a.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : x.ts - y.ts).map(o => o.v).join('  ');
const predmetiR = r => Object.keys(raz(r)?.predmeti || {}).sort((a, b) => a === raz(r).primarni ? -1 : b === raz(r).primarni ? 1 : pr(a).localeCompare(pr(b), 'sl'));
const STAT = { N: 'Caka', O: 'Opraviceno', X: 'Neopraviceno' };
const sez = o => Object.values(o || {});

// ---------- dokumenti ----------
export async function redovalnicaPredmet(r, p) {
  const d = await dok(`Redovalnica ${raz(r).ime}`, `${prN(p)}, uci ${uI(raz(r).predmeti[p]?.u)}`);
  const O = sez(P().ocene).filter(o => o.r === r && o.p === p), vse = [];
  const vr = ucenciRazreda(S, r).map((u, i) => {
    const a = O.filter(o => o.s === u.id), b = k => a.filter(o => o.ob === k); vse.push(...a.map(o => o.v)); const z = P().zakljucne[u.id]?.[p];
    return [i + 1, priimekIme(u), oceneNiz(b(1)), oceneNiz(b(2)), dec(povp(a.map(o => o.v))), z ? z.v : ''];
  });
  tabela(d, ['St.', 'Ucenec', '1. ocenjevalno obdobje', '2. ocenjevalno obdobje', 'Povprecje', 'Zakljuceno'], vr, { st: { 0: { cellWidth: 10, textColor: SIVA }, 1: { cellWidth: 50 }, 4: { halign: 'right', cellWidth: 20 }, 5: { halign: 'center', fontStyle: 'bold', cellWidth: 22 } } });
  podnaslov(d, 'Porazdelitev ocen'); const h = d.y + 3, mx = Math.max(1, ...[1, 2, 3, 4, 5].map(v => vse.filter(x => x === v).length));
  [5, 4, 3, 2, 1].forEach((v, i) => { const n = vse.filter(x => x === v).length, y = h + i * 6.4; pis(d, 9); t(d, `${v}  ${OPISNE[v]}`, 16, y + 3.6); d.setFillColor(...SVETLA); d.rect(48, y, 100, 4.6, 'F'); d.setFillColor(...(v === 1 ? RDECA : ZEL)); if (n) d.rect(48, y, 100 * n / mx, 4.6, 'F'); t(d, String(n), 151, y + 3.6); });
  d.y = h + 36; pis(d, 9, 'normal', SIVA); t(d, `Skupaj ocen: ${vse.length}. Povprecje: ${dec(povp(vse)) || '-'}.`, 16, d.y);
  podpisi(d, null, [uI(raz(r).predmeti[p]?.u), 'ucitelj predmeta']); return [noga(d), `redovalnica_${raz(r).ime}_${pr(p)}`];
}
export async function redovalnicaRazreda(r) {
  const d = await dok(`Redovalnica ${raz(r).ime}`, `Pregled vseh predmetov, razrednik ${razrednik(r)}`, true), pp = predmetiR(r);
  const vr = ucenciRazreda(S, r).map((u, i) => {
    const a = sez(P().ocene).filter(o => o.s === u.id);
    return [i + 1, priimekIme(u), ...pp.map(p => { const z = P().zakljucne[u.id]?.[p]; return a.filter(o => o.p === p).map(o => o.v).join(' ') + (z ? `  [${z.v}]` : ''); }), dec(povp(a.map(o => o.v)))];
  });
  tabela(d, ['St.', 'Ucenec', ...pp.map(pr), 'Povp.'], vr, { f: pp.length > 11 ? 7 : 8, st: { 0: { cellWidth: 9, textColor: SIVA }, 1: { cellWidth: 40 }, [pp.length + 2]: { halign: 'right', fontStyle: 'bold' } } });
  pis(d, 8.5, 'normal', SIVA); t(d, `Zakljucene ocene so v oglatih oklepajih. Primarni predmet razreda: ${prN(raz(r).primarni)}.`, 16, d.y + 2); return [noga(d), `redovalnica_${raz(r).ime}`];
}
function ucenecStran(d, s) {
  const u = S.ucenci[s], r = u.r, O = sez(P().ocene).filter(o => o.s === s), A = sez(P().odsotnosti).filter(o => o.s === s && o.v === 'O');
  podatki(d, [['Ucenec/-ka', ime(u)], ['Razred', raz(r)?.ime], ['Razrednik', razrednik(r)], ['Rojen/-a', dat(u.rojen)]]);
  podnaslov(d, 'Ocene');
  tabela(d, ['Predmet', 'Ucitelj', '1. obdobje', '2. obdobje', 'Povp.', 'Zaklj.'], predmetiR(r).map(p => { const a = O.filter(o => o.p === p), z = P().zakljucne[s]?.[p]; return [prN(p), uI(raz(r).predmeti[p].u), oceneNiz(a.filter(o => o.ob === 1)), oceneNiz(a.filter(o => o.ob === 2)), dec(povp(a.map(o => o.v))), z ? z.v : '']; }), { st: { 0: { cellWidth: 47 }, 1: { cellWidth: 37 }, 4: { halign: 'right', cellWidth: 14 }, 5: { halign: 'center', fontStyle: 'bold', cellWidth: 15 } } });
  podnaslov(d, 'Odsotnost'); const n = k => A.filter(a => a.st === k).length;
  podatki(d, [['Opravicene ure', String(n('O'))], ['Neopravicene', String(n('X'))], ['Cakajo', String(n('N'))], ['Zamude', String(sez(P().odsotnosti).filter(o => o.s === s && o.v === 'Z').length)]]);
  const U = sez(P().ukrepi).filter(x => x.s === s && x.st === 'izdan');
  if (U.length) { podnaslov(d, 'Vzgojni ukrepi'); tabela(d, ['Datum', 'Ukrep', 'Razlog'], U.map(x => [dat(x.di || x.d), x.vrsta, x.razlog]), { st: { 0: { cellWidth: 24 }, 1: { cellWidth: 40 } } }); }
  podpisi(d, [razrednik(r), 'razrednik'], ['', 'podpis starsev']);
}
export async function obvestilo(sid) { const u = S.ucenci[sid], d = await dok('Obvestilo o ocenah in prisotnosti', `Stanje na dan ${datL(danes())}`); ucenecStran(d, sid); return [noga(d), `obvestilo_${u.priimek}_${u.ime}`]; }
export async function obvestilaRazreda(r) {
  const d = await dok('Obvestilo o ocenah in prisotnosti', `Stanje na dan ${datL(danes())}`);
  ucenciRazreda(S, r).forEach((u, i) => { if (i) novaStran(d, d.nas, d.pod); ucenecStran(d, u.id); }); return [noga(d), `obvestila_${raz(r).ime}`];
}
export async function dnevnik(r, od, doo) {
  const d = await dok(`Dnevnik dela ${raz(r).ime}`, `Od ${dat(od)} do ${dat(doo)}. Razrednik: ${razrednik(r)}`); let bilo = 0;
  for (const z of sez(S.dnevi).sort((a, b) => a.datum < b.datum ? -1 : 1)) {
    if (z.datum < od || z.datum > doo) continue; const N = P().nacrti[z.datum] || {}, V = P().vpisi[z.datum] || {}, vr = [];
    for (let n = 1; n <= z.n; n++) {
      const k = `${r}_u${n}`, c = N[k], v = V[k]; if (!c) continue;
      const A = sez(P().odsotnosti).filter(o => o.d === z.datum && o.r === r && o.h === n), im = (f) => A.filter(f).map(o => S.ucenci[o.s] ? `${S.ucenci[o.s].priimek} ${S.ucenci[o.s].ime[0]}.` + (o.v === 'Z' ? ` (${o.m} min)` : '') : '').join(', ');
      const ni = (S.dnevi[z.datum].konec || zdaj()) < z.zacetek + (n - 1) * (z.u + z.o) * 60000;
      vr.push([n, pr(c.p), v ? `${v.zap}. ${v.snov}${v.naloga ? '\nDomaca naloga: ' + v.naloga : ''}${v.opomba ? '\nOpomba: ' + v.opomba : ''}` : ni ? 'Ura ni bila izvedena.' : 'Ura ni vpisana.', [im(o => o.v === 'O'), im(o => o.v === 'Z') && 'Zamude: ' + im(o => o.v === 'Z')].filter(Boolean).join('\n') || '-', uI(v?.u || c.u)]);
    }
    if (!vr.length) continue; bilo++; podnaslov(d, `${z.st}. solski dan, ${datL(z.datum)}`);
    tabela(d, ['Ura', 'Pred.', 'Ucna snov', 'Odsotni', 'Ucitelj'], vr, { f: 8.5, st: { 0: { cellWidth: 11, halign: 'center', fontStyle: 'bold' }, 1: { cellWidth: 14, fontStyle: 'bold' }, 3: { cellWidth: 42 }, 4: { cellWidth: 29 } } });
  }
  if (!bilo) { pis(d, 10, 'normal', SIVA); t(d, 'V izbranem obdobju ni solskih dni.', 16, d.y + 6); d.y += 10; }
  podpisi(d, null, [razrednik(r), 'razrednik']); return [noga(d), `dnevnik_${raz(r).ime}_${od}_${doo}`];
}
export async function odsotnosti(r) {
  const d = await dok(`Izostanki ${raz(r).ime}`, `Pregled do ${dat(danes())}. Razrednik: ${razrednik(r)}`), A = sez(P().odsotnosti).filter(o => o.r === r);
  const U = ucenciRazreda(S, r), vs = [0, 0, 0, 0];
  const vr = U.map((u, i) => { const a = A.filter(o => o.s === u.id), n = k => a.filter(o => o.v === 'O' && o.st === k).length, q = [n('O'), n('X'), n('N'), a.filter(o => o.v === 'Z').length]; q.forEach((x, j) => { vs[j] += x; }); return [i + 1, priimekIme(u), ...q, q[0] + q[1] + q[2]]; });
  const sr = { halign: 'right' }; vr.push(['', { content: 'Skupaj', styles: { fontStyle: 'bold' } }, ...vs, vs[0] + vs[1] + vs[2]].map(x => typeof x === 'number' ? { content: String(x), styles: { fontStyle: 'bold' } } : x));
  tabela(d, ['St.', 'Ucenec', { content: 'Opraviceno', styles: sr }, { content: 'Neopraviceno', styles: sr }, { content: 'Caka', styles: sr }, { content: 'Zamude', styles: sr }, { content: 'Vse ure', styles: sr }], vr, { st: { 0: { cellWidth: 10, textColor: SIVA }, 2: sr, 3: sr, 4: sr, 5: sr, 6: sr }, celica: h => { if (h.section === 'body' && h.column.index === 3 && +h.cell.raw > 0) h.cell.styles.textColor = RDECA; } });
  podpisi(d, null, [razrednik(r), 'razrednik']); return [noga(d), `izostanki_${raz(r).ime}`];
}
export async function odsotnostiUcenca(s) {
  const u = S.ucenci[s], d = await dok('Izostanki ucenca', `${ime(u)}, ${raz(u.r)?.ime}. Pregled do ${dat(danes())}`);
  const A = sez(P().odsotnosti).filter(o => o.s === s).sort((a, b) => a.d + a.h < b.d + b.h ? -1 : 1);
  tabela(d, ['Datum', 'Ura', 'Predmet', 'Vrsta', 'Stanje', 'Razlog'], A.map(o => [`${dat(o.d)} (${DNEVI[dvt(o.d)].slice(0, 3)})`, o.h + '.', prN(o.p), o.v === 'Z' ? `Zamuda ${o.m} min` : 'Odsotnost', STAT[o.st], o.razlog || '']), { st: { 0: { cellWidth: 34 }, 1: { cellWidth: 12 } }, celica: h => { if (h.section === 'body' && h.column.index === 4 && h.cell.raw === STAT.X) { h.cell.styles.textColor = RDECA; h.cell.styles.fontStyle = 'bold'; } } });
  podpisi(d, null, [razrednik(u.r), 'razrednik']); return [noga(d), `izostanki_${u.priimek}_${u.ime}`];
}
export async function ukrep(x) {
  const u = S.ucenci[x.s], d = await dok('Obvestilo o vzgojnem ukrepu', `Stevilka: ${x.stev || '-'}. Datum izdaje: ${dat(x.di || x.d)}`);
  podatki(d, [['Ucenec/-ka', ime(u)], ['Razred', raz(x.r)?.ime], ['Razrednik', razrednik(x.r)], ['Datum dogodka', dat(x.d)]]);
  d.y += 4; d.setDrawColor(...ZEL); d.setLineWidth(1); d.line(16, d.y, 16, d.y + 14); pis(d, 9, 'normal', SIVA); t(d, 'Izrecen ukrep', 21, d.y + 4); pis(d, 15, 'bold', ZEL); t(d, x.vrsta, 21, d.y + 11.5); d.y += 20;
  const ods = (n, b) => { prostor(d, 24); pis(d, 11, 'bold'); t(d, n, 16, d.y + 4); pis(d, 10.5); const v = d.splitTextToSize(cz(b), d.sir); d.text(v, 16, d.y + 10.5, { lineHeightFactor: 1.4 }); d.y += 14 + v.length * 5.3; };
  ods('Razlog', x.razlog); if (x.dogovor) ods('Dogovor in pomoc ucencu', x.dogovor);
  ods('Pojasnilo', 'Pred izrekom ukrepa je imel ucenec moznost, da pojasni svoje ravnanje. Starsi se lahko o ukrepu pogovorijo z razrednikom na govorilnih urah ali po predhodnem dogovoru.');
  podpisi(d, [uI(x.iz || x.u), S.razredi[x.r]?.razrednik === (x.iz || x.u) ? 'razrednik' : 'za solo'], [S.nastavitve.ravnatelj, 'vodstvo sole']);
  podpisi(d, ['', 'podpis ucenca'], ['', 'podpis starsev']); return [noga(d), `ukrep_${u.priimek}_${u.ime}_${x.di || x.d}`];
}
export async function vedenjeR(r) {
  const d = await dok(`Pohvale, opombe in ukrepi ${raz(r).ime}`, `Pregled do ${dat(danes())}`), uc = s => priimekIme(S.ucenci[s]);
  podnaslov(d, 'Izdani ukrepi'); tabela(d, ['Datum', 'Ucenec', 'Ukrep', 'Razlog'], sez(P().ukrepi).filter(x => x.r === r && x.st === 'izdan').sort((a, b) => a.ts - b.ts).map(x => [dat(x.di || x.d), uc(x.s), x.vrsta, x.razlog]), { st: { 0: { cellWidth: 22 }, 1: { cellWidth: 40 }, 2: { cellWidth: 36 } } });
  podnaslov(d, 'Pohvale in opombe'); tabela(d, ['Datum', 'Ucenec', 'Vrsta', 'Vpis', 'Ucitelj'], sez(P().opombe).filter(x => x.r === r).sort((a, b) => a.ts - b.ts).map(x => [dat(x.d), uc(x.s), x.t === 'P' ? 'Pohvala' : 'Opomba', x.b, uI(x.u)]), { f: 8.5, st: { 0: { cellWidth: 21 }, 1: { cellWidth: 34 }, 2: { cellWidth: 17 }, 4: { cellWidth: 30 } }, celica: h => { if (h.section === 'body' && h.column.index === 2) h.cell.styles.textColor = h.cell.raw === 'Pohvala' ? ZEL : RDECA; } });
  return [noga(d), `vedenje_${raz(r).ime}`];
}
export async function urnik(vrsta, id) {
  const n = +S.nastavitve.ur, r = vrsta === 'razred', d = await dok(`Urnik ${r ? raz(id).ime : uI(id)}`, r ? `Razrednik: ${razrednik(id)}${raz(id).ucilnica ? `. Maticna ucilnica: ${raz(id).ucilnica}` : ''}` : '', true), vr = [];
  for (let i = 1; i <= n; i++) vr.push([`${i}.`, ...[1, 2, 3, 4, 5].map(q => {
    if (r) { const p = S.urnik[id]?.['d' + q]?.['u' + i]; return p ? `${prN(p)}\n${uI(raz(id).predmeti?.[p]?.u)}` : ''; }
    return Object.keys(S.razredi).filter(x => { const p = S.urnik[x]?.['d' + q]?.['u' + i]; return p && raz(x).predmeti?.[p]?.u === id; }).map(x => `${raz(x).ime}  ${pr(S.urnik[x]['d' + q]['u' + i])}${raz(x).ucilnica ? `\n${raz(x).ucilnica}` : ''}`).join('\n');
  })]);
  const w = (d.sir - 14) / 5; tabela(d, ['Ura', 'Ponedeljek', 'Torek', 'Sreda', 'Cetrtek', 'Petek'], vr, { f: 9, pad: { top: 2.6, bottom: 2.6, left: 2.5, right: 2 }, st: { 0: { cellWidth: 14, fontStyle: 'bold', halign: 'center' }, 1: { cellWidth: w }, 2: { cellWidth: w }, 3: { cellWidth: w }, 4: { cellWidth: w }, 5: { cellWidth: w } }, celica: h => { if (h.section === 'body') h.cell.styles.minCellHeight = 13; } });
  pis(d, 8.5, 'normal', SIVA); t(d, `Ura traja ${S.nastavitve.ura} min, odmor ${S.nastavitve.odmor} min.`, 16, d.y + 1); return [noga(d), `urnik_${r ? raz(id).ime : S.uporabniki[id].priimek}`];
}
export async function seznam(r) {
  const d = await dok(`Seznam ucencev ${raz(r).ime}`, `Razrednik: ${razrednik(r)}`);
  tabela(d, ['St.', 'Priimek in ime', 'Spol', 'Datum rojstva', 'Skrbnik', ''], ucenciRazreda(S, r).map((u, i) => [i + 1, priimekIme(u), u.spol === 'z' ? 'Z' : 'M', dat(u.rojen), u.skrbnik || '', '']), { st: { 0: { cellWidth: 11, textColor: SIVA }, 1: { cellWidth: 55, fontStyle: 'bold' }, 2: { cellWidth: 13 } } }); return [noga(d), `seznam_${raz(r).ime}`];
}
export async function delovniCas(uid) {
  const d = await dok('Evidenca delovnega casa', uid ? uI(uid) : 'Vsi uporabniki'), vr = []; let sk = 0;
  for (const k of Object.keys(S.delovniCas).sort()) for (const u in S.delovniCas[k]) { if (uid && u !== uid) continue; const c = S.delovniCas[k][u], m = c.o ? (c.o - c.p) / 60000 : null; sk += m || 0; vr.push([dat(k), DNEVI[dvt(k)], uI(u), hhmm(c.p), hhmm(c.o) || 'na delu', m == null ? '' : `${m / 60 | 0} h ${Math.round(m % 60)} min`]); }
  tabela(d, ['Datum', 'Dan', 'Uporabnik', 'Prihod', 'Odhod', 'Prisotnost'], vr); pis(d, 10, 'bold'); t(d, `Skupaj: ${sk / 60 | 0} h ${Math.round(sk % 60)} min`, 16, d.y + 3); return [noga(d), 'delovni_cas'];
}
export async function prijavniList(u, geslo) {
  const d = await dok('Prijavni podatki', 'Osebni list za prvo prijavo. Geslo po prijavi zamenjajte pod svojim imenom.');
  podatki(d, [['Uporabnik', ime(u)], ['Vloga', u.admin ? 'administrator' : 'ucitelj'], ['Uporabnisko ime', u.uporabnisko], ['Geslo', geslo]]); return [noga(d), `prijava_${u.uporabnisko}`];
}
