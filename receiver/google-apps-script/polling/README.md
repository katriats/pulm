# Gmaili teavitused Google Apps Scriptiga

See variant kontrollib avalikku RSVP eksporti iga viie minuti järel. Uue jah-vastuse korral saadab MailApp kirja skripti käivitava konto aadressile. Esimesel käivitusel märgitakse olemasolevad vastused töödelduteks. Saatmise tõrke korral proovitakse järgmisel kontrollil uuesti. Google võib ajastust veidi nihutada ja saatmisele kehtivad Google'i limiidid.

1. Ava [Google Apps Script](https://script.google.com/) õige kontoga ja loo projekt või ava olemasolev pulma teavituste projekt.
2. Kopeeri selle kausta `Code.gs` sisu projekti faili Code.gs. Salvesta.
3. Ava Project Settings ja lülita sisse „Show appsscript.json manifest file in editor”. Asenda manifest siin oleva `appsscript.json` sisuga ja salvesta.
4. Vali funktsioon `installNotifications` ja vajuta Run. Google küsib õigust lugeda konto e-posti aadressi, teha välispäringuid, saata kirju ja luua ajastatud käivitus. Kontrolli õigusi ning kinnita need ainult siis, kui soovid teavitusi.
5. Kontrolli jaotises Triggers, et `checkRsvps` käivituks iga viie minuti järel. Testi uue osalemiskinnitusega pärast seadistamist. Päästiku saab samast vaatest eemaldada.

Skript saadab külalise ja võimaliku kaaslase nime sisaldava kirja konto enda aadressile. Avalikku veebirakendust ega jagatud saladust pole vaja. Kui teenuses on varem seadistatud RSVP_RELAY_URL, eemalda see seadistus enne selle variandi kasutamist, et vältida topeltkirju.

Google'i juhend [ajastatud käivituste kohta](https://developers.google.com/apps-script/guides/triggers/installable) ja [MailAppi kohta](https://developers.google.com/apps-script/reference/mail/mail-app).
