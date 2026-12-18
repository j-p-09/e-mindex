# Mindex

Učno okolje za vodenje šolske evidence: dnevnik z urnikom, redovalnica, opravičevanje odsotnosti, pohvale in vzgojni ukrepi ter PDF dokumenti. Namenjeno je vaji učiteljev z izmišljenimi podatki.

## Postavitev

1. **GitHub.** Naloži vsebino te mape v repozitorij, tako da je `index.html` v korenu. V Settings > Pages izberi Deploy from a branch, vejo `main` in mapo `/ (root)`.
2. **Firebase.** V konzoli odpri Realtime Database > Rules, prilepi vsebino `database.rules.json` in klikni Publish.
3. **Prva prijava.** Odpri stran GitHub Pages. Prvi obisk sam ustvari račun `administrator` in šifrant predmetov. Geslo takoj zamenjaj s klikom na svoje ime.
4. **Šola.** V Administraciji dodaj učitelje, razrede, učence in urnike ali uporabi Hitro postavitev.

Gradnja ni potrebna. Za lokalni preizkus zaženi `python3 -m http.server` in odpri `http://localhost:8000`.

## Kako teče šolski dan

- Prvi uporabnik, ki potrdi **Prihod na delo**, odpre dan. Ura traja 6 minut, odmor 1 minuto (Administracija > Nastavitve).
- **Odhod iz službe** kateregakoli uporabnika zaključi dan za vse. Naslednji prihod odpre naslednji šolski dan.
- Prvi dan je ponedeljek, 4. januar 2010. Vikendi, prazniki in poletne počitnice se preskočijo.
- Umetni učitelji vpišejo snov, odsotnosti, naloge, opombe in predloge ukrepov. Besedila vpisov se ne ponovijo.
- Ocena pri primarnem predmetu sproži ocene pri vseh umetnih učiteljih razreda. Vpisane so v roku ene šolske ure in so vedno drugačne od sprožilne ocene. Če se dan konča prej, se vpišejo ob zaključku.
- Opravičuje le razrednik. Razrednik in učitelj primarnega predmeta ne moreta biti umetna uporabnika.

Umetni učitelji delajo v brskalniku prijavljenega uporabnika. Če so vsi brskalniki zaprti, manjkajoče vpiše prvi, ki se spet prijavi.

## Varnost

Baza je dostopna vsem, ki poznajo njen naslov, ker aplikacija še ne uporablja Firebase Authentication. Pravice v vmesniku zato niso zaščita pred nekom, ki bi v bazo posegel neposredno. Ne vpisuj podatkov resničnih učencev ali gesel, ki jih uporabljaš drugje.

## Zgradba

| Datoteka | Vsebina |
| --- | --- |
| `js/config.js` | naslov baze |
| `js/baza.js` | povezava, stanje, prijava |
| `js/domena.js` | koledar, potek ur, pravila |
| `js/motor.js` | odpiranje dneva in umetni učitelji |
| `js/vsebine.js` | snovi, besedila, imena |
| `js/pdf.js` | dokumenti |
| `js/pogledi/` | zasloni |
| `vendor/` | Preact, htm, Firebase, jsPDF, jspdf-autotable |

Ikone: Lucide (ISC). Pisava: Figtree (OFL).
