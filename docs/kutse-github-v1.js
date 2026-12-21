const dialog = document.querySelector('#rsvp-dialog');
const form = document.querySelector('#rsvp-form');
const status = document.querySelector('#rsvp-status');

document.querySelectorAll('[data-rsvp]').forEach(button => {
  button.addEventListener('click', () => dialog.showModal());
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get('name').trim();
  if (!name || !data.get('consent')) {
    status.textContent = 'Sisesta nimi ja kinnita avaldamise nõusolek.';
    return;
  }
  const payload = { name, attendance: data.get('attendance'), publicConsent: true };
  const fence = String.fromCharCode(96).repeat(3);
  const body = '<!-- pulmakutse-rsvp-v1 -->\n' + fence + 'json\n' +
    JSON.stringify(payload, null, 2) + '\n' + fence;
  const url = new URL('https://github.com/katriats/pulm/issues/new');
  url.searchParams.set('title', '[Pulmakutse RSVP] Külalisena soovin vastata pulmakutsele, et korraldaja teaks mu osalemist');
  url.searchParams.set('body', body);
  location.assign(url.href);
});
