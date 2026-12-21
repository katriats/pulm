# Vastuvõtuteenuse lähtekood

Siin on Sitesis töötava vastuvõtuteenuse rakenduskood ja andmebaasi skeemi migratsioon. Teenus kasutab Sitesi Vinexti ja D1 sidumist `DB`.

- `RSVP_SIGNING_KEY` on Sitesi salajane keskkonnamuutuja. Seda lähtekoodis ei hoita.
- `/api/nonce` väljastab lühiajalise allkirjastatud vormitunnuse.
- `/api/rsvps` võtab nõusolekuga vastuseid vastu ja pakub avalikku eksporti.
- GitHub Actions loeb ekspordi ja kopeerib selle haru `rsvp-data` faili `rsvps.json`.

Need failid on kasutusel oleva Sitesi teenuse rakenduskoodi koopia. Teenuse avaldamine toimub Sitesi projektis „Pulmakutse vastuvõtt“. Skeemi muutmisel tuleb Sitesis rakendada uus D1 migratsioon.
