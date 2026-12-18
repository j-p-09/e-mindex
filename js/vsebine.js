// Vsebine, iz katerih umetni ucitelji sestavljajo vpise. Vsak predmet: tema|podteme.
import { nakljucje } from './domena.js';

const T = {
MAT: `Ulomki|razširjanje in krajšanje;seštevanje z različnimi imenovalci;deljenje ulomkov;ulomki na številski premici
Odstotki|osnova in delež;popusti in podražitve;odstotni krogi;sklepni račun
Linearna funkcija|smerni koeficient;začetna vrednost;risanje grafa;presečišče premic
Pitagorov izrek|uporaba v kvadratu;uporaba v enakostraničnem trikotniku;razdalja med točkama;besedilne naloge
Potence|množenje potenc z enako osnovo;potenciranje potenc;znanstveni zapis števil;kvadrati in kvadratni koreni
Izrazi s spremenljivkami|združevanje podobnih členov;množenje veččlenikov;izpostavljanje;vrednost izraza
Enačbe|ekvivalentno preoblikovanje;enačbe z oklepaji;enačbe z ulomki;reševanje problemov z enačbo
Krog|obseg kroga;ploščina kroga;dolžina krožnega loka;ploščina izseka
Geometrijska telesa|površina prizme;prostornina valja;mreža piramide;sestavljena telesa
Obdelava podatkov|aritmetična sredina;mediana in modus;tortni prikaz;razpršenost podatkov
Podobnost|razmerje dolžin;podobni trikotniki;delitev daljice;merilo na zemljevidu
Verjetnost|poskusi in izidi;relativna frekvenca;nemogoč in gotov dogodek;napovedovanje izidov`,
SLJ: `Realistična novela|literarni liki;dogajalni prostor in čas;pripovedovalec;družbeno ozadje
Lirska pesem|pesniške podobe;rima in ritem;razpoloženje lirskega subjekta;primerjava dveh pesmi
Uradno vabilo|zgradba besedila;vljudnostne formule;popravljanje napak;samostojen zapis
Glagol|glagolski vid;naklon;glagolske oblike;raba v besedilu
Podredno zložena poved|predmetni odvisnik;prislovni odvisniki;postavljanje vejice;pretvarjanje stavčnih členov
Romantika|življenje in delo Franceta Prešerna;sonetna oblika;motiv domovine;tema neuslišane ljubezni
Intervju|priprava vprašanj;odprta in zaprta vprašanja;zapis odgovorov;vloga spraševalca
Besedotvorje|korenska beseda;sestavljenke;zloženke;tvorjenje pridevnikov
Dramsko besedilo|didaskalije;dramski trikotnik;vloge in dialog;komično in tragično
Pravopis|velika začetnica;pisanje skupaj in narazen;ločila v premem govoru;prevzete besede
Razprava|trditev in utemeljitev;navajanje virov;zgradba odstavka;povzemanje
Domače branje|oznaka osrednjega lika;sporočilo dela;zaporedje dogodkov;osebno mnenje`,
TJA: `Present perfect|experiences;for and since;compared with past simple;irregular participles
Conditionals|first conditional;second conditional;giving advice;mixed exercises
Reported speech|statements;questions;reporting verbs;time expressions
Environment|recycling;climate vocabulary;a class survey;writing an opinion paragraph
Travel and transport|at the airport;asking for directions;booking a room;a travel blog
Passive voice|present simple passive;past simple passive;how things are made;newspaper headlines
Health and body|at the doctor;healthy habits;giving instructions;listening for detail
Letters and e-mails|formal opening and closing;linking words;asking for information;proofreading
Modal verbs|obligation;permission;deduction;school rules
Reading|skimming;finding key details;guessing meaning from context;summarising a story
Countries and cultures|English-speaking countries;festivals;famous landmarks;a short presentation
Comparison|comparatives;superlatives;as ... as;describing pictures`,
NEM: `Meine Familie|svojilni zaimki;opis družinskih članov;poklici;družinsko drevo
Tagesablauf|ločljivi glagoli;ura in časovni izrazi;besedni red;zapis svojega dneva
Essen und Trinken|naročanje v restavraciji;jedilnik;tožilnik;pogovor pri mizi
Perfekt|pomožnika haben in sein;pravilni glagoli;nepravilni glagoli;pripoved o koncu tedna
In der Stadt|predlogi kraja;opis poti;javne ustanove;branje zemljevida
Kleidung|barve in vzorci;primerjava;nakupovanje;opis osebe
Wetter und Jahreszeiten|vremenska napoved;meseci;primerna oblačila;načrt izleta
Schule|šolski predmeti;urnik;naklonski glagoli;pravila v razredu
Freizeit|hobiji;izražanje mnenja;vabilo prijatelju;slušno razumevanje
Reisen|prevozna sredstva;načrtovanje poti;razglednica;dajalnik s predlogi`,
ZGO: `Stari Egipt|vloga Nila;družbena piramida;pisava in znanost;verovanje in grobnice
Antična Grčija|atenska demokracija;Šparta in Atene;olimpijske igre;mitologija
Rimsko cesarstvo|republika in cesarstvo;rimske ceste na Slovenskem;vsakdanje življenje;propad cesarstva
Srednji vek|fevdalni odnosi;življenje na gradu;nastanek mest;cehi in obrt
Humanizem in renesansa|nova podoba človeka;umetnost in znanost;tiskarstvo;širjenje idej
Reformacija|Martin Luther;Primož Trubar;prve slovenske knjige;protireformacija
Geografska odkritja|vzroki za odprave;Kolumbova pot;posledice za staroselce;kolonialna trgovina
Industrijska revolucija|parni stroj;delavski položaj;rast mest;železnica na Slovenskem
Razsvetljenstvo|prosvetljeni vladarji;obvezno šolanje;Linhart in Vodnik;enciklopedija
Arheologija|delo na terenu;vrste virov;datiranje najdb;najdišča v okolici
Pomlad narodov|zahteve meščanstva;program Zedinjena Slovenija;tabori;čitalnice`,
GEO: `Alpski svet|ledeniško preoblikovanje;poselitev dolin;turizem;varovanje voda
Kras|kraške jame;presihajoča jezera;vodni viri;raba tal
Obpanonski svet|termalni vrelci;kmetijstvo;reke in poplave;vinogradništvo
Podnebje|podnebni dejavniki;klimogram;toplotni pasovi;vetrovi
Prebivalstvo|starostna piramida;selitve;gostota poselitve;urbanizacija
Azija|monsuni;riževe terase;velemesta;naravni viri
Afrika|rastlinski pasovi;puščave;rudna bogastva;oskrba z vodo
Orientacija|topografski zemljevid;kompas in azimut;merilo;risanje skice poti
Litosferske plošče|potresi;vulkani;nastanek gorovij;varnost ob potresu
Evropske pokrajine|Sredozemlje;Severna Evropa;Srednja Evropa;primerjava dveh držav`,
BIO: `Celica|živalska in rastlinska celica;mikroskopiranje;naloge celičnih organelov;delitev celice
Prebavila|pot hrane;encimi;uravnotežena prehrana;zdravje zob
Dihala in krvožilje|izmenjava plinov;zgradba srca;krvne skupine;utrip pred naporom in po njem
Dedovanje|dominantni in recesivni znaki;križanje;kromosomi;rodovnik
Ekosistem gozda|prehranjevalni splet;kroženje snovi;vplivi človeka;popis vrst
Čutila|zgradba očesa;sluh in ravnotežje;refleksi;poskus s tipom
Rastline|fotosinteza;zgradba cveta;razširjanje semen;prevajanje vode
Nevretenčarji|členonožci;mehkužci;prilagoditve okolju;določevalni ključ
Evolucija|naravni izbor;fosili;prilagoditve;sorodstvo med vrstami
Okostje in mišice|vrste sklepov;zgradba kosti;drža telesa;mišični pari`,
KEM: `Zgradba atoma|delci v atomu;elektronska razporeditev;izotopi;modeli atoma skozi čas
Periodni sistem|skupine in periode;alkalijske kovine;halogeni;napoved lastnosti
Kemijske vezi|ionska vez;kovalentna vez;polarnost molekul;kristalna zgradba
Kemijska reakcija|reaktanti in produkti;urejanje enačb;zakon o ohranitvi mase;energijske spremembe
Raztopine|masni delež;topnost;vpliv temperature;računske naloge
Kisline in baze|lestvica pH;naravni indikatorji;nevtralizacija v vsakdanu;soli
Ogljikovodiki|alkani;poimenovanje;modeli molekul;nafta kot vir
Varno delo|znaki za nevarnost;laboratorijski pribor;zapis poskusa;ravnanje z odpadki
Ločevanje zmesi|filtriranje;destilacija;kromatografija;kristalizacija
Polimeri|naravni polimeri;plastika v vsakdanu;recikliranje;lastnosti materialov`,
FIZ: `Enakomerno gibanje|hitrost;graf poti;pretvarjanje enot;povprečna hitrost
Sile|merjenje z vzmetno tehtnico;ravnovesje sil;trenje;prikaz z vektorjem
Tlak|tlak trdnih teles;tlak v tekočini;zračni tlak;vzgon
Delo in energija|kinetična energija;potencialna energija;moč;pretvorbe energije
Električni krog|vezava porabnikov;merjenje napetosti;upor;Ohmov zakon
Svetloba|odboj;lom;leče;senca in polsenca
Toplota|temperaturne lestvice;prehajanje toplote;specifična toplota;izolacija
Vesolje|Osončje;Lunine mene;letni časi;gravitacija
Nihanje in zvok|frekvenca;hitrost zvoka;odmev;glasnost
Gostota|merjenje prostornine;računanje gostote;plavanje teles;primerjava snovi`,
NAR: `Snovi v naravi|agregatna stanja;zmesi in čiste snovi;kroženje vode;lastnosti prsti
Celična zgradba živega|delo z mikroskopom;enoceličarji;tkiva;risanje preparata
Energija|obnovljivi viri;prenos toplote;poraba doma;sončna energija
Svetloba in zvok|barve svetlobe;nastanek sence;višina tona;zaščita sluha
Kamnine|magmatske kamnine;usedline;kamninski krog;določanje kamnin
Človek in okolje|odpadki;onesnaževanje zraka;čista voda;varstvo narave
Rastline in živali|ekosistem travnika;življenjski krog žuželk;razmnoževanje rastlin;prezimovanje
Valovanje|valovi na vodi;potresni valovi;poskus z vzmetjo;prenos informacij`,
DRU: `Domači kraj|opis naselja;znamenitosti;dejavnosti ljudi;skica okolice
Zemljevid|legenda;strani neba;barve na zemljevidu;določanje lege
Skupnost|pravila v skupini;otrokove pravice;reševanje sporov;sodelovanje
Preteklost|časovni trak;življenje babic in dedkov;zgodovinski viri;muzej
Promet|varna pot v šolo;prometni znaki;kolesarska oprema;vrste prevoza
Slovenske pokrajine|gorski svet;primorski svet;narodne jedi;ljudsko izročilo`,
DKE: `Pravice in dolžnosti|otrokove pravice;odgovornost v razredu;reševanje primera;šolska pravila
Skupnost in sodelovanje|vloge v skupini;dogovarjanje;prostovoljstvo;načrt akcije
Mediji|vrste medijev;preverjanje informacij;oglas in novica;varna raba spleta
Poklici|moje sposobnosti;delovni dan;intervju z zaposlenim;načrtovanje šolanja
Medsebojni odnosi|prijateljstvo;poslušanje;reševanje nesporazumov;medvrstniška pomoč
Potrošnja|želje in potrebe;načrt porabe žepnine;kakovost izdelka;odgovorno nakupovanje`,
LUM: `Perspektiva|ptičja perspektiva;očišče in obzornica;risba ulice;notranji prostor
Barvni kontrasti|toplo-hladni kontrast;komplementarni pari;tihožitje;abstraktna kompozicija
Grafika|linorez;suha igla;odtis in matrica;serija odtisov
Kiparstvo|glina;relief;žična konstrukcija;človeška figura v gibanju
Arhitektura|maketa bivalnega prostora;stavbni slogi;fasada;načrt šolskega dvorišča
Portret|sorazmerja obraza;risba z ogljem;izraz;avtoportret
Oblikovanje|plakat;tipografija;embalaža;znak za šolski klub`,
GUM: `Ritem|zapis ritma;lastna glasbila;ostinato;sinkopa
Glasbena romantika|samospev;programska glasba;Fryderyk Chopin;poslušanje klavirske skladbe
Ljudska glasba|ljudska glasbila;večglasno petje;plesi slovenskih pokrajin;zapisovanje ljudskih pesmi
Orkester|godala;pihala;tolkala;vloga dirigenta
Opera|libreto;pevski glasovi;uvertura;Wolfgang Amadeus Mozart
Petje|dihalne vaje;kanon;dvoglasje;intonacija
Jazz|improvizacija;swing;zasedbe;blues lestvica`,
ŠPO: `Atletika|nizki start;tek na 60 metrov;skok v daljino z zaletom;štafetna predaja
Košarka|vodenje žoge;met na koš iz mesta;podaje v gibanju;igra 3 na 3
Odbojka|zgornji odboj;spodnji servis;sprejem servisa;igra na skrajšanem igrišču
Gimnastika|preval naprej in nazaj;stoja ob steni;preskok koze;ravnotežje na gredi
Rokomet|strel s tal;obramba v coni;vodenje in podaja;igra z igralcem več
Vzdržljivost|tek v naravi;merjenje srčnega utripa;krožna vadba;tek v različnem tempu
Ples|osnovni koraki;skupinska koreografija;družabni plesi;gibanje ob glasbi
Nogomet|vodenje z notranjim delom stopala;podaja in sprejem;strel na vrata;mala igra`,
TIT: `Tehnična risba|kotiranje;pravokotna projekcija;izometrija;črte in merila
Les|lastnosti lesa;žaganje in brušenje;lesne zveze;izdelava stojala
Umetne snovi|krivljenje akrila;vrste plastike;varno rezanje;izdelek po načrtu
Električni tok|preprost krog;stikala;svetilka iz odpadne embalaže;varnost pri delu
Gonila|zobniška gonila;jermenska gonila;model vozila;prestavno razmerje
Kovine|lastnosti pločevine;vrtanje;upogibanje;površinska zaščita`,
RAC: `Algoritmi|zaporedje ukazov;pogojni stavek;zanke;diagram poteka
Programiranje|spremenljivke;funkcije;iskanje napak;preprosta igra
Preglednice|formule;sklici na celice;grafikoni;razvrščanje podatkov
Omrežja|zgradba interneta;naslovi IP;varna gesla;zasebnost
Spletne strani|zgradba HTML;oblikovanje s CSS;povezave in slike;objava strani
Večpredstavnost|urejanje slik;zvočni posnetek;avtorske pravice;predstavitev projekta
Podatki|dvojiški zapis;stiskanje;podatkovne baze;velikost datotek`,
GOS: `Prehrana|prehranska piramida;sestava jedilnika;branje deklaracij;načrt zdravega zajtrka
Priprava jedi|merjenje sestavin;toplotna obdelava;juha iz zelenjave;pogrinjek
Tekstil|vrste vlaken;vzdrževanje oblačil;osnovni šivi;izdelek iz blaga
Ekonomika gospodinjstva|družinski proračun;varčevanje z energijo;načrt nakupa;ločevanje odpadkov`,
PSI: `Zaznavanje|čutni pragovi;zaznavne prevare;pozornost;vpliv pričakovanj
Spomin|delovni spomin;strategije učenja;pozabljanje;poskus s seznamom besed
Osebnost|teorije osebnosti;samopodoba;temperament;vprašalniki
Motivacija|hierarhija potreb;notranja motivacija;postavljanje ciljev;vztrajnost`,
SOC: `Socializacija|družina;vrstniška skupina;družbene vloge;norme in vrednote
Kultura|kulturna raznolikost;simboli;subkulture;vpliv množičnih medijev
Raziskovanje družbe|anketa;opazovanje;vzorčenje;etika raziskovanja
Družbena neenakost|sloji;mobilnost;enake možnosti;branje statističnih podatkov`,
FIL: `Uvod v filozofijo|čudenje in vprašanje;mit in logos;Sokratov dialog;pojem resnice
Etika|etika vrlin;dolžnost;posledice dejanj;moralna dilema
Spoznanje|čuti in razum;dvom;utemeljevanje;Platonova prispodoba o votlini
Logika|sklepanje;napake v argumentih;silogizem;analiza besedila`,
SPL: `Uvodni sklop|temeljni pojmi;pregled gradiva;povezava s predznanjem;primeri iz prakse
Samostojno raziskovanje|izbira vprašanja;iskanje virov;zapis ugotovitev;predstavitev
Projektno delo|načrt dela;razdelitev nalog;izvedba;vrednotenje rezultata
Ponavljanje sklopa|ključni pojmi;naloge po postajah;miselni vzorec;medsebojno preverjanje
Praktično delo|priprava pripomočkov;izvedba po navodilih;opazovanje;izboljšave
Uporaba znanja|reševanje problema;delo z besedilom;primerjava primerov;sklepi`,
};

