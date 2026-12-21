const dialog = document.querySelector('#rsvp-dialog');
const form = document.querySelector('#rsvp-form');
const submit = form.querySelector('[type="submit"]');
const status = document.querySelector('#rsvp-status');
const reply = document.querySelector('#reply');
const replyText = document.querySelector('#reply-text');
let requestId = '';
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const endpoint = window.RSVP_API_URL || (local ? '/api/rsvps' : '');

if (!endpoint) {
  document.querySelector('#rsvp-description').textContent = 'Koosta vastus ja saada see korraldajale oma suhtluskanali kaudu.';
  submit.textContent = 'Koosta vastus';
}
document.querySelectorAll('[data-rsvp]').forEach(button => {
  button.addEventListener('click', () => dialog.showModal());
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
form.addEventListener('input', () => {
  requestId = '';
  reply.hidden = true;
  status.textContent = '';
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get('name').trim();
  if (!name) {
    status.textContent = 'Palun sisesta oma nimi.';
    return;
  }
  if (!endpoint) {
    const answer = data.get('attendance') === 'yes' ? 'Tulen pulmapeole 2. juulil 2027.' : 'Seekord ei saa pulmapeole tulla.';
    const note = data.get('note').trim();
    replyText.value = name + '\n' + answer + (note ? '\nMärkus: ' + note : '');
    reply.hidden = false;
    replyText.focus();
    replyText.select();
    return;
  }
  requestId ||= crypto.randomUUID();
  submit.disabled = true;
  status.textContent = 'Salvestan vastust…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId, name, attendance: data.get('attendance'), note: data.get('note').trim() })
    });
    if (!response.ok) throw new Error('Salvestamine ebaõnnestus');
    const result = await response.json();
    if (!result.ok) throw new Error('Vigane vastus');
    form.reset();
    requestId = '';
    status.textContent = 'Aitäh! Sinu vastus on salvestatud.';
  } catch {
    status.textContent = 'Vastust ei õnnestunud salvestada. Proovi uuesti.';
  } finally {
    submit.disabled = false;
  }
});

document.querySelector('#copy-reply').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(replyText.value);
    status.textContent = 'Vastus kopeeritud. Saada see korraldajale.';
  } catch {
    replyText.focus();
    replyText.select();
    status.textContent = 'Valitud tekst on valmis käsitsi kopeerimiseks.';
  }
});
