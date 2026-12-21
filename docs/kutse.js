const dialog = document.querySelector('#rsvp-dialog');
const form = document.querySelector('#rsvp-form');
const reply = document.querySelector('#reply');
const replyText = document.querySelector('#reply-text');
const status = document.querySelector('#copy-status');

document.querySelectorAll('[data-rsvp]').forEach(button => {
  button.addEventListener('click', () => dialog.showModal());
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
form.addEventListener('input', () => {
  reply.hidden = true;
  status.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get('name').trim();
  if (!name) return;
  const answer = data.get('attendance') === 'yes' ? 'Tulen pulmapeole 2. juulil 2027.' : 'Seekord ei saa pulmapeole tulla.';
  const note = data.get('note').trim();
  replyText.value = name + '\n' + answer + (note ? '\nMärkus: ' + note : '');
  reply.hidden = false;
  status.textContent = '';
  replyText.focus();
  replyText.select();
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