export const PREDMETI = [
  ['SLJ', 'Slovenščina', '#C2413B'], ['MAT', 'Matematika', '#2563A8'], ['TJA', 'Angleščina', '#7A4FB3'], ['NEM', 'Nemščina', '#A8741A'],
  ['ZGO', 'Zgodovina', '#8C5A3C'], ['GEO', 'Geografija', '#2E8B6B'], ['BIO', 'Biologija', '#4B8F2F'], ['KEM', 'Kemija', '#0E8A9C'],
  ['FIZ', 'Fizika', '#4655C4'], ['NAR', 'Naravoslovje', '#5E9434'], ['DRU', 'Družba', '#B0663B'], ['DKE', 'Domovinska in državljanska kultura in etika', '#6B6F8C'],
  ['LUM', 'Likovna umetnost', '#C24F8A'], ['GUM', 'Glasbena umetnost', '#9A4BA0'], ['ŠPO', 'Šport', '#D06A1F'], ['TIT', 'Tehnika in tehnologija', '#57707F'],
  ['RAC', 'Računalništvo', '#3A7D8C'], ['GOS', 'Gospodinjstvo', '#B5892B'], ['PSI', 'Psihologija', '#A05A78'], ['SOC', 'Sociologija', '#5C7A52'], ['FIL', 'Filozofija', '#6C5AA0'],
].map(([k, n, b]) => ({ k, n, b }));

