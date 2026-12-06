// 1 · Schichtbeginn
function startShift(show) {
  // TODO 1
}

// 2 · Wartezeit wiederverwenden
function wait(ms) {
  // TODO 2
}

// 3 · Den Dienst simulieren
function probe(online) {
  // TODO 3
}

// 4 · Eine Störung melden
function checkService(online, show) {
  // TODO 4
}

// 5 · Zur Schreibweise mit await wechseln
async function serviceLabel(online) {
  // TODO 5
}

// 6 · Aufträge über HTTP lesen
async function loadJSON(url, request = fetch) {
  // TODO 6
}

// 7 · Den Eingang filtern
function openTickets(rows) {
  // TODO 7
}

// 8 · Zwei Quellen parallel laden
async function dashboard(url, load = loadJSON) {
  // TODO 8
}

// 9 · Den Eingang zuverlässig aktualisieren
async function refresh(url, view, get = dashboard) {
  // TODO 9
}

// 10 · Nur die jüngste Auswahl anzeigen
function latest(lookup, show) {
  // TODO 10
  return async () => {};
}
