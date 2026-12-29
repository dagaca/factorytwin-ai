const DATA = JSON.parse(document.getElementById("dataset").textContent),
  M = DATA.meta,
  assets = M.assets,
  signals = M.signals;
let viewMode = "three",
  page = "overview",
  filter = "all";
let lang = "tr",
  day = M.default[0],
  index = M.default[1],
  selected = assets[0],
  timer = null,
  agentResult = null;
const dayEntries = DATA.days[day];
const illustrative = dayEntries.findIndex(
  (r) =>
    r[3] &&
    r[7] & 2 &&
    assets.slice(0, 6).filter((a) => Boolean((r[1] >>> signals.indexOf(a)) & 1))
      .length >= 2 &&
    assets
      .slice(0, 6)
      .some((a) => Boolean((r[1] >>> signals.indexOf("LS" + a.slice(1))) & 1)),
);
if (illustrative >= 0) index = illustrative;
if (dayEntries[index][7] & 2)
  selected =
    assets[
      dayEntries[index][8].reduce(
        (best, x, i) => (x[0] > dayEntries[index][8][best][0] ? i : best),
        0,
      )
    ];
const $ = (id) => document.getElementById(id),
  t = (k) => text[lang][k] ?? k,
  fmt = (n) =>
    Number(n).toLocaleString(lang === "tr" ? "tr-TR" : "en-US", {
      maximumFractionDigits: 3,
    });
const state = () => DATA.days[day][index],
  bit = (r, s) =>
    signals.includes(s) && Boolean((r[1] >>> signals.indexOf(s)) & 1);
const assetName = (a) =>
  a[0] === "C"
    ? t("conveyor") + " " + a.slice(1)
    : t("jack") + " " + a.slice(1);
const signalLabels = {
  tr: {
    C: "Motor",
    LS: "Parça konum sensörü",
    TS: "Üst konum sensörü",
    BS: "Alt konum sensörü",
    ES: "İleri konum sensörü",
    RS: "Geri konum sensörü",
    EA: "İleri hareket aktüatörü",
    BA: "Alt hareket aktüatörü",
    VA: "Vakum sinyali",
    S: "Kaydırma sinyali",
  },
  en: {
    C: "Motor",
    LS: "Part position sensor",
    TS: "Top position sensor",
    BS: "Bottom position sensor",
    ES: "Extended position sensor",
    RS: "Retracted position sensor",
    EA: "Extension actuator",
    BA: "Lowering actuator",
    VA: "Vacuum signal",
    S: "Slide signal",
  },
};
const signalName = (s) =>
  (signalLabels[lang][s.replace(/\d+$/, "")] || s) + " (" + s + ")";
const labelName = (f) =>
  f.endsWith("_mean")
    ? signalName(f.replace("_mean", "")) + " · " + t("avg")
    : signalName(f.replace("_change_sum", "")) + " · " + t("changes");
const val = (f, n) =>
  f.endsWith("_mean")
    ? lang === "tr"
      ? "%" + fmt(n * 100)
      : fmt(n * 100) + "%"
    : fmt(n);
