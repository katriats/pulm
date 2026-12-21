
## 2026-12-21 — Projekti alusdokumendid

- Issue: [#1](https://github.com/katriats/pulm/issues/1)
- Eesmärk: luua pulmalehe arenduse tööjuhised, ülevaade ja tegevuslogi.
- Muudatused: lisatud `AGENTS.md` töökorraldusega, täiendatud `README.md` projekti kirjelduse ja dokumentatsiooni linkidega ning loodud `logi.md`.
- Kontrollid: loetud hoidla algne README, kontrollitud avatud ja suletud issue’sid ning vaadatud loodud juhised ja README üle. Käivitatud `git diff --check`.
- Tulemus: alusdokumendid on eraldi harus ja ootavad heakskiitu. Järgmine samm on muudatuste ülevaatus.

## 2026-12-21 — Avaldamise loa täpsustus

- Issue: [#1](https://github.com/katriats/pulm/issues/1)
- Eesmärk: kajastada kasutaja kinnitust ja püsivat üleslaadimise luba.
- Muudatused: täpsustatud AGENTS.md juhiseid nii, et kontrollitud muudatused võib edaspidi üles laadida eraldi kinnitust ootamata.
- Kontrollid: kontrollitud kohaliku ja kaug-hoidla seisu ning käivitatud git diff --cached --check enne täpsustust.
- Tulemus: dokumendid on avaldamiseks kinnitatud.

## 2026-12-21 — GitHub Pagesi ettevalmistus

- Issue: [#2](https://github.com/katriats/pulm/issues/2)
- Eesmärk: võimaldada pulmalehe avaldamist GitHub Pagesis.
- Muudatused: lisatud docs/index.html eestikeelse avalehega ning README-sse avaldamisjuhis.
- Kontrollid: kontrollitud HTML-i põhielemente ja käivitatud git diff --cached --check. Hoidla on privaatne ning praegusel kontol puudub administraatoriõigus.
- Tulemus: failid on avaldamiseks valmis. Pagesi seadistus ja avaliku aadressi kontroll on veel ees.

## 2026-12-21 — Pagesi seadistuse kontroll

- Issue: [#2](https://github.com/katriats/pulm/issues/2)
- Eesmärk: lubada Pagesi avaldamine ja kontrollida lehe kättesaadavust.
- Muudatused: proovitud GitHubi API kaudu määrata allikaks main-haru docs-kaust.
- Kontrollid: API tagastas seadistamisel ja lugemisel HTTP 404. Kasutaja õiguste kontroll näitas, et praegusel kontol puudub hoidla administraatoriõigus.
- Tulemus: Pagesi aktiveerimine jäi pooleli. Hoidla administraator peab seadetes valima Settings → Pages → Deploy from a branch → main → /docs. Avaliku lehe kontroll tuleb teha pärast aktiveerimist.

- Avaliku aadressi kontroll: https://katriats.github.io/pulm/ tagastas HTTP 404. Pages ei ole veel kättesaadav.
