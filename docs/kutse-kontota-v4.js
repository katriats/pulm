const endpoint = "https://pulm-rsvp-2027.stoutdart257.chatgpt.site";
const dialog = document.querySelector("#rsvp-dialog");
const form = document.querySelector("#rsvp-form");
const status = document.querySelector("#rsvp-status");
const submit = form.querySelector('[type="submit"]');
let id = "";
document.querySelectorAll("[data-rsvp]").forEach(button => button.addEventListener("click", () => dialog.showModal()));
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
form.addEventListener("input", () => { id = ""; status.textContent = ""; });
form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = data.get("name").trim();
  if (!name) {
    status.textContent = "Sisesta oma nimi.";
    return;
  }
  id ||= crypto.randomUUID();
  submit.disabled = true;
  status.textContent = "Salvestan vastust…";
  try {
    const challenge = await fetch(endpoint + "/api/nonce", { cache: "no-store" });
    if (!challenge.ok) throw new Error();
    const { nonce } = await challenge.json();
    const response = await fetch(endpoint + "/api/rsvps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, nonce, name, companionName: data.get("companionName").trim(), attendance: data.get("attendance") })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error();
    form.reset();
    id = "";
    status.textContent = result.synced ? "Aitäh! Sinu vastus on salvestatud." : "Aitäh! Vastus on salvestatud. GitHubi koopia uueneb hiljem.";
  } catch {
    status.textContent = "Vastust ei õnnestunud salvestada. Proovi mõne aja pärast uuesti.";
  } finally { submit.disabled = false; }
});
