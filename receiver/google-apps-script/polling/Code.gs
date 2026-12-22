// Käivita installNotifications üks kord Google Apps Scripti redaktoris.
var RSVP_URL = "https://pulm-rsvp-2027.stoutdart257.chatgpt.site/api/rsvps";
var ADMIN_URL = "https://pulm-rsvp-2027.stoutdart257.chatgpt.site/admin-v3?rev=8";

function checkRsvps() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var response = UrlFetchApp.fetch(RSVP_URL, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) throw new Error("Vastuste laadimine ebaõnnestus.");
    var rows = JSON.parse(response.getContentText()).responses;
    if (!Array.isArray(rows)) throw new Error("Vastuste vorming on vigane.");
    var props = PropertiesService.getScriptProperties();
    var initialized = props.getProperty("INITIALIZED") === "yes";
    var recipient = Session.getEffectiveUser().getEmail();
    if (!recipient) throw new Error("Google'i konto e-posti aadress puudub.");
    rows.forEach(function(row) {
      if (!row || typeof row.id !== "string" ||
          !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(row.id) ||
          ["yes", "no"].indexOf(row.attendance) === -1 ||
          typeof row.name !== "string" || !row.name.trim()) return;
      var key = "state_" + row.id;
      var previous = props.getProperty(key);
      if (initialized && row.attendance === "yes" && previous !== "yes") {
        var companion = typeof row.companionName === "string" ? row.companionName.trim() : "";
        var body = "Uus osalemiskinnitus!\n\nKülaline: " + row.name.trim() +
          (companion ? "\nKaaslane: " + companion : "") + "\n\nHaldusleht: " + ADMIN_URL;
        MailApp.sendEmail(recipient, "Uus osalemiskinnitus · Katri & Ats", body);
      }
      props.setProperty(key, row.attendance);
    });
    if (!initialized) props.setProperty("INITIALIZED", "yes");
  } finally {
    lock.releaseLock();
  }
}

function installNotifications() {
  checkRsvps();
  var exists = ScriptApp.getProjectTriggers().some(function(trigger) {
    return trigger.getHandlerFunction() === "checkRsvps";
  });
  if (!exists) ScriptApp.newTrigger("checkRsvps").timeBased().everyMinutes(5).create();
}
