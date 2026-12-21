# Pulm

Eestikeelne pulmakutse 2. juuli 2027 pulmapeole.

[Vaata pulmakutset](https://katriats.github.io/pulm/)

## Projekti failid

- `docs/` sisaldab GitHub Pagesis avaldatavat lehte.
- `scripts/save-public-rsvp.mjs` salvestab GitHubi kaudu kinnitatud vastused.
- `.github/workflows/save-rsvp.yml` käivitab salvestamise uue vastuse-issue korral.
- [AGENTS.md](AGENTS.md) kirjeldab töökorraldust ja [logi.md](logi.md) arendustegevusi.

## Vastamine GitHubi kaudu

Külaline sisestab nime ja osalemisvaliku, nõustub avaldamisega ning jätkab GitHubis. GitHubi kontoga külaline peab seal vajutama **Submit new issue**. Seejärel salvestab GitHub Actions vastuse haru `rsvp-data` faili `rsvps.json`.

Nimi, osalemine ja GitHubi kasutajanimi on avalikud nii issue’s kui ka JSON-failis. Andmed jäävad GitHubi ajalukku. Vormi kaudu ei koguta toitumisandmeid ega vabateksti. Külaline saab sama kontoga uue vastuse esitada. JSON-failis jääb kehtima uusim vastus, varasemad jäävad ajalukku.

GitHubi konto on vajalik. Korraldaja saab vastuseid vaadata [andmeharus](https://github.com/katriats/pulm/tree/rsvp-data), kui esimene vastus on salvestatud. Salvestuse tulemust näeb ka [Actionsi töövoogudes](https://github.com/katriats/pulm/actions/workflows/save-rsvp.yml).

GitHub Actions peab olema lubatud ja töövoole peab olema lubatud hoidla sisu kirjutamine. Harukaitse võib salvestamist piirata. Pagesi allikas on `main` / `docs`. Vastuste haru ei kasutata Pagesi allikana.

## Arendamine

Käivita testid Node.js abil

```sh
node --test tests/*.test.mjs
```

Lehe kohalikuks eelvaateks käivita `python -m http.server 8000 --directory docs`. GitHubi kaudu vastamine suunab GitHubi issue vormi.

Varasem eraldi Node.js salvestusserver asub kaustas `server/` ja toetab kohalikku JSON-faili või privaatset GitHubi hoidlat. Avalik Pagesi vorm kasutab GitHub Issues ja Actions lahendust.

### Kujunduse lähteallikad

- [Joy: Botanical Wedding Invitations](https://withjoy.com/blog/botanical-wedding-invitations/)
- [10Web: Wedding Website Examples](https://10web.io/blog/wedding-websites/)