const banka = {};
function teme(v) {
  const k = T[v] ? v : 'SPL';
  return banka[k] ||= T[k].split('\n').map(x => { const [t, s] = x.split('|'); return { t, s: s.split(';') }; });
}

const OBLIKE = [
  'Obravnava nove snovi: {t} – {s}', '{T}: {s}', 'Uvod v sklop {t}, poudarek: {s}', 'Utrjevanje znanja: {t} – {s}', '{T} – {s}, vaje v parih',
  '{T}: {s}, delo v skupinah', 'Ponavljanje in poglabljanje: {t} ({s})', '{T} – {s}, reševanje nalog na tabli', '{T}: {s}, samostojno delo z učbenikom',
  'Preverjanje znanja: {t}, {s}', '{T} – {s}, delo po postajah', 'Razlaga in primeri: {t} – {s}', '{T}: {s}, razprava v razredu', '{T}: {s}, izdelava miselnega vzorca',
  '{T} – {s}, predstavitve učencev', 'Analiza napak in dopolnitev: {t} – {s}', '{T}: {s}, naloge različnih težavnosti', '{T} – {s}, delo z delovnim listom',
  'Povezovanje znanja: {t} in {s2}', '{T}: {s} in {s2}', 'Nadaljevanje: {t} – {s}', '{T} – {s}, kviz ob koncu ure', '{T}: {s}, primeri iz vsakdanjega življenja',
  'Priprava na ocenjevanje: {t} – {s}', '{T} – {s}, medvrstniško poučevanje', '{T}: {s}, zapis v zvezek in utrjevanje', '{T} – {s}, ogled posnetka in pogovor', '{T}: od {s} do {s2}',
];
const NALOGE = [
  'DZ str. {a}, naloge {x}, {y} in {z}', 'UČB str. {a}, vprašanja {x}–{z}', 'Reši delovni list št. {n} ({s})', 'Zapiši {m} primerov: {s}', 'Ponovi snov: {t}, str. {a}–{b}',
  'Dokončaj nalogo {x} na str. {a}', 'Pripravi kratko predstavitev: {s}', 'V zvezek odgovori na {m} vprašanj (str. {a})', 'Preberi str. {a}–{b} in izpiši ključne pojme', 'Izdelaj miselni vzorec: {t}',
];
const OPOMBE_URE = [
  'Razred je pri uri dobro sodeloval.', 'Trije učenci so bili brez zvezka.', 'Ura je potekala v računalniški učilnici.', 'Zadnjih nekaj minut namenjenih vprašanjem učencev.',
  'Del ure izveden na prostem.', 'Nemir ob začetku ure, nato zbrano delo.', 'Skupine nadaljujejo prihodnjo uro.', 'Razdeljeno dodatno gradivo za ponavljanje.', 'Napovedano preverjanje znanja.',
  'Učenci so pokazali dobro predznanje.', 'Ogled filma prestavljen na naslednjo uro.', 'Potrebno bo dodatno utrjevanje.',
];
const KDAJ = ['Med razlago', 'Pri skupinskem delu', 'Med samostojnim delom', 'Ob začetku ure', 'Proti koncu ure', 'Med preverjanjem znanja', 'Pri delu v parih', 'Med predstavitvijo sošolcev'];
const SLABO = [['je klepetal', 'je klepetala'], ['je uporabljal telefon', 'je uporabljala telefon'], ['je motil sošolce', 'je motila sošolce'], ['ni upošteval navodil', 'ni upoštevala navodil'], ['je brez dovoljenja vstal', 'je brez dovoljenja vstala'], ['je zavrnil delo', 'je zavrnila delo'], ['je neprimerno odgovarjal', 'je neprimerno odgovarjala'], ['ni imel pripomočkov', 'ni imela pripomočkov'], ['je metal papirčke', 'je metala papirčke'], ['je jedel', 'je jedla'], ['se je prepiral s sošolcem', 'se je prepirala s sošolko']];
const PO_SLABO = ['Opozorjen na pravila.|Opozorjena na pravila.', 'Po opozorilu je vedenje popravil.|Po opozorilu je vedenje popravila.', 'Kljub opozorilu je nadaljeval.|Kljub opozorilu je nadaljevala.', 'Sledil je pogovor po uri.', 'Dogovorjeno, da se ne ponovi.'];
const DOBRO = [['je pomagal sošolcu', 'je pomagala sošolki'], ['je odlično sodeloval', 'je odlično sodelovala'], ['je predlagal izvirno rešitev', 'je predlagala izvirno rešitev'], ['je vodil skupino', 'je vodila skupino'], ['je pripravil dodatno gradivo', 'je pripravila dodatno gradivo'], ['je vztrajno reševal zahtevne naloge', 'je vztrajno reševala zahtevne naloge'], ['je jasno razložil postopek', 'je jasno razložila postopek'], ['je prostovoljno uredil učilnico', 'je prostovoljno uredila učilnico']];
const PO_DOBRO = ['Pohvala za trud.', 'Zgled razredu.', 'Opazen napredek.', 'Pohvala tudi za odnos do sošolcev.', 'Lepo delo.'];
const DRUGO = ['Izdelek', 'Govorni nastop', 'Seminarska naloga', 'Projektna naloga', 'Praktično delo', 'Plakat', 'Poročilo'];
const OTROK = { m: ['sin', 'sina', 'je bil', 'zbolel', 'Otrok'], z: ['hči', 'hčerke', 'je bila', 'zbolela', 'Hči'] };
const RAZLOGI = ['vročina', 'prehlad', 'bolečine v trebuhu', 'močan glavobol', 'pregled pri zdravniku', 'obisk zobozdravnika', 'viroza', 'nujna družinska obveznost', 'bolečine v grlu', 'poškodba gležnja pri treningu', 'pregled pri okulistu', 'vnetje ušesa'];
const DVOM = ['Iz osebnih razlogov.', 'Ni mu bilo do pouka.|Ni ji bilo do pouka.', 'Zaspal je in je ostal doma.|Zaspala je in je ostala doma.', 'Razlog pojasnimo kasneje.', 'Avtobus je zamudil in se je vrnil domov.|Avtobus je zamudila in se je vrnila domov.'];
const POZDRAV = ['Spoštovani,', 'Pozdravljeni,', 'Lepo pozdravljeni,', 'Dober dan,'];
const ZAKLJUCEK = ['Prosim, da odsotnost opravičite.', 'Prosimo za opravičilo izostanka.', 'Lepo prosim za razumevanje in opravičilo ur.', 'Zamujeno snov bo prepisal iz zvezka sošolcev.|Zamujeno snov bo prepisala iz zvezka sošolk.', 'Hvala in lep pozdrav.'];

