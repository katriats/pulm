// Deploy as a web app, executing as the owner. Configure Script Properties first.
function doPost(event) {
  function reply(ok) {
    return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  try {
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty("RSVP_RELAY_SECRET");
    var to = props.getProperty("RSVP_EMAIL_TO");
    var raw = event && event.postData && event.postData.contents;
    if (!secret || secret.length < 32 || !to || !raw || raw.length > 2048) return reply(false);
    var input = JSON.parse(raw);
    if (!input || input.secret !== secret ||
        typeof input.id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(input.id) ||
        typeof input.name !== "string" || !input.name.trim() || input.name.length > 100 ||
        typeof input.companionName !== "string" || input.companionName.length > 100) return reply(false);
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return reply(false);
    try {
      var key = "sent_" + input.id;
      if (props.getProperty(key)) return reply(true);
      var text = "Uus osalemiskinnitus!\n\nKülaline: " + input.name.trim() +
        (input.companionName.trim() ? "\nKaaslane: " + input.companionName.trim() : "") +
        "\n\nHaldusleht: https://pulm-rsvp-2027.stoutdart257.chatgpt.site/admin-v3?rev=8";
      MailApp.sendEmail({ to: to, subject: "Uus osalemiskinnitus · Katri & Ats", body: text });
      props.setProperty(key, String(Date.now()));
      return reply(true);
    } finally { lock.releaseLock(); }
  } catch (error) { return reply(false); }
}

// Run periodically if the project accumulates many sent IDs.
function cleanSentIds() {
  var props = PropertiesService.getScriptProperties();
  var values = props.getProperties();
  var cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  Object.keys(values).forEach(function(key) {
    if (key.indexOf("sent_") === 0 && Number(values[key]) < cutoff) props.deleteProperty(key);
  });
}
