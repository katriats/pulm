# Pulm

Pulma ja pulmakutsete teemaline veebilehe projekt.

## Projekti seis

Praegu on olemas projekti alusdokumentatsioon. Veebilehe kujundus, sisu ja tehniline lahendus on veel kavandamisel.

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
- `docs/kutse.js` koostab külalise vastuse kopeerimiseks. Vastus saadetakse korraldajale külalise valitud suhtluskanalis. Leht ei salvesta ega saada vastuseid serverisse.
- `docs/pulmapidu.ics` võimaldab lisada peo kalendrisse.

Kohalikuks eelvaateks käivita hoidla juurkaustas `python -m http.server 8000 --directory docs` ja ava http://localhost:8000.

### Kujunduse lähteallikad

- [Joy: Botanical Wedding Invitations](https://withjoy.com/blog/botanical-wedding-invitations/) — botaanilised motiivid.
- [10Web: Wedding Website Examples](https://10web.io/blog/wedding-websites/) — praktilise info ja vastamise nähtavus.