const velika = s => s[0].toUpperCase() + s.slice(1);
const spol = (s, z) => { const [a, b] = s.split('|'); return z === 'z' && b ? b : a; };
const mala = t => /^(Present|Environment|Travel|Passive|Health|Letters|Modal|Reading|Countries|Conditionals|Reported|Comparison|Meine|Tages|Essen|Perfekt|In der|Kleidung|Wetter|Schule|Freizeit|Reisen|Stari|Pitag|Alp|Afr|Azij)/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
const pisi = (p, o) => p.replace(/\{(\w+)\}/g, (_, k) => o[k]);

export function tema(r, v) {
  const x = r.iz(teme(v)), s = r.iz(x.s); let s2 = r.iz(x.s); if (s2 === s) s2 = x.s[(x.s.indexOf(s) + 1) % x.s.length];
  return { T: x.t, t: mala(x.t), s, s2 };
}
export const ucnaSnov = (r, v) => { const t = tema(r, v); return { besedilo: velika(pisi(r.iz(OBLIKE), t)), t }; };
export function domacaNaloga(r, t) {
  const a = r.med(8, 148), x = r.med(1, 5), y = x + r.med(1, 3);
  return pisi(r.iz(NALOGE), { ...t, a, b: a + r.med(1, 4), x, y, z: y + r.med(1, 4), n: r.med(1, 60), m: r.med(5, 9) });
}
const NADALJEVANJE = ['Prihodnjo uro nadaljujemo: {s}.', 'Dodatno utrditi: {s}.', 'Največ vprašanj: {s}.', 'Dobro usvojeno: {s}.', 'Za ponavljanje pripraviti: {s}.', 'Manj časa kot načrtovano: {s}.'];
export const opombaUre = (r, t) => `${r.iz(OPOMBE_URE)} ${pisi(r.iz(NADALJEVANJE), t)}`;
export const vedenje = (r, dobro, z, t) => `${r.iz(KDAJ)}${r() < .5 ? ` (${t.s})` : ''} ${r.iz(dobro ? DOBRO : SLABO)[z === 'z' ? 1 : 0]}. ${spol(r.iz(dobro ? PO_DOBRO : PO_SLABO), z)}`;
const USTNO = ['{T} – {s}, pogovor ob primeru', '{T} – {s}, razlaga s svojimi besedami', '{T}: {s} in {s2}', '{T} – {s}, naloga na tabli', '{T} – {s}, tri vprašanja', '{T} – {s}, primerjava in utemeljitev', '{T} – {s}, uporaba v novem primeru', '{T} – {s}, povzetek sklopa', '{T} – {s}, delo s slikovnim gradivom', '{T} – {s}, ključni pojmi'];
const DELEZ = [0, [.18, .49], [.5, .62], [.63, .76], [.77, .89], [.9, 1]];
/** Opis ocene. Tocke se ujemajo z oceno. */
export function opisOcene(r, v, vrsta, ocena) {
  const t = tema(r, v), m = r.med(20, 60), [a, b] = DELEZ[ocena] || [], tock = ocena ? `, ${r.med(Math.ceil(m * a), Math.floor(m * b))} od ${m} točk` : '';
  return vrsta === 'P' ? `${t.T}: ${t.s}, ${t.s2}${tock}` : vrsta === 'U' ? pisi(r.iz(USTNO), t) + (r() < .5 ? tock : '') : `${r.iz(DRUGO)}: ${t.s}${tock}`;
}
export function opraviciloStarsev(r, u, dat) {
  const o = OTROK[u.spol === 'z' ? 'z' : 'm'], dvom = r() < .16;
  const razlog = r.iz(RAZLOGI);
  const jedro = dvom ? `${u.ime}, ${dat}: ${spol(r.iz(DVOM), u.spol)}` : r.iz([
    `${o[0] === 'sin' ? 'Sin' : 'Hči'} ${u.ime} dne ${dat} ni prisostvoval${u.spol === 'z' ? 'a' : ''} pouku. Razlog: ${razlog}.`,
    `${u.ime} je ${dat} manjkal${u.spol === 'z' ? 'a' : ''} pri pouku (${razlog}).`,
    `Sporočam razlog za odsotnost ${o[1]} ${dat}: ${razlog}.`,
  ]);
  return { b: `${r.iz(POZDRAV)} ${jedro[0].toLowerCase() + jedro.slice(1)} ${spol(r.iz(ZAKLJUCEK), u.spol)}`.replace(/, (sin|hči) /, (m, x) => `, ${x} `).replace(new RegExp(', ' + u.ime.toLowerCase() + ' '), `, ${u.ime} `), razlog: dvom ? '' : razlog };
}
export const obrazlozitev = (r, z) => `${r.iz(KDAJ)} ${r.iz(SLABO)[z === 'z' ? 1 : 0]}. ${r.iz(['Vedenje se ponavlja.', 'Predhodna opozorila niso zalegla.', 'Pogovor po uri ni prinesel dogovora.', 'Pouk je bil zato prekinjen.'])}`;

