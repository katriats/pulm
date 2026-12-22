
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

## 2026-12-21 — Esimene pulmakutse veebileht

- Issue: [#3](https://github.com/katriats/pulm/issues/3)
- Eesmärk: luua eestikeelne pulmakutse antud peoinfo põhjal.
- Muudatused: loodud botaanilise akvarelliga kohanduv avaleht, peo info, kaardilink, kalendrifail ja vastuse kopeerimise vorm. README-sse lisatud kasutusjuhis ja kujunduse lähteallikad.
- Kontrollid: uuritud pulmakutsete veebinäiteid, kontrollitud brauseris avalehe kujundust ja vastuse koostamist. Kontrollitud JavaScripti süntaksit, failiviiteid, ankruid, kuupäeva ja kalendriaega ning git diff --check tulemust.
- Tulemus: leht on avaldamiseks valmis. Vastus kopeeritakse korraldajale saatmiseks; automaatset vastuvõttu pole seadistatud. Avalik Pagesi aadress sõltub issue #2 aktiveerimisest.

## 2026-12-21 — Pagesi avaldamine kinnitatud

- Issue: [#2](https://github.com/katriats/pulm/issues/2)
- Eesmärk: kontrollida aktiveeritud GitHub Pagesi lehte.
- Muudatused: dokumenteeritud toimiva avaldamise kontroll.
- Kontrollid: GitHubi API näitas olekut built ning allikat main /docs. Avaleht ja lilleillustratsioon vastasid HTTP 200.
- Tulemus: Pages töötab aadressil https://katriats.github.io/pulm/.

## 2026-12-21 — Pulmapaiga akvarell avalehel

- Issue: [#4](https://github.com/katriats/pulm/issues/4)
- Eesmärk: lisada kasutaja antud akvarell pulmakutsele.
- Muudatused: uus pilt on avalehe põhillustratsioon. Pildiraam näitab tervet pilti ja kohandub ekraani laiusega. Varasem lilleillustratsioon kaunistab peoinfo jaotise pealkirja.
- Kontrollid: kontrollitud pildi mõõtmeid, brauseris avalehe paigutust ning pildi ja stiilide laadimist. Käivitatud git diff --check.
- Tulemus: maja ja paar on eelvaates tervikuna nähtavad.

## 2026-12-21 — Pulmakutse pildi kuvamise parandus

- Issue: [#5](https://github.com/katriats/pulm/issues/5)
- Eesmärk: parandada kasutaja brauseris puuduvat akvarelli ja vana pildiraami.
- Muudatused: lisatud uue nimega stiilifail ja väiksem JPEG-pilt. Avaleht viitab uutele failidele, et vältida vanade vahemälukoopiate kasutamist. Vana stiiliaadress suunab uuele stiilile.
- Kontrollid: varasem avalik pildifail vastas HTTP 200 ja avalik CSS sisaldas uut raami. JPEG-faili suurus on ligikaudu 0,6 MB. Käivitatud git diff --check.
- Tulemus: muudatused on valmis avaldamiseks. Avalikku lehte tuleb pärast avaldamist kontrollida.

## 2026-12-21 — Osalemisvastuste salvestamine

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: võimaldada külaliste vastuste salvestamist privaatsesse JSON-faili.
- Muudatused: lisatud Node.js server, sisendi kontroll, kaitstud JSON-eksport ja vormi saatmisloogika. README kirjeldab seadistamist. Pagesis jääb serveri aadressi puudumisel kasutusele vastuse kopeerimine.
- Kontrollid: Node’i test kontrollis salvestamist, korduste vältimist, päritolupiirangut ja ekspordi ligipääsu. Kohalikus brauseris salvestatud testvastus jõudis JSON-faili. Kontrollitud JavaScripti süntaksit ja git diff --check tulemust.
- Tulemus: kohalik salvestamine töötab. Avalikuks kasutuseks tuleb server majutada püsikettaga HTTPS-keskkonda ja määrata Pagesi jaoks API aadress.

## 2026-12-21 — GitHubi JSON-salvestuse tugi

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: võimaldada vastuste salvestamist GitHubi hoidlasse.
- Muudatused: lisatud GitHubi salvestusliides, eraldi andmeharu ja privaatse hoidla kontroll. Server kasutab salajast võtit. README kirjeldab seadistamist.
- Kontrollid: GitHub näitas, et katriats/pulm on avalik. Automaattestid kontrollisid kohaliku faili salvestust ja GitHubi liidese käitumist testvastustega, sealhulgas avaliku hoidla tõkestamist ja kirjutuskonflikti kordamist.
- Tulemus: kood toetab privaatset hoidlat. Reaalseid külaliste andmeid ei kirjutatud. Kasutuselevõtuks on vaja privaatset hoidlat ja majutatud HTTPS-serverit.

## 2026-12-21 — Avalik RSVP GitHub Actionsiga

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: kasutada kasutaja nõusolekul sama avalikku hoidlat ilma eraldi serverita.
- Muudatused: vorm suunab nõusoleku järel GitHubi eeltäidetud issue juurde. Actions salvestab kinnitatud vastused haru rsvp-data faili rsvps.json. Vorm ei kogu vabateksti. README kirjeldab avalikkust ja GitHubi konto vajadust.
- Kontrollid: viis Node’i testi läbisid sisendi, korduste, salvestuskonflikti ja varasema serverilahenduse kontrollid. Kontrollitud JavaScripti süntaksit ning git diff --check tulemust.
- Tulemus: lahendus on avaldamiseks valmis. Esimese päris vastuse järel tuleb kontrollida Actionsi töövoo edukust ja andmefaili.

## 2026-12-21 — Kontota osalemisvastused

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: võimaldada vastata ilma GitHubi kontota.
- Muudatused: avaldatud Sitesi vastuvõtuteenus D1 andmebaasiga. Vorm saadab nõusolekuga nime ja osalemisvaliku otse teenusele. Lisatud GitHub Actionsi sünkroonimine haru rsvp-data faili rsvps.json. Varasem GitHubi issue vormi töövoog on eemaldatud.
- Kontrollid: teenuse ehitus õnnestus. Avalik eksport ja vormitunnus vastasid HTTP 200, eelkontroll HTTP 204 ning vigane sisend HTTP 400. Seitse Node’i testi läbisid kontrolli.
- Tulemus: Pagesi ühendus ja GitHubi sünkroonimine on avaldamiseks valmis. Sünkroonimist tuleb pärast üleslaadimist käivitada ja kontrollida.

## 2026-12-21 — RSVP vormi lihtsustamine

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: eemaldada vormilt selgitustekst ja avaldamise nõusoleku märkeruut.
- Muudatused: eemaldatud mõlemad tekstid ja märkeruut. Vorm ja vastuvõtuteenus salvestavad vastuse ilma nõusolekuväljata. Avalik eksport ja GitHubi sünkroonimine säilivad.
- Kontrollid: JavaScripti süntaks, seitse olemasolevat Node’i testi ja git diff --check läbisid kontrolli. Vastuvõtuteenuse ehitus ja avaldamine õnnestusid.
- Tulemus: teenus on uuendatud. Pagesi muudatus avaldatakse koos selle sissekandega.

## 2026-12-21 — Kaaslase nimi vastusevormil

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: lisada valikuline kaaslase nime väli.
- Muudatused: vorm saadab kaaslase nime vastuvõtuteenusele. D1 migratsioon lisab valikulise veeru ning GitHubi sünkroonimine säilitab nime JSON-failis. README kirjeldab uut välja ja andmete avalikkust.
- Kontrollid: kaheksa Node.js testi ja vormiskripti süntaksikontroll õnnestusid. Teenuse ehitus ja avaldamine õnnestusid ning avalik eksport vastas edukalt.
- Tulemus: Pagesi muudatus on valmis üleslaadimiseks. Päris kaaslase nimega vastuse saatmist tootmiskeskkonnas ei katsetatud.

## 2026-12-21 — Vastuste kohene GitHubi salvestamine

- Issue: [#6](https://github.com/katriats/pulm/issues/6)
- Eesmärk: uuendada rsvps.json faili kohe vastuse esitamisel.
- Muudatused: vastuvõtuteenus kirjutab vastuse rsvp-data harusse piiratud tokeniga. Konflikti korral korratakse päringut. Ajastatud sünkroonimine jääb varuks ja vorm teatab viivitusest. Token lisati Sitesi salajasse seadistusse.
- Kontrollid: kümme Node.js testi ja vormiskripti süntaksikontroll õnnestusid. Teenuse ehitus ja avaldamine õnnestusid. Tokeniga kontrolliti GitHubi faili lugemist ning sama sisu Git blob’i kirjutamist.
- Tulemus: Pagesi muudatus on valmis üleslaadimiseks. Tervet päris külalise vastuse saatmist ei katsetatud. Token tuleb enne aegumist uuendada.

## 2026-12-21 — Katri ja Atsi nimed avalehel

- Issue: [#3](https://github.com/katriats/pulm/issues/3)
- Eesmärk: kuvada avalehel suurelt Katri ja Ats ning eemaldada senised nimetused.
- Muudatused: avalehe pealkiri ja brauseri pealkiri kasutavad nimesid. Päis kasutab initsiaale. Eemaldatud sissejuhatav silt ja uuendatud kalendrifaili pealkiri. Suure nime jaoks kohandatud kirjasuurust.
- Kontrollid: The KNOTi näitelehel oli nimede ja kuupäeva päis. Kümme Node.js testi ning pealkirjade ja kalendrifaili kontroll õnnestusid.
- Tulemus: muudatused on valmis Pagesis avaldamiseks.

## 2026-12-21 — Sujuv kerimine

- Issue: [#7](https://github.com/katriats/pulm/issues/7)
- Eesmärk: muuta hiirerattaga kerimine sujuvaks.
- Muudatused: lisatud kaadrite põhine kerimine, mis arvestab suunamuutusi ja lehe piire. Puuteplaadi väiksed sammud, vormid ja klaviatuur jäävad brauseri hallata. Vähendatud liikumise eelistusel animatsiooni ei kasutata.
- Kontrollid: 13 Node.js testi läbisid kontrolli, sealhulgas kerimise sihtpunkti ja vähendatud liikumise testid. Kontrollitud git diff --check tulemust.
- Tulemus: muudatus on valmis Pagesis avaldamiseks. Füüsilise hiirerattaga kerimist ei ole käsitsi kontrollitud.

## 2026-12-21 — Sujuvad teemavahetused ja parallaks

- Issue: [#8](https://github.com/katriats/pulm/issues/8)
- Eesmärk: muuta järgmise teema ilmumine kerimisel sujuvamaks.
- Muudatused: teemade sisu läbipaistvus ja asend muutuvad kerimise järgi. Avalehe pilt liigub kergelt parallaksina. Kitsal ekraanil ja vähendatud liikumise eelistusel jääb sisu stabiilseks. JavaScriptita on kogu sisu nähtav.
- Kontrollid: 15 Node.js testi läbisid kontrolli, sealhulgas teemade edenemise ja pildi liikumispiiride testid. Kontrollitud git diff --check tulemust.
- Tulemus: muudatus on valmis Pagesis avaldamiseks.

## 2026-12-21 — Vastuste haldusleht

- Issue: [#9](https://github.com/katriats/pulm/issues/9)
- Eesmärk: lisada sisselogimine ja vastuste haldamine.
- Muudatused: avaldatud eraldi haldusleht ja autentitud lisamise, muutmise ning kustutamise liidesed. Parool asub Sitesi salajases seadistuses. Sünkroonimine kasutab andmebaasi hetkeseisu, et kustutatud kirjed tagasi ei ilmuks. Avalehe jalusesse lisatud sisselogimislink.
- Kontrollid: 16 Node.js testi, JavaScripti süntaksikontroll, TypeScripti kontroll ja teenuse ehitus õnnestusid. Avaldatud teenuses kontrolliti sisselogimist, vastuste lugemist, vigase sisendi tõkestamist ja väljalogimist.
- Tulemus: Pagesi link on valmis avaldamiseks. Päris külaliste kirjete muutmist ja kustutamist tootmiskeskkonnas ei katsetatud.

## 2026-12-21 — Kirje juures muutmine

- Issue: [#10](https://github.com/katriats/pulm/issues/10)
- Eesmärk: avada muutmisvorm valitud külalise kirje juures.
- Muudatused: Muuda avab eeltäidetud vormi sama kirje sees. Tühista taastab kirje ja Salvesta uuendab seda. Uue külalise lisamine ning kustutamine säilivad.
- Kontrollid: JavaScripti süntaks ja TypeScripti kontroll õnnestusid.
- Tulemus: muudatus on valmis teenuses avaldamiseks ja brauseris kontrollimiseks.

## 2026-12-21 — Haldusvaate vahemälu

- Issue: [#10](https://github.com/katriats/pulm/issues/10)
- Eesmärk: vältida vana muutmisvormi kuvamist brauseri vahemälust.
- Muudatused: uus haldusvaade ja selle failid said versioonitud aadressid. Vana aadress suunab uuele vaatele.
- Kontrollid: brauseris oli esimesel avaldamisel vana vahemälukoopia. Teenuse uus HTML sisaldas uut vormi.
- Tulemus: uus aadress on valmis avaldamiseks ja brauseris kontrollimiseks.

## 2026-12-21 — Osalejate koguarv halduslehel

- Issue: [#11](https://github.com/katriats/pulm/issues/11)
- Eesmärk: näidata peole tulevate külaliste ja kaaslaste koguarvu.
- Muudatused: haldusvaade näitab koguarvu ning külaliste ja kaaslaste jaotust. Arv uueneb pärast lisamist, muutmist ja kustutamist. Mittetulevaid külalisi ning tühje kaaslase nimesid ei loeta.
- Kontrollid: kõik 18 automaattesti läbisid, JavaScripti süntaks ja teenuse ehitus õnnestusid. Avaldatud haldusvaates vastas kuvatud koguarv nähtud kirjetele.
- Tulemus: uus haldusvaade on teenuses avaldatud.

## 2026-12-21 — Kutse pulmapeole avalehel

- Issue: [#12](https://github.com/katriats/pulm/issues/12)
- Eesmärk: lisada avalehe tervitusplokki tekst „Kutse pulmapeole“.
- Muudatused: tekst lisati Katri ja Atsi nimede kohale, kasutades olemasolevat kujundust.
- Kontrollid: HTML-i kontroll kinnitas teksti olemasolu ja asukoha. Kõik 18 automaattesti läbisid ning git diff --check õnnestus.
- Tulemus: muudatus on valmis GitHub Pagesis avaldamiseks.

## 2026-12-21 — Peopaiga aadressi uuendus

- Issue: [#13](https://github.com/katriats/pulm/issues/13)
- Eesmärk: kuvada aadress kujul „Side tn 25, Luige, Harju maakond“.
- Muudatused: uuendatud peo info, asukoha jaotise, kaardilingi ning kalendrifyli aadress.
- Kontrollid: kontrollisin aadressi olemasolu HTML-is, kaardilingis ja kalendrifylis. Kõik 18 automaattesti läbisid ning git diff --check õnnestus.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-21 — E-posti teavituste ühendus

- Issue: [#14](https://github.com/katriats/pulm/issues/14)
- Eesmärk: saata korraldajale uue osalemiskinnituse kohta e-kiri.
- Muudatused: lisasin Google Apps Scripti vahendaja, teenuse ühenduse ja seadistusjuhise. Teavitus käivitub ainult uue tulekuga vastuse salvestamisel. Saatmise tõrge jätab vastuse alles.
- Kontrollid: 22 automaattesti läbisid, TypeScripti kontroll õnnestus. Google’i vahendaja autentimist ja kordustõket kontrollisin simulatsiooniga.
- Tulemus: ühendus vajab Google Apps Scripti veebirakenduse avaldamist ning salajaste keskkonnamuutujate seadistamist. Tegelikku e-kirja pole saadetud.

## 2026-12-21 — Ülemise menüüriba eemaldamine

- Issue: [#15](https://github.com/katriats/pulm/issues/15)
- Eesmärk: alustada avalehte kohe kutse sisuga.
- Muudatused: eemaldasin logo, menüü ja ülemise osalemisnupu. Kutse osalemisnupp jäi alles. Uuendasin kujundusfaili ja eemaldasin menüüriba stiilid.
- Kontrollid: HTML-i kontroll kinnitas menüüriba puudumise ja osalemisnupu olemasolu. Kõik 22 automaattesti läbisid ning git diff --check õnnestus.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Tervituse kirjakujundus

- Issue: [#16](https://github.com/katriats/pulm/issues/16)
- Eesmärk: kuvada tervitus musta püstkirjaga.
- Muudatused: muutsin tervituse värvi mustaks ja kirja püstiseks. Uuendasin kujundusfaili viite.
- Kontrollid: kontrollisin tervituse CSS-i väärtusi. Kõik 22 automaattesti läbisid ja git diff --check õnnestus.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Tärnisümbolite eemaldamine

- Issue: [#17](https://github.com/katriats/pulm/issues/17)
- Eesmärk: eemaldada avalehe dekoratiivsed tärnisümbolid.
- Muudatused: eemaldasin tärnid kuupäeva, lasteta peo teate ja jaluse juurest. Jaluses kasutasin kuupäeva eraldamiseks punkti. Eemaldasin kasutamata stiilid.
- Kontrollid: HTML-i muudatuste ülevaatus ja git diff --check õnnestusid. Kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Kuupäeva eemaldamine kutse ülaosast

- Issue: [#18](https://github.com/katriats/pulm/issues/18)
- Eesmärk: eemaldada tervituse alt korduv kuupäev ja kellaaeg.
- Muudatused: eemaldasin ülaosast kuupäevaploki ja eraldusjoone ning kasutamata stiilid. Peo üksikasjade aeg ja kalendrilingid säilisid.
- Kontrollid: HTML-i kontroll kinnitas muudatuse ulatuse. Kõik 22 automaattesti läbisid ning git diff --check õnnestus.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Vastamise nuppude viimine jalusesse

- Issue: [#19](https://github.com/katriats/pulm/issues/19)
- Eesmärk: viia osalemise ja kalendrisse lisamise nupud lehe lõppu.
- Muudatused: tõstsin mõlemad nupud kutse ülaosast jalusesse ja joondasin need keskele. Vormiga seotud atribuut ja kalendrilingi fail säilisid.
- Kontrollid: HTML-i muudatuste ülevaatus ja git diff --check õnnestusid. Kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Pildi kõrvalteksti eemaldamine

- Issue: [#20](https://github.com/katriats/pulm/issues/20)
- Eesmärk: eemaldada pildi kõrvalt tekst SUVI · 2027.
- Muudatused: eemaldasin kõrvalteksti ja selle stiili. Pilt säilis.
- Kontrollid: kontrollisin HTML-i, git diff --check õnnestus ja kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Vastamise nupud kohtumispaiga jaotise asemel

- Issue: [#21](https://github.com/katriats/pulm/issues/21)
- Eesmärk: asendada kohtumispaiga jaotis vastamise nuppudega ning eemaldada jaluse tervitus.
- Muudatused: eemaldasin kohtumispaiga jaotise ja jaluse tervituse. Tõstsin nupud jaotise asemele. Peo info aadressilingi suunasin otse kaardile.
- Kontrollid: vaatasin HTML-i ja stiilid üle. Git diff --check õnnestus ja kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Peo praktiline info

- Issue: [#22](https://github.com/katriats/pulm/issues/22)
- Eesmärk: lisada kingituse, parkimise ja vastamise tähtaja info.
- Muudatused: lisasin kolm infokaarti. Vastamise tähtajaks märkisin 2. mai 2027, kaks kuud enne pidu.
- Kontrollid: git diff --check õnnestus ja kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Lasteta peo teate asukoht

- Issue: [#23](https://github.com/katriats/pulm/issues/23)
- Eesmärk: kuvada lasteta peo teade peo üksikasjade pealkirja all.
- Muudatused: tõstsin teate pealkirja ja infokaartide vahele ning kohandasin vahesid.
- Kontrollid: kontrollisin teksti asukohta HTML-is. Git diff --check ja 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Peo info paigutuse täpsustus

- Issue: [#24](https://github.com/katriats/pulm/issues/24)
- Eesmärk: viia lasteta peo teade märgitud kohta ja lühendada vastamisnupu juures kuvatavat infot.
- Muudatused: tõstsin lasteta peo teate infokaartide alla. Parkimise juhis ja vastamise tähtaeg asuvad lühidalt vastamisnupu juures. Kingituse info säilis.
- Kontrollid: kontrollisin HTML-i järjekorda ja stiile. Git diff --check õnnestus ning kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Parkimisinfo tagasiviimine

- Issue: [#24](https://github.com/katriats/pulm/issues/24)
- Eesmärk: viia parkimisinfo tagasi peo üksikasjade juurde.
- Muudatused: tõstsin parkimisinfo Kingituse kõrvale ja kohandasin kaartide paigutust. Vastamise tähtaeg jäi nupu juurde.
- Kontrollid: kontrollisin HTML-i järjekorda ja stiile. Git diff --check õnnestus ning kõik 22 automaattesti läbisid.
- Tulemus: muudatus on valmis avaldamiseks.

## 2026-12-22 — Gmaili ajastatud teavitused

- Issue: [#14](https://github.com/katriats/pulm/issues/14)
- Eesmärk: valmistada ette Gmaili kaudu saadetavad osalemisteavitused.
- Muudatused: lisasin Google Apps Scripti variandi, mis kontrollib avalikku eksporti iga viie minuti järel, jätab esimesel käivitusel vanad vastused vahele ja kordab ebaõnnestunud saatmist. Lisasin seadistusjuhendi ja testid. Lõin Google’i kontol tühja projekti, skripti sisestamine jäi brauseri profiilide ligipääsupiirangu tõttu pooleli.
- Kontrollid: kõik 26 automaattesti läbisid ja git diff --check õnnestus.
- Tulemus: kood on valmis. Järgmisena tuleb kood ja manifest Google’i projekti kopeerida ning käivitada installNotifications ja kinnitada Google’i õigused. Tegelikku kirja saatmist pole kontrollitud.

## 2026-12-22 — Gmaili ühenduse seadistamine Sitesis

- Issue: [#14](https://github.com/katriats/pulm/issues/14)
- Eesmärk: ühendada Google Apps Scripti veebirakendus uute osalemiskinnituste teavitustega.
- Muudatused: lisasin Sitesi salajastesse seadistustesse veebirakenduse URL-i ja uue juhusliku ühise saladuse. Avaldasin olemasoleva teenuse versiooni uuesti. Saladus asub kopeerimiseks kohalikus piiratud õigustega failis väljaspool hoidlat.
- Kontrollid: Google’i aadress vastas tühjale päringule eitava JSON-vastusega. Sitesi avaldamine õnnestus ja mõlemad muutujad on seadistatud.
- Tulemus: Google’i projekti RSVP_RELAY_SECRET tuleb asendada sama kohaliku faili sisuga. Seejärel tuleb kontrollida tegelikku kirja saatmist.

## 2026-12-22 — Gmaili ühenduse kontroll

- Issue: [#14](https://github.com/katriats/pulm/issues/14)
- Eesmärk: kontrollida Google Apps Scripti teavituse saatmist pärast saladuse ühtlustamist.
- Muudatused: rakenduskoodi ei muutnud.
- Kontrollid: saatsin veebirakendusele ühe testpäringu ja sama päringu korduse. Mõlemad vastasid edukalt. Test ei loonud külalise kirjet.
- Tulemus: Google kinnitas saatmise. Saaja postkasti jõudmist ja päris vormist algavat tervet töövoogu pole veel kontrollitud.
