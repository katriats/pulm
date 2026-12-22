# E-posti teavituste seadistamine

Gmaili konto jaoks on lihtsam ajastatud variant kaustas [polling](polling/README.md). See ei vaja avalikku veebirakendust ega saladust.

## Veebirakenduse kaudu saatmine

Google Apps Script saadab teated seadistaja Google'i konto kaudu. Google'i saatmispiirangud kehtivad.

1. Ava https://script.google.com/ ja loo uus projekt. Kopeeri faili Code.gs sisu projekti.
2. Ava Project Settings → Script Properties. Lisa RSVP_EMAIL_TO (teadete saaja aadress) ja RSVP_RELAY_SECRET (vähemalt 32 juhuslikku märki).
3. Vali Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Kinnita Google'i õigused ja kopeeri /exec lõppev URL. Mõnes organisatsioonikontos võib avalik juurdepääs olla piiratud.
4. Sitesi teenuse „Pulmakutse vastuvõtt“ salajastesse keskkonnamuutujatesse lisa RSVP_RELAY_URL (web app URL) ja RSVP_RELAY_SECRET (sama väärtus). Avalda teenus uuesti.
5. Kontrolli uue osalemiskinnitusega, et kiri jõuab kohale. Sama päringu kordus saadab ühe kirja. Mittetuleku korral teadet ei saadeta.

Saladusi ei lisata GitHubi. Teavituse tõrge jätab vastuse andmebaasi alles. Saatmise automaatset kordamist praegu ei ole. Suure hulga vastuste korral saab käivitada cleanSentIds funktsiooni vanade kordustõkete eemaldamiseks.
