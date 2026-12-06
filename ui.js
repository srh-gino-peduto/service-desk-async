// Fertige Oberfläche. Lesen Sie die Aufrufe als Beispiele für die Parameter.
const byId = id => document.getElementById(id);
const statusText = text => byId("status").textContent = text;
const detailText = text => byId("detail").textContent = text;

byId("start").onclick = () => startShift(statusText);
byId("check").onclick = () => checkService(!byId("offline").checked, statusText);

async function lookup(ticket, teams) {
  // Absichtlich unterschiedlich schnell, damit ein Wettlauf sichtbar wird.
  await wait(ticket.id === 101 ? 1600 : 150);
  return "#" + ticket.id + " · " + teams[ticket.team];
}
const selectTicket = latest(lookup, detailText);
function render(rows, teams) {
  byId("list").replaceChildren();
  for (const ticket of rows) {
    const button = document.createElement("button");
    button.textContent = "#" + ticket.id + "   " + ticket.title;
    button.onclick = () => selectTicket(ticket, teams);
    byId("list").append(button);
  }
}
const view = {
  busy(value) { byId("refresh").disabled = value; byId("source").disabled = value; },
  message(text) { byId("info").textContent = text; },
  render,
  reset() { selectTicket(null); }
};
byId("refresh").onclick = () => refresh(byId("source").value, view);
