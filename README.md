# Knotenpunkt · Ihr erster Auftrag im IT-Service

Sie steigen in das Entwicklungsteam eines Logistikbetriebs ein. Beim Schichtwechsel liest der Support offene Störungen bisher aus zwei Dateien ab. Kürzlich wurde ein Scannerproblem an das falsche Team weitergegeben, weil noch die Antwort zum vorherigen Fall auf dem Bildschirm stand. Ihre Aufgabe ist es, aus der vorbereiteten Oberfläche einen zuverlässigen Arbeitsplatz zu machen.

## Loslegen

Sie benötigen einen aktuellen Browser, einen Editor und einen lokalen Webserver. Mit Git und Python 3 unter Windows geht das so:

```sh
git clone https://github.com/srh-gino-peduto/service-desk-async.git
cd service-desk-async
git switch -c meine-umsetzung
py -m http.server 8000 --bind 127.0.0.1
```

Bei einem ZIP entpacken Sie zuerst das Archiv und öffnen das Terminal im Ordner mit index.html. Dann genügt der letzte Befehl. Alternativ öffnen Sie diesen Ordner in VS Code und starten index.html mit der Erweiterung Live Server. Verwenden Sie in diesem Fall deren Adresse. Ein Doppelklick auf die Datei kann lokale Abrufe blockieren.

