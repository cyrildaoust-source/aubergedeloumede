
// --- La page : choisir, remplir, copier.
const $ = (id) => document.getElementById(id);
const inputs = {}, field = (k) => inputs[k].querySelector("input, textarea"), kept = ["signature", "lien avis Google"];
let values = {}, current = MAILS[0], written = false; // written : conditions retouchées à la main
// La signature et le lien des avis restent d'une fois sur l'autre. Les données du client, jamais.
try { for (const k of kept) values[k] = localStorage.getItem(`mails:${k}`) ?? ""; } catch {}

for (const m of MAILS) {
  const b = document.createElement("button");
  b.type = "button"; b.dataset.id = m.id;
  b.innerHTML = `<b>${m.name}</b><span>${m.when}</span>`;
  b.onclick = () => { current = m; draw(); };
  $("list").append(b);
}
FIELDS.forEach((f, i) => {
  const label = document.createElement("label"), input = document.createElement(f.long ? "textarea" : "input");
  input.id = `champ-${i}`; input.placeholder = f.example; input.value = values[f.key] ?? "";
  input.oninput = () => { values[f.key] = input.value; if (f.key === "conditions") written = Boolean(input.value.trim()); try { if (kept.includes(f.key)) localStorage.setItem(`mails:${f.key}`, input.value); } catch {} draw(); };
  label.append(f.label, input); $("fields").insertBefore(label, $("photo").parentElement); inputs[f.key] = label;
});
const photos = () => ($("photo").checked ? PHOTOS : "");
$("photo").onchange = () => draw();
function draw() {
  if (!written) values.conditions = field("conditions").value = conditionsFor(values["arrivée"]);
  for (const b of $("list").children) b.toggleAttribute("aria-current", b.dataset.id === current.id);
  const text = JSON.stringify(current) + "{signature}";
  for (const f of FIELDS) inputs[f.key].hidden = !text.includes(`{${f.key}}`);
  $("subject").textContent = subject(current, values);
  $("mail").innerHTML = render(current, { values, colors, photos: photos(), mark: true });
}
function copy(button, text, html) {
  const put = (e) => { e.preventDefault(); e.clipboardData.setData("text/plain", text); if (html) e.clipboardData.setData("text/html", html); };
  document.addEventListener("copy", put, { once: true });
  const ok = document.execCommand("copy");
  document.removeEventListener("copy", put);
  const label = button.dataset.label ??= button.textContent;
  button.textContent = ok ? "Copié" : "Copie refusée";
  setTimeout(() => { button.textContent = label; }, 1600);
}
$("copy-subject").onclick = (e) => copy(e.currentTarget, subject(current, values));
$("copy-mail").onclick = (e) => copy(e.currentTarget, plain(current, values), render(current, { values, colors, photos: photos() }));
$("mail").addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); });
draw();
const hot = globalThis.claude?.hot;
hot?.snapshot?.(() => ({ values, written, id: current.id }));
hot?.ready?.((d) => {
  if (!d?.values) return;
  values = d.values; written = Boolean(d.written); current = MAILS.find((m) => m.id === d.id) ?? current;
  for (const f of FIELDS) field(f.key).value = values[f.key] ?? "";
  draw();
});