// ---------- imena ----------
export const IMENA = {
  m: 'Luka Nik Jan Žan Jakob Mark Filip Anže Matic Tim David Žiga Rok Tilen Gašper Aljaž Nejc Miha Blaž Jure Vid Lovro Maks Oskar Bor Jaka Urban Domen Tadej Val Martin Gal Izak Patrik Erik Matija Benjamin Teo Leon Svit'.split(' '),
  z: 'Nika Zala Eva Sara Lana Ana Neža Maja Lara Tina Ema Hana Mia Klara Julija Pia Živa Manca Teja Ajda Kaja Iza Tjaša Brina Nina Lucija Maša Katja Špela Petra Vita Zoja Taja Ula Anja Lina Gaja Rebeka Tara Karolina'.split(' '),
};
export const PRIIMKI = 'Novak Horvat Krajnc Zupančič Potočnik Kovač Mlakar Vidmar Kos Golob Turk Kralj Božič Korošec Bizjak Zupan Hribar Kotnik Kavčič Rozman Kastelic Oblak Petek Hočevar Kolar Žagar Košir Koren Klemenčič Zajc Medved Knez Zorko Pirc Hafner Kuhar Petrič Pavlin Kobal Tomažič Uršič Ramšak Sever Jerman Majcen Rupnik Breznik Jereb Močnik Bezjak Babič Dolenc Lah Perko Lesjak Cerar Furlan Pečnik Erjavec Vovk Mrak Jug Logar Primožič Skok Štrukelj Žnidaršič Gorjup Likar Resnik Humar Sušnik Tratnik Vodopivec Lipovšek Bregar'.split(' ');
export function osebe(n, zasedeno = new Set()) {
  const r = nakljucje(String(Math.random()) + Date.now()); const v = [];
  for (let i = 0; v.length < n && i < n * 60; i++) {
    const s = r() < .5 ? 'm' : 'z', o = { ime: r.iz(IMENA[s]), priimek: r.iz(PRIIMKI), spol: s }, k = o.ime + o.priimek;
    if (zasedeno.has(k)) continue; zasedeno.add(k); v.push(o);
  }
  return v;
}
