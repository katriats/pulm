# Pulm

Eestikeelne pulmakutse 2. juuli 2027 pulmapeole.

[Vaata pulmakutset](https://katriats.github.io/pulm/)

## Projekti failid

- `docs/` sisaldab GitHub Pagesis avaldatavat lehte.
- `receiver/` sisaldab Sitesi vastuvõtuteenuse rakenduskoodi ja migratsiooni.
- `scripts/sync-rsvps.mjs` kopeerib vastused GitHubi andmeharusse.
- [AGENTS.md](AGENTS.md) kirjeldab töökorraldust ja [logi.md](logi.md) arendustegevusi.

## Vastamine kontota

Külaline sisestab nime, soovi korral kaaslase nime ja osalemisvaliku. GitHubi ega muud kontot pole vaja. Vastus salvestub vastuvõtuteenuses kohe. Vastuvõtuteenus proovib iga vastuse järel kohe uuendada haru `rsvp-data` faili `rsvps.json`. GitHub Actions sünkroonib vastused ligikaudu iga 15 minuti järel varuvariandina. Käsitsi saab sünkroonida [Actionsi töövoost](https://github.com/katriats/pulm/actions/workflows/sync-rsvps.yml).

Nimed ja osalemine on avalikud nii vastuvõtuteenuse ekspordis kui ka GitHubis. GitHubi ajalukku jõudnud andmed võivad jääda kättesaadavaks ka pärast muutmist. Vorm ei küsi toitumisandmeid ega vabateksti. Korduskatse kasutab sama vastuse tunnust. Uus eraldi vastus saab uue tunnuse.

Teenuse aadress on `https://pulm-rsvp-2027.stoutdart257.chatgpt.site`. Teenus kasutab Sitesi D1 andmebaasi, allkirjastatud vormitunnuseid ja päringupiirangut. Avalik eksport sisaldab nime, soovi korral kaaslase nime ja osalemisvalikut.

## Avaldamine ja kontroll

Pagesi allikas on `main` / `docs`. Vastuvõtuteenus kasutab salajast seadistust `GITHUB_RSVP_TOKEN` GitHubi faili uuendamiseks. Token vajab hoidla sisu kirjutusõigust. Aegumisel tuleb token teenuses uuendada. Sünkroonimise töövoog vajab GitHub Actionsi õigust kirjutada hoidla sisu. Andmeharu ei kasutata Pagesi allikana.

Testid käivita Node.js abil

```sh
node --test tests/*.test.mjs
```

Lehe kohalikuks eelvaateks kasuta `python -m http.server 8000 --directory docs`. Avalik vastuvõtuliides lubab vormipäringuid aadressilt `https://katriats.github.io`; kohalik eelvaade sobib kujunduse vaatamiseks.

## Kujunduse lähteallikad

- [Joy: Botanical Wedding Invitations](https://withjoy.com/blog/botanical-wedding-invitations/)
- [10Web: Wedding Website Examples](https://10web.io/blog/wedding-websites/)

## Vastuste haldus

Avalehe all paremal olev link avab Sitesi halduslehe. Sisseloginud korraldaja saab vastuseid lisada, muuta ja kustutada. Halduslehe parool asub Sitesi salajases seadistuses `ADMIN_PASSWORD`. Kasutajatunnus on `admin`. Kasuta tugevat unikaalset parooli ja uuenda seda teenuse seadistuses.

Muudatused salvestuvad D1 andmebaasis ning teenus uuendab kohe `rsvp-data/rsvps.json` faili. Ajastatud sünkroonimine taastab andmebaasi hetkeseisu tõrgete järel. GitHubi varasemates commit'ides võivad kustutatud andmed alles jääda.