function marker(r) {
  return (
    [
      r[3] & 1 ? t("motion") : "",
      r[3] & 2 ? t("handling") : "",
      r[3] & 4 ? t("unknown") : "",
    ]
      .filter(Boolean)
      .join(" / ") || t("markerNone")
  );
}
function pill(v, style = "") {
  return '<span class="badge ' + style + '">' + v + "</span>";
}
function row(k, v) {
  return '<div class="row"><span>' + k + "</span><b>" + v + "</b></div>";
}
function setLang(l) {
  lang = l;
  document.documentElement.lang = l;
  $("tr").classList.toggle("active", l === "tr");
  $("en").classList.toggle("active", l === "en");
  document
    .querySelectorAll("[data-t]")
    .forEach((e) => (e.textContent = t(e.dataset.t)));
  render();
}
function selectDay(v) {
  if (!Object.hasOwn(DATA.days, v)) return;
  day = v;
  index = 0;
  agentResult = null;
  render();
}
function choose(v) {
  if (!Number.isFinite(v)) return;
  index = Math.max(0, Math.min(DATA.days[day].length - 1, v));
  agentResult = null;
  render();
}
function step(n) {
  choose(index + n);
}
function pause() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  $("play").textContent = t("play");
}
function toggle() {
  if (timer) {
    pause();
    return;
  }
  timer = setInterval(() => {
    if (index >= DATA.days[day].length - 1) pause();
    else step(+$("speed").value);
  }, 450);
  $("play").textContent = t("pause");
}
function jump() {
  for (let n = index + 1; n < DATA.days[day].length; n++) {
    if (DATA.days[day][n][7] & 2 || DATA.days[day][n][3]) {
      choose(n);
      if (currentTop(state()) >= 0) selected = assets[currentTop(state())];
      render();
      return;
    }
  }
  $("agentNote").textContent = t("unavailable");
}
function hit(a) {
  if (!assets.includes(a)) return;
  selected = a;
  agentResult = null;
  render();
}
function changeView(v) {
  viewMode = v;
  render();
}
function go(p) {
  pause();
  page = p;
  render();
  if (page === "alarms" && document.querySelector) {
    const selectedRow = document.querySelector("#alarmList .selected");
    if (selectedRow) selectedRow.scrollIntoView({ block: "nearest" });
  }
}
function filterAlarms(v) {
  filter = v;
  render();
}
function chooseAlarm(i) {
  choose(i);
  let n = currentTop(state());
  if (n >= 0) selected = assets[n];
  render();
}
const routeOrder = ["C3", "C4", "C5", "C6", "C1", "C2"];
function activeAsset(a, r) {
  return a[0] === "C"
    ? bit(r, a)
    : ["EA", "BA", "VA", "S"].some((s) => bit(r, s + a[1]));
}
function statusAsset(a, r) {
  return a === assets[currentTop(r)]
    ? "#e8ad37"
    : activeAsset(a, r)
      ? "#12a98c"
      : "#78929c";
}
function routeUI(r) {
  const steps = routeOrder
    .map((asset, i) => {
      const review = asset === assets[currentTop(r)];
      const running = activeAsset(asset, r);
      const part = bit(r, "LS" + asset.slice(1));
      const cls = review ? "look" : running ? "run" : "";
      return (
        '<button class="flow-step ' +
        cls +
        (i === 0 ? " first-step" : "") +
        '" data-action="hit" data-value="' +
        asset +
        '">' +
        '<span class="step-index">' +
        (i === 0 ? t("loopStartLabel") : String(i + 1).padStart(2, "0")) +
        "</span>" +
        "<strong>" +
        asset +
        "</strong>" +
        "<small>" +
        (part
          ? t("partHere")
          : i === 0
            ? t("cycleStart")
            : t("conveyorShort")) +
        "</small></button>"
      );
    })
    .join('<span class="step-arrow" aria-hidden="true">→</span>');
  $("route").innerHTML =
    '<div class="flow-step scenario-step"><span class="step-index">' +
    t("startLabel") +
    "</span><strong>IN-01</strong><small>" +
    t("feedLabel") +
    "</small></div>" +
    '<span class="step-arrow" aria-hidden="true">→</span>' +
    steps +
    '<span class="step-arrow return-arrow" aria-hidden="true">→</span>' +
    '<button class="flow-step last-step" data-action="hit" data-value="C3"><span class="step-index">' +
    t("finishLabel") +
    "</span><strong>C3</strong><small>" +
    t("cycleEnd") +
    "</small></button>" +
    '<span class="step-arrow scenario-arrow" aria-hidden="true">→</span>' +
    '<div class="flow-step scenario-step"><span class="step-index">' +
    t("transferStep") +
    "</span><strong>R1</strong><small>" +
    t("robotLabel") +
    "</small></div>" +
    '<span class="step-arrow scenario-arrow" aria-hidden="true">→</span>' +
    '<div class="flow-step scenario-step out-stage"><span class="step-index">' +
    t("exitLabel") +
    "</span><strong>OUT-01</strong><small>" +
    t("exitConveyor") +
    "</small></div>";
}
