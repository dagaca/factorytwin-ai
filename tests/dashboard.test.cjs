/** Smoke-test the actual offline bundle using Node's VM and a minimal DOM harness.
 * No claim of pixel-based browser or visual regression testing.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../docs/historical.html"), "utf8");
const match = source.match(/<script id="dataset" type="application\/json">([\s\S]*?)<\/script>\s*<script id="scene-vendor">[\s\S]*?<\/script>\s*<script>([\s\S]*?)<\/script>/);
assert.ok(match, "Offline dashboard must include replay and application bundle");

const nodes = new Map();
const handlers = {};
function get(id) {
  if (!nodes.has(id)) nodes.set(id, {
    innerHTML: "", textContent: "", style: {}, classList: { toggle() {} },
    dataset: {}, value: "1", max: 0, className: "",
  });
  return nodes.get(id);
}
get("dataset").textContent = match[1];
const document = {
  getElementById: get,
  documentElement: { lang: "" },
  querySelectorAll: () => [],
  addEventListener: (name, handler) => { handlers[name] = handler; },
};
const window = { location: { hostname: "" } };
const context = vm.createContext({
  document, window, console, setInterval: () => 1, clearInterval: () => {},
  fetch: async () => { throw new Error("No server"); },
});
vm.runInContext(match[2], context);

function click(action, value) {
  return handlers.click({
    target: { closest: () => ({ dataset: { action, value } }) },
  });
}

async function main() {
  assert.match(get("pageTitle").textContent, /Hat genel görünümü/);
  assert.match(get("objects").innerHTML, /C6/);
  assert.match(get("status").textContent, /Operatör/);
  assert.match(get("route").innerHTML, /GİRİŞ/); assert.match(get("route").innerHTML, /Çevrim sonu/); assert.match(get("route").innerHTML, /OUT-01/); assert.match(get("route").innerHTML, /Transfer robotu/);
  click("setLang", "en");
  assert.match(get("pageTitle").textContent, /Line overview/);
  click("changeView", "plan");
  assert.match(get("objects").innerHTML, /C3/);
  click("go", "alarms");
  assert.match(get("alarmDetail").innerHTML, /What happened\?/);
  click("filterAlarms", "marked");
  assert.match(get("alarmList").innerHTML, /Fault recorded/);
  click("chooseAlarm", "282");
  assert.match(get("alarmDetail").innerHTML, /C6/);
  click("investigate");
  assert.match(get("agentNote").innerHTML, /Offline/);
  assert.match(get("agentNote").innerHTML, /precomputed/);
  click("setLang", "tr");
  click("filterAlarms", "model");
  assert.match(get("alarmList").innerHTML, /Kontrol önerisi/);

  // A served page/API error is not silently represented as successful offline evidence.
  window.location.hostname = "127.0.0.1";
  click("chooseAlarm", "282");
  click("investigate");
  await new Promise(resolve => setImmediate(resolve));
  assert.match(get("agentNote").textContent, /tamamlanamadı/);
  console.log("Dashboard smoke tests passed: language, scene, alarms, event delegation, offline/API handling");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
