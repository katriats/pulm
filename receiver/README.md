# Vastuvõtuteenuse lähtekood

Siin on Sitesis töötava vastuvõtuteenuse rakenduskood ja andmebaasi skeemi migratsioon. Teenus kasutab Sitesi Vinexti ja D1 sidumist `DB`.

- `GITHUB_RSVP_TOKEN` on salajane GitHubi token faili rsvps.json koheseks uuendamiseks.
- `RSVP_SIGNING_KEY` on Sitesi salajane keskkonnamuutuja. Seda lähtekoodis ei hoita.
- `/api/nonce` väljastab lühiajalise allkirjastatud vormitunnuse.
- `/api/rsvps` võtab vastuseid vastu ja pakub avalikku eksporti.
- GitHub Actions loeb tõrgete puhuks ekspordi ja kopeerib selle haru `rsvp-data` faili `rsvps.json`.

Need failid on kasutusel oleva Sitesi teenuse rakenduskoodi koopia. Teenuse avaldamine toimub Sitesi projektis „Pulmakutse vastuvõtt“. Skeemi muutmisel tuleb Sitesis rakendada uus D1 migratsioon.

Haldusleht asub aadressil /admin. Parool on Sitesi salajases seadistuses `ADMIN_PASSWORD`. Haldusliides kasutab allkirjastatud HttpOnly seansiküpsist ja kontrollib muutmispäringu päritolu.

## E-posti teavitused

Google Apps Scripti seadistus on kaustas [google-apps-script](google-apps-script/README.md). Teavitus saadetakse uue osalemiskinnituse salvestamisel, kui ühendus on seadistatud.
