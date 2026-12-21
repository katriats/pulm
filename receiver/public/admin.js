const loginForm = document.querySelector("#login");
const dashboard = document.querySelector("#dashboard");
const entryForm = document.querySelector("#entry");
const list = document.querySelector("#responses");
const status = document.querySelector("#status");
const cancel = document.querySelector("#cancel");
let editing = null;

async function api(path, method = "GET", data) {
  const response = await fetch("/api/admin/" + path, {
    method, credentials: "same-origin", cache: "no-store",
    ...(method === "GET" ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data || {}) })
  });
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && path !== "session") showLogin();
    throw new Error(result.error || "Päring ebaõnnestus.");
  }
  return result;
}
function showLogin() {
  dashboard.hidden = true;
  loginForm.hidden = false;
  list.replaceChildren();
  resetEntry();
}
function resetEntry() {
  editing = null;
  entryForm.reset();
  document.querySelector("#entry-title").textContent = "Lisa külaline";
  document.querySelector("#save").textContent = "Lisa";
  cancel.hidden = true;
}
function edit(row) {
  editing = row.id;
  entryForm.elements.name.value = row.name;
  entryForm.elements.companionName.value = row.companionName || "";
  entryForm.elements.attendance.value = row.attendance;
  document.querySelector("#entry-title").textContent = "Muuda vastust";
  document.querySelector("#save").textContent = "Salvesta";
  cancel.hidden = false;
  entryForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  entryForm.elements.name.focus({ preventScroll: true });
}
function button(label, action) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", action);
  return el;
}
async function refresh() {
  const result = await api("responses");
  loginForm.hidden = true;
  dashboard.hidden = false;
  list.replaceChildren();
  if (!result.responses.length) {
    const empty = document.createElement("p");
    empty.textContent = "Vastuseid veel ei ole.";
    list.append(empty);
  }
  for (const row of result.responses) {
    const card = document.createElement("article");
    card.className = "response";
    const title = document.createElement("h3");
    title.textContent = row.name;
    const details = document.createElement("p");
    details.textContent = (row.attendance === "yes" ? "Tuleb peole" : "Ei saa tulla") +
      (row.companionName ? " · Kaaslane: " + row.companionName : "");
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(button("Muuda", () => edit(row)), button("Kustuta", async () => {
      if (!confirm("Kas kustutada " + row.name + " vastus?")) return;
      await change("DELETE", { id: row.id });
    }));
    card.append(title, details, actions);
    list.append(card);
  }
}
async function change(method, data) {
  try {
    const result = await api("responses", method, data);
    resetEntry();
    await refresh();
    status.textContent = result.synced ? "Muudatus salvestatud." : "Muudatus salvestatud. GitHubi koopia uueneb hiljem.";
  } catch (error) { status.textContent = error.message; }
}
loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  try {
    await api("session", "POST", { username: loginForm.elements.username.value, password: loginForm.elements.password.value });
    loginForm.reset();
    await refresh();
    status.textContent = "";
  } catch (error) { status.textContent = error.message; }
});
entryForm.addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(entryForm));
  if (editing) data.id = editing;
  await change(editing ? "PATCH" : "POST", data);
});
cancel.addEventListener("click", resetEntry);
document.querySelector("#logout").addEventListener("click", async () => {
  try { await api("session", "DELETE"); showLogin(); status.textContent = "Oled välja logitud."; }
  catch (error) { status.textContent = error.message; }
});
api("session").then(result => result.authenticated ? refresh() : showLogin()).catch(error => { status.textContent = error.message; });