1. Öffnen Sie [Schichtübergabe](http://127.0.0.1:8000/) und [Abnahme](http://127.0.0.1:8000/tests.html) in zwei Tabs. Lassen Sie den Server laufen. Strg+C beendet ihn später.
2. Lesen Sie index.html und ui.js. Die Klicks sind bereits verbunden. **Bearbeiten Sie nur work.js.** Behalten Sie Funktionsnamen, Parameter und die vorgegebenen Texte bei. Die Anführungszeichen im Auftrag gehören nicht zur Ausgabe.
3. Bearbeiten Sie die Aufgaben in Reihenfolge. Speichern Sie und laden Sie beide Tabs neu. Anfangs sind rote Tests beabsichtigt. Beheben Sie zuerst den frühesten Fehler. Nachfolgende Funktionen bauen aufeinander auf. Halten Sie die Testseite beim Durchlauf im Vordergrund.
4. F12 öffnet die Entwicklerwerkzeuge. Probieren Sie Beispiele in der Konsole der Schichtübergabe aus. Nutzen Sie den Reiter Netzwerk für die JSON-Dateien. Bei einem Syntaxfehler nennt die Konsole Datei und Zeile.
5. Notieren Sie zu jeder Rückfrage eine eigene Antwort in einer neuen Datei Notizen.md. Sichern Sie Zwischenstände mit `git add work.js Notizen.md` und z. B. `git commit -m "Dienstprüfung ergänzt"`. Arbeiten Sie lokal auf Ihrem eigenen Branch.

## Orientierung

- **work.js** enthält Ihre zehn Funktionen. Die ersten vier steuern den Systemcheck. Nummer 5 ist eine Vergleichsübung in der Konsole. 6 bis 9 versorgen den Eingang. 10 schützt die Detailansicht.
- **ui.js** stellt show-Funktionen und view bereit. Parameter wie load = loadJSON sind Standardwerte. Rufen Sie im Funktionskörper immer den Parameter auf, damit die Tests andere Daten einsetzen können.
- **tickets.json** enthält ein Array. Beispiel: `{"id":101,"title":"Drucker","open":true,"team":"it"}`. Die Datei **teams.json** übersetzt den Schlüssel über `teams[ticket.team]`. Die Datei broken.json ist absichtlich unvollständig. missing.json fehlt absichtlich.
- **tests.js** prüft das Verhalten. Lesen Sie bei Bedarf den jeweiligen Test. Eine grüne Anzeige ersetzt die manuelle Abnahme und die Begründung Ihrer Entscheidungen nicht.

## 1 · Schichtbeginn

**Einstieg** — Ein Callback ist eine Funktion, die anderer Code aufruft. show ist hier bereits eine Funktion. show('Start') führt sie aus. Eine Pfeilfunktion ohne Parameter schreiben Sie als () => Ausdruck. Der Timer erwartet eine Funktion und eine Verzögerung in Millisekunden.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');
```

**Ihr Auftrag in `startShift(show)`**

Rufen Sie show sofort mit „Start“ auf. Zeigen Sie nach 600 ms „Bereit“ an. Verwenden Sie setTimeout und eine Pfeilfunktion.

**Zur Übergabe** — Warum erscheint C vor B?

## 2 · Wartezeit wiederverwenden

**Einstieg** — Ein Promise stellt den späteren Ausgang einer Operation dar. Am Anfang ist es pending. resolve mit einem einfachen Wert führt zum Erfolg (fulfilled), reject zum Fehlschlag (rejected). Der Konstruktor ruft die übergebene Funktion sofort auf. Erst der Timer verschiebt die Erfüllung.

```js
const p = new Promise(resolve => {
  setTimeout(() => resolve(42), 200);
});
p.then(value => console.log(value));
```

**Ihr Auftrag in `wait(ms)`**

Geben Sie ein neues Promise zurück, das sich nach ms Millisekunden ohne Ergebniswert erfüllt. Verwenden Sie nur einen Timer. Prüfen Sie in der Konsole mit wait(500).then(() => console.log('fertig')).

**Zur Übergabe** — Was liefert die Funktion unmittelbar an den Aufrufer?

## 3 · Den Dienst simulieren

**Einstieg** — then erzeugt ein neues Promise. Der Rückgabewert des Handlers bestimmt dessen Ergebnis. Ein geworfener Fehler lehnt dieses neue Promise ab. Die vorhandene Funktion wait übernimmt den Timer.

```js
function price(valid) {
  return wait(50).then(() => {
    if (!valid) throw new Error('Ungültig');
    return 12;
  });
}
```

**Ihr Auftrag in `probe(online)`**

Nutzen Sie wait(400) und then. Geben Sie die Kette zurück. Liefern Sie bei true den Text „Online“. Werfen Sie bei false new Error('Offline') innerhalb von then.

**Zur Übergabe** — Warum sind im Beispiel zwei return nötig?

## 4 · Eine Störung melden

**Einstieg** — catch empfängt eine Ablehnung aus der vorherigen Kette. Schon eine einzelne Rückgabe eines Promise aus einem Handler lässt die Kette dessen Ausgang übernehmen. Beim Klick auf „Dienst prüfen“ liefert die Checkbox den Testfall.

```js
Promise.resolve(8)
  .then(n => n * 2)
  .then(n => console.log(n))
  .catch(error => console.log(error.message));
```

**Ihr Auftrag in `checkService(online, show)`**

Zeigen Sie sofort „Prüfe“ an. Rufen Sie probe(online) auf. Geben Sie die Kette mit then und catch zurück. Zeigen Sie bei Erfolg den Ergebnistext und bei Fehler error.message an.

**Zur Übergabe** — Was beobachtet der Aufrufer nach einem behandelten Fehler?

## 5 · Zur Schreibweise mit await wechseln

**Einstieg** — Eine async-Funktion gibt immer ein Promise zurück. await unterbricht nur diese Funktion bis zur Fortsetzung. Bei Ablehnung verhält sich await an dieser Stelle wie ein throw. Im try-Block kann catch darauf reagieren.

```js
async function readNumber() {
  try {
    const n = await Promise.resolve(7);
    return n + 1;
  } catch (error) { return 0; }
}
```

**Ihr Auftrag in `async function serviceLabel(online)`**

Schreiben Sie die Dienstprüfung als zweite Variante mit await und try/catch. Geben Sie „Dienst: Online“ oder „Dienst: Offline“ als Text im Promise zurück. Prüfen Sie beide Varianten in der Konsole mit serviceLabel(false).then(console.log).

**Zur Übergabe** — Bleibt die Seite während await bedienbar?

## 6 · Aufträge über HTTP lesen

**Einstieg** — request ist standardmäßig die Browserfunktion fetch. Ein Test kann eine Ersatzfunktion übergeben. Die erste Antwort enthält Status und Header. Erst json() liest und interpretiert den Inhalt asynchron. Ein HTTP-Fehler wie 404 liefert meist trotzdem eine Response.

```js
async function readText(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Datei fehlt');
  return response.text();
}
```

**Ihr Auftrag in `async function loadJSON(url, request = fetch)`**

Fordern Sie url mit await request(url) an. Prüfen Sie response.ok. Werfen Sie andernfalls new Error('HTTP ' + response.status). Geben Sie das Ergebnis von response.json() weiter. Probieren Sie loadJSON('tickets.json').then(console.table).

**Zur Übergabe** — Wie unterscheiden sich 404, Verbindungsfehler und ungültiges JSON?

## 7 · Den Eingang filtern

**Einstieg** — Nach dem Einlesen liegen JavaScript-Werte vor. Array.isArray prüft den äußeren Typ. filter ruft seine Prüffunktion synchron für jedes vorhandene Element auf. Ein wahrer Rückgabewert übernimmt das Element.

```js
const items = [{stock: 0}, {stock: 3}];
const available = items.filter(item => item.stock > 0);
```

**Ihr Auftrag in `openTickets(rows)`**

Geben Sie ein neues Array mit allen Einträgen zurück, deren open exakt true ist. Bewahren Sie Reihenfolge und Originaldaten. Werfen Sie bei einem anderen Eingabetyp als Array new Error('Format').

**Zur Übergabe** — Warum ist ein async-Callback in filter ungeeignet?

## 8 · Zwei Quellen parallel laden

**Einstieg** — Ein Array bündelt die gestarteten Operationen. Promise.all liefert Ergebnisse in Eingabereihenfolge. Mit const [a, b] = werte benennen Sie die ersten beiden Elemente. Die Kurzform {a, b} bedeutet {a: a, b: b}.

```js
const jobs = [wait(80).then(() => 'A'), wait(5).then(() => 'B')];
Promise.all(jobs).then(([a, b]) => console.log(a, b));
```

**Ihr Auftrag in `async function dashboard(url, load = loadJSON)`**

Starten Sie load(url) und load('teams.json') unabhängig voneinander. Warten Sie mit Promise.all auf beide. Geben Sie ein Objekt mit rows aus openTickets und teams aus der zweiten Datei zurück.

**Zur Übergabe** — Welcher Wert steht vorne, wenn B zuerst fertig wird?

## 9 · Den Eingang zuverlässig aktualisieren

**Einstieg** — Die Methoden des view-Objekts stehen in ui.js. busy sperrt die Auswahl, reset leert die Detailansicht. try umfasst die gefährdete Operation. catch behandelt den Fehler. finally läuft nach Erfolg und Fehler. Leeren Sie alte Daten schon beim Start.

```js
async function save(button, send) {
  button.disabled = true;
  try { await send(); }
  catch (e) { console.log(e.message); }
  finally { button.disabled = false; }
}
```

**Ihr Auftrag in `async function refresh(url, view, get = dashboard)`**

Rufen Sie vor dem Warten view.busy(true), view.reset(), view.render([], {}) und view.message('Lädt') auf. Warten Sie auf get(url). Übergeben Sie rows und teams an view.render. Melden Sie „Offen: 3“ mit dynamischer Anzahl oder „Keine offenen Tickets“. Bei Fehlern melden Sie „Fehler: “ plus error.message. Entsperren Sie immer mit view.busy(false).

**Zur Übergabe** — Weshalb müssen alte Fälle schon vor der Antwort verschwinden?

## 10 · Nur die jüngste Auswahl anzeigen

**Einstieg** — Eine Closure lässt eine innere Funktion auf Variablen ihres Entstehungsbereichs zugreifen. Jeder Aufruf der inneren Funktion besitzt eigene lokale Werte. Die äußere Variable teilen sich alle Aufrufe derselben zurückgegebenen Funktion. Vergleichen Sie nach dem Warten die eigene Nummer mit dem aktuellen Stand.

```js
function counter() {
  let n = 0;
  return () => { n += 1; return n; };
}
const next = counter();
console.log(next(), next());
```

**Ihr Auftrag in `latest(lookup, show)`**

Ersetzen Sie die Platzhalterfunktion. Halten Sie einen Zähler in latest. Geben Sie eine async-Funktion für (ticket, teams) zurück. Erhöhen und kopieren Sie den Zähler bei jedem Aufruf. Bei null zeigen Sie „Keine Auswahl“ und beenden den Aufruf. Sonst zeigen Sie „Suche“, warten auf lookup(ticket, teams) und zeigen nur bei aktueller Nummer das Ergebnis oder „Fehler: “ plus error.message.

**Zur Übergabe** — Warum genügt der Vergleich der Ticketnummer bei A → B → A nicht?

## Abnahme durch die Schichtleitung

- Starten Sie die Schicht. Prüfen Sie den Dienst mit und ohne Ausfall.
- Laden Sie den Regelbetrieb. Es müssen genau 101, 103 und 104 erscheinen. Wählen Sie zuerst 101 und unmittelbar danach 103. Auch nach Abschluss beider Abfragen muss „#103 · Netzbetrieb“ stehen bleiben.
- Wählen Sie 101 und aktualisieren Sie sofort den Eingang. Das alte Detail darf nicht zurückkehren.
- Prüfen Sie alle vier Datenquellen. Begründen Sie in Notizen.md, weshalb ein leerer Eingang ein Erfolg ist. Halten Sie für die beiden Fehlerfälle HTTP-Status und sichtbare Meldung fest.
- Geben Sie work.js und Notizen.md ab. Zeigen Sie bei der Übergabe einen absichtlich erzeugten Fehler, den zugehörigen roten Test und Ihre Korrektur.

