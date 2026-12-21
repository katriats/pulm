# Pulm

Pulma ja pulmakutsete teemaline veebilehe projekt.

## Projekti seis

Pulmakutse on avaldatud GitHub Pagesis. Vastuste salvestamiseks on lisatud eraldi Node.js server.

## Dokumentatsioon

- [AGENTS.md](AGENTS.md) kirjeldab arenduse töökorraldust, GitHubi issue’de ja harude kasutamist.
- [logi.md](logi.md) sisaldab arendustegevuste ja kontrollide ajalugu.

## Arendamine

Enne muudatusi loe tööjuhiseid ja tegevuslogi ning leia GitHubist seotud issue. Projekti ülesandeid saab jälgida [issue’de lehel](https://github.com/katriats/pulm/issues).
## GitHub Pages

Avaleht asub failis `docs/index.html`. GitHub Pagesi seadetes vali avaldamise allikaks **Deploy from a branch**, haruks `main` ja kaustaks `/docs`. Pärast muudatuste üleslaadimist avaldab GitHub lehe automaatselt.

Eeldatav aadress on [katriats.github.io/pulm](https://katriats.github.io/pulm/). Privaatse hoidla puhul sõltub Pagesi kasutamine omaniku GitHubi paketist. Pagesi leht võib olla avalik ka privaatse hoidla korral, seega ära lisa avaldatavasse kausta tundlikke andmeid.

## Pulmakutse veebileht

- `docs/index.html` sisaldab kutset ja peo üksikasju.
- `docs/style.css` kujundab lehe ning kohandab paigutuse väikestele ekraanidele.
- `docs/kutse-rsvp-v1.js` saadab vastuse seadistatud serverisse. Serveri aadressita saab vastuse korraldajale kopeerida.
- `docs/pulmapidu.ics` võimaldab lisada peo kalendrisse.

## Vastuste salvestamine

GitHub Pages avaldab staatilisi faile. Vastuste salvestamiseks käivita eraldi Node.js server. Vastused asuvad serveri privaatses failis `private-data/rsvps.json` ja neid ei lisata GitHubi ega veebikausta.

### Kohalik katse

Käivita hoidla juurkaustas PowerShellis

```powershell
$env:RSVP_ADMIN_TOKEN = (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('hex'))")
node server/index.mjs
```

Ava http://localhost:8000 ja salvesta proovivastus. Fail tekib esimese vastuse järel. Säilita administraatori võti turvaliselt, kui soovid hiljem eksportida. Testid käivituvad käsuga `node --test tests/*.test.mjs`.

### GitHubi hoidla kasutamine

Server toetab ka JSON-faili privaatses GitHubi hoidlas. Vastused kirjutatakse eraldi harusse `rsvp-data` faili `rsvps.json`. GitHub Pages peab jätkuvalt avaldama haru `main` kausta `/docs`.

**Hoidla peab olema privaatne.** Kontrolli hoidla nähtavust enne kasutuselevõttu. Praegune `katriats/pulm` on avalik ja server keeldub sinna vastuseid kirjutamast. Hoidla avalikuks muutmine hiljem avaldaks ka vastuste ajaloo. Vajadusel kasuta eraldi privaatset hoidlat. GitHubi commit’ide ajaloost andmete lõplik eemaldamine nõuab eraldi puhastamist.

Määra serveri salajastes keskkonnamuutujates

- `RSVP_GITHUB_REPO` privaatse hoidla kujul `katriats/pulm`.
- `RSVP_GITHUB_TOKEN` sellele hoidlale piiratud GitHubi võti õigusega **Contents: read and write**.
- `RSVP_GITHUB_BRANCH` soovi korral andmeharu nimi, mis algab `rsvp-data`.

Võti jääb serverisse. Seda ei lisata veebifailidesse ega GitHubi hoidlasse. Andmeharu luuakse esimese vastuse salvestamisel. Korraldaja saab vastused endiselt kaitstud ekspordist.

### Pagesiga ühendamine

Majuta Node.js server HTTPS-i taga. Kohaliku faili kasutamisel on vaja püsivat privaatset kettaruumi. GitHubi salvestuse puhul määra ülaltoodud GitHubi muutujad. Kasuta ühte serveriprotsessi. Määra serveris keskkonnamuutujad

- `RSVP_ADMIN_TOKEN` vähemalt 32 märgi pikkune juhuslik salajane võti.
- `RSVP_DATA_FILE` kohaliku salvestuse korral JSON-faili absoluutne tee püsikettal väljaspool `docs` kausta.
- `RSVP_ALLOWED_ORIGINS` komaga eraldatud lubatud päritolud, näiteks `https://katriats.github.io`.
- `HOST` väärtusega `0.0.0.0` ja majutaja antud `PORT`, kui server kuulab majutaja võrgus.

Käivita `node server/index.mjs`. Määra failis `docs/rsvp-config.js` väärtuseks serveri täielik HTTPS-aadress koos teega `/api/rsvps`. Tühi väärtus jätab Pagesis kasutusele vastuse kopeerimise võimaluse. Salajast võtit sinna ei lisata.

### Vastuste eksport

Korraldaja saab serverist vastused alla laadida võtmega. Näiteks PowerShellis, kui `RSVP_ADMIN_TOKEN` on turvaliselt keskkonnamuutujas

```powershell
Invoke-WebRequest -Uri 'https://SERVERI-AADRESS/api/rsvps' -Headers @{ Authorization = "Bearer $env:RSVP_ADMIN_TOKEN" } -OutFile 'rsvps.json'
```

Hoia eksport privaatsena. Piira ligipääsu serveri kettale ja varukoopiatele ning kustuta külaliste andmed pärast nende kasutamise lõppu. Ära lisa vastuseid GitHubi. Märkuse väli on vabatahtlik ja võib sisaldada tundlikku infot.

### Kujunduse lähteallikad

- [Joy: Botanical Wedding Invitations](https://withjoy.com/blog/botanical-wedding-invitations/) — botaanilised motiivid.
- [10Web: Wedding Website Examples](https://10web.io/blog/wedding-websites/) — praktilise info ja vastamise nähtavus.
