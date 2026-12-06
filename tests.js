// Verhalten prüfen, ohne den Quelltext der Lösung zu vergleichen.
const cases = [];
const test = (name, run) => cases.push({name, run});
const pause = ms => new Promise(done => setTimeout(done, ms));
function equal(actual, expected) {
  if (JSON.stringify(actual) !== JSON.stringify(expected))
    throw Error("Erwartet " + JSON.stringify(expected) + ", erhalten " + JSON.stringify(actual));
}
async function rejects(job, message) {
  try { await job(); }
  catch (e) { equal(e.message, message); return; }
  throw Error("Fehler erwartet: " + message);
}
function deferred() {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  promise.catch(() => {}); // Auch bei unvollständigen Aufgaben beobachtet. 
  return {promise, resolve, reject};
}

test("1 · Start sofort, Bereit später", async () => {
  const log = [];
  startShift(x => log.push(x));
  equal(log, ["Start"]);
  await pause(300);
  equal(log, ["Start"]);
  await pause(400);
  equal(log, ["Start", "Bereit"]);
});
test("2 · wait berücksichtigt die Dauer", async () => {
  const start = performance.now();
  const p = wait(90);
  equal(typeof p?.then, "function");
  equal(await p, undefined);
  if (performance.now() - start < 80) throw Error("Zu früh erfüllt");
});
test("2 · Ein kurzer Timer überholt einen langen", async () => {
  const log = [];
  await Promise.all([wait(100).then(() => log.push(1)), wait(5).then(() => log.push(2))]);
  equal(log,[2,1]);
});
test("3 · Erfolgswert nach Verzögerung", async () => {
  const start = performance.now();
  equal(await probe(true),"Online");
  if (performance.now() - start < 370) throw Error("Verzögerung fehlt");
});
test("3 · Ablehnung", () => rejects(() => probe(false),"Offline"));
for (const online of [true,false]) {
  const label = online ? "Online" : "Offline";
  test("4 · Anzeige " + label, async () => {
    const log = [];
    const p = checkService(online, x => log.push(x));
    equal(log, ["Prüfe"]);
    equal(typeof p?.then,"function");
    await p;
    equal(log, ["Prüfe",label]);
  });
  test("5 · Rückgabe " + label, async () => {
    const p = serviceLabel(online);
    equal(typeof p?.then,"function");
    equal(await p,"Dienst: " + label);
  });
}
test("6 · Echte JSON-Datei", async () => equal((await loadJSON("tickets.json")).map(t => t.id),[101,102,103,104]));
test("6 · URL und asynchroner Inhalt", async () => {
  const result = await loadJSON("abc", async path => {
    equal(path,"abc");
    return {ok:true,json:async () => ({id:47})};
  });
  equal(result,{id:47});
});
test("6 · HTTP-Status beachten", () => rejects(() => loadJSON("x",async () => ({ok:false,status:503})),"HTTP 503"));
test("6 · Netzfehler weitergeben", () => rejects(() => loadJSON("x",async () => {throw Error("Netz");}),"Netz"));
test("6 · Lesefehler weitergeben", () => rejects(() => loadJSON("x",async () => ({ok:true,json:async () => {throw Error("JSON");}})),"JSON"));
const rows = [{id:8,open:true},{id:4,open:false},{id:1,open:"true"},{id:7,open:true}];
test("7 · Strenge Auswahl und Reihenfolge", () => {
  const copy = structuredClone(rows);
  equal(openTickets(copy),[rows[0],rows[3]]);
  equal(copy,rows);
  equal(openTickets([]),[]);
});
test("7 · Formatfehler", () => rejects(() => openTickets({}),"Format"));
test("8 · Beide Abrufe starten vor der ersten Antwort", async () => {
  const jobs = [deferred(),deferred()];
  const calls = [];
  const p = dashboard("archiv", path => {
    calls.push(path);
    return path === "archiv" ? jobs[0].promise : jobs[1].promise;
  });
  await Promise.resolve();
  const count = calls.length;
  jobs[1].resolve({it:"Test"});
  jobs[0].resolve(rows);
  const result = await p;
  equal(count,2);
  equal(calls.sort(),["archiv","teams.json"]);
  equal(result.rows,[rows[0],rows[3]]);
  equal(result.teams,{it:"Test"});
});
test("8 · Ausfall der Teamdatei", () => rejects(() => dashboard("x",async path => {
  if (path === "teams.json") throw Error("Team fehlt");
  return rows;
}),"Team fehlt"));
for (const mode of ["Erfolg","Leer","Fehler"]) {
  test("9 · " + mode + " und Freigabe", async () => {
    const job = deferred();
    const state = {};
    const view = {
      busy(v){state.busy=v;}, reset(){state.reset=true;},
      message(v){state.message=v;}, render(r,t){state.rows=r;state.teams=t;}
    };
    const p = refresh("neu",view,url => {equal(url,"neu"); return job.promise;});
    const before = {...state};
    const data = mode === "Erfolg" ? rows.slice(0,1) : [];
    if (mode === "Fehler") job.reject(Error("Test"));
    else job.resolve({rows:data,teams:{x:1}});
    await p;
    equal(before.busy,true); equal(before.reset,true); equal(before.rows,[]);
    equal(before.message,"Lädt"); equal(state.busy,false); equal(state.rows,data);
    if (mode !== "Fehler") equal(state.teams,{x:1});
    equal(state.message,mode === "Fehler" ? "Fehler: Test" : data.length ? "Offen: 1" : "Keine offenen Tickets");
  });
}
for (const mode of ["alte Antwort","alter Fehler","Reset","aktueller Fehler"]) {
  test("10 · " + mode, async () => {
    const a = deferred(), b = deferred(), log = [];
    let n = 0;
    const choose = latest((ticket,teams) => {
      equal(ticket.id,5); equal(teams.it,"IT");
      return n++ === 0 ? a.promise : b.promise;
    }, x => log.push(x));
    const first = choose({id:5},{it:"IT"});
    equal(log,["Suche"]);
    if (mode === "Reset") await choose(null);
    else {
      const second = choose({id:5},{it:"IT"});
      if (mode === "aktueller Fehler") b.reject(Error("Neu"));
      else b.resolve("Neu");
      await second;
    }
    if (mode === "alter Fehler") a.reject(Error("Alt"));
    else a.resolve("Alt");
    await first;
    equal(log, mode === "Reset" ? ["Suche","Keine Auswahl"] :
      ["Suche","Suche",mode === "aktueller Fehler" ? "Fehler: Neu" : "Neu"]);
  });
}
async function runTests() {
  let passed = 0;
  for (const {name,run} of cases) {
    const item = document.createElement("li");
    document.getElementById("results").append(item);
    let timer;
    try {
      await Promise.race([Promise.resolve().then(run),new Promise((_,fail) => {
        timer = setTimeout(() => fail(Error("Keine Antwort")),2500);
      })]);
      item.className = "ok"; item.textContent = name + " ✓"; passed++;
    } catch (e) {
      item.className = "fail"; item.textContent = name + " — " + e.message;
    } finally { clearTimeout(timer); }
    document.getElementById("score").textContent = passed + " von " + cases.length + " bestanden";
  }
}
runTests();

