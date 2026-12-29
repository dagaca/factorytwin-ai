function dateOptions() {
  return M.dates
    .map(
      (d) => "<option " + (d === day ? "selected" : "") + ">" + d + "</option>",
    )
    .join("");
}
function errorMessage(r) {
  if (r[3] & 1) return t("recordedMotion");
  if (r[3] & 2) return t("recordedHandling");
  if (r[3] & 4) return t("recordedUnknown");
  return r[7] & 2 ? t("unusual") : t("noAlert");
}
function alarmType(r) {
  return r[3] ? marker(r) : r[7] & 2 ? t("modelOnlyBadge") : t("alertNone");
}
function checkMessage(r, a) {
  if (a) {
    let f = r[8][assets.indexOf(a)][1],
      name = f.split("_")[0];
    if (/^C[1-6]$/.test(name))
      return lang === "tr"
        ? "Motor komutu ile konveyörün hareketini karşılaştırın; olağan dışı açık/kapalı kalma durumunu kontrol edin."
        : "Compare the recorded motor command with conveyor movement; check unusual ON/OFF periods.";
    if (name.startsWith("LS"))
      return lang === "tr"
        ? "Parçanın sensörden geçişini ve sensörün algılama durumunu kontrol edin."
        : "Check the part passing the sensor and the sensor detection state.";
    if (name.startsWith("VA"))
      return lang === "tr"
        ? "Vakum sinyali ile parçanın tutulup tutulmadığını kontrol edin."
        : "Check the vacuum signal and whether the part is being held.";
    return lang === "tr"
      ? "Tutucunun hareket komutunu ve ilgili konum sinyalini karşılaştırın."
      : "Compare the handling command with its corresponding position signal.";
  }
  if (r[3] & 1) return t("checkMotion");
  if (r[3] & 2) return t("checkHandling");
  return t("checkUnknown");
}
function compareHTML(d) {
  const signal = signalName(
    d[1].replace("_mean", "").replace("_change_sum", ""),
  );
  const mean = d[1].endsWith("_mean");
  const explain = mean
    ? lang === "tr"
      ? "Bu aralıkta aktif kayıt oranı %" +
        fmt(d[2] * 100) +
        ". Geçmiş tipik oran %" +
        fmt(d[3] * 100) +
        "."
      : "This signal was active in " +
        fmt(d[2] * 100) +
        "% of records. The typical historical share was " +
        fmt(d[3] * 100) +
        "%."
    : lang === "tr"
      ? "Sinyal bu aralıkta " +
        fmt(d[2]) +
        " kez değişmiş. Geçmişteki tipik değişim sayısı " +
        fmt(d[3]) +
        "."
      : "The signal changed " +
        fmt(d[2]) +
        " times. The typical historical count was " +
        fmt(d[3]) +
        ".";
  return (
    '<div class="compare-tip"><span class="plain">' +
    t("signalEvidence") +
    "</span><strong>" +
    signal +
    '</strong><p class="observed-explanation">' +
    explain +
    '</p><div class="compare-value"><div>' +
    t("fullWindow") +
    "<b>" +
    val(d[1], d[2]) +
    "</b></div><div>" +
    t("usual") +
    "<b>" +
    val(d[1], d[3]) +
    "</b></div></div></div>"
  );
}
function render() {
  let r = state();
  if (!r) return;
  $("overviewPage").classList.toggle("hidden", page !== "overview");
  $("alarmsPage").classList.toggle("hidden", page !== "alarms");
  $("navOverview").classList.toggle("active", page === "overview");
  $("navAlarms").classList.toggle("active", page === "alarms");
  $("pageTitle").textContent =
    page === "overview" ? t("title") : t("alarmTitle");
  $("pageSubtitle").textContent =
    page === "overview" ? t("subtitle") : t("alarmSubtitle");
  const logs = DATA.days[day]
    .map((v, i) => [v, i])
    .filter(([v]) => v[3] || v[7] & 2);
  $("navCount").textContent = logs.length || "";
  $("topTime").textContent = day + " · " + r[0];
  $("variantProcess").textContent =
    r[2] === 1 ? t("correctColour") : t("swapColour");
  $("variantDetail").textContent =
    r[2] === 1 ? t("oneHandler") : t("twoHandlers");
  $("variantFlow").textContent =
    r[2] === 1 ? t("variantFlow1") : t("variantFlow2");
  $("day").innerHTML = dateOptions();
  $("alarmDay").innerHTML = dateOptions();
  $("slider").max = DATA.days[day].length - 1;
  $("slider").value = index;
  $("clock").textContent = day + " " + r[0];
  $("play").textContent = timer ? t("pause") : t("play");
  $("motor").textContent =
    assets.slice(0, 6).filter((a) => bit(r, a)).length + " / 6";
  $("sensor").textContent =
    assets.slice(0, 6).filter((a) => bit(r, "LS" + a.slice(1))).length + " / 6";
  $("alarm").textContent = r[7] & 2 ? t("yes") : t("none");
  $("alarm").style.color = r[7] & 2 ? "#b37c15" : "#088073";
  $("marker").textContent = r[3]
    ? lang === "tr"
      ? "Var"
      : "Present"
    : t("none");
  $("marker").style.color = r[3] ? "#b94b36" : "#088073";
  let has = Boolean(r[3] || r[7] & 2),
    candidate = assets[currentTop(r)];
  $("summaryBanner").className =
    "alert-banner " + (r[3] ? "err" : has ? "" : "ok");
  $("summaryText").innerHTML =
    "<b>" +
    t(r[3] ? "alertRecorded" : has ? "alertModel" : "alertNone") +
    "</b> · " +
    (r[3] ? marker(r) : has ? t("unusual") : t("normal"));
  $("status").className = "alertbox " + (r[3] ? "error" : has ? "warning" : "");
  $("status").textContent = r[3]
    ? marker(r) + " · " + t("operatorRecord")
    : has
      ? t("warning")
      : t("normal");
  $("lineSummary").innerHTML =
    '<div class="state-block ' +
    (candidate ? "warn" : "") +
    '">' +
    "<h3>" +
    t("inspectCandidate") +
    "</h3><strong>" +
    (candidate ? candidate + " · " + assetName(candidate) : t("none")) +
    "</strong><p>" +
    (candidate ? t("candidateOnly") : has ? t("noAssetWhy") : t("normal")) +
    "</p></div>";
  routeUI(r);
  floor(r);
  let a = selected,
    names = a.startsWith("C")
      ? [a, "LS" + a[1]]
      : ["TS", "BS", "ES", "RS", "EA", "BA", "VA", "S"].map((p) => p + a[1]);
  let headline = a.startsWith("C")
    ? bit(r, a)
      ? t("motorOn")
      : t("motorOff")
    : activeAsset(a, r)
      ? t("actuated")
      : t("notActuated");
  $("assetDetail").innerHTML =
    '<div class="asset-info"><div><span class="asset-kicker">' +
    a +
    '</span><h3 class="selected-title">' +
    assetName(a) +
    "</h3>" +
    pill(headline, activeAsset(a, r) ? "ok" : "") +
    "</div>" +
    (a.startsWith("C")
      ? "<span>" +
        pill(
          bit(r, "LS" + a[1]) ? t("partDetected") : t("noPart"),
          bit(r, "LS" + a[1]) ? "ok" : "",
        ) +
        "</span>"
      : "") +
    (a === candidate
      ? '<div class="state-block warn"><strong>' +
        t("assetScore") +
        "</strong><p>" +
        t("candidateOnly") +
        "</p></div>"
      : "") +
    '</div><details class="signal-list"><summary>' +
    t("showSignals") +
    "</summary>" +
    names
      .map((s) =>
        row(
          signalName(s),
          pill(bit(r, s) ? t("active") : t("inactive"), bit(r, s) ? "ok" : ""),
        ),
      )
      .join("") +
    "</details>";
  $("alarmTotal").textContent = fmt(logs.length) + " " + t("alarmCount");
  for (const [id, v] of [
    ["filterAll", "all"],
    ["filterMarked", "marked"],
    ["filterModel", "model"],
  ])
    $(id).classList.toggle("active", filter === v);
  let filtered = logs.filter(
    ([v]) =>
      filter === "all" ||
      (filter === "marked" && v[3]) ||
      (filter === "model" && !v[3] && v[7] & 2),
  );
  $("alarmList").innerHTML = filtered.length
    ? filtered
        .map(([v, i]) => {
          let c = assets[currentTop(v)];
          return (
            '<button class="alarm-line ' +
            (i === index ? "selected" : "") +
            '" data-action="chooseAlarm" data-value="' +
            i +
            '"><time>' +
            v[0] +
            "</time><span><strong>" +
            alarmType(v) +
            "</strong><small>" +
            (c ? c + " · " + assetName(c) : t("noMachine")) +
            "</small></span>" +
            pill(
              v[3] ? t("recorded") : t("modelOnlyBadge"),
              v[3] ? "err" : "warn",
            ) +
            "</button>"
          );
        })
        .join("")
    : '<p style="padding:14px">' + t("noAlarmRows") + "</p>";
  $("alarmDetail").innerHTML =
    '<p class="plain">' +
    t("currentTime") +
    ": " +
    day +
    " " +
    r[0] +
    '</p><div class="state-block ' +
    (r[3] ? "err" : has ? "warn" : "") +
    '"><h3>' +
    t("what") +
    "</h3><strong>" +
    alarmType(r) +
    "</strong><p>" +
    errorMessage(r) +
    "</p></div><h3>" +
    t("where") +
    '</h3><p class="readable"><b>' +
    (candidate
      ? candidate + " · " + assetName(candidate)
      : has
        ? t("noAsset")
        : t("none")) +
    '</b></p><p class="plain">' +
    (candidate ? t("candidateOnly") : has ? t("noAssetWhy") : t("normal")) +
    "</p>" +
    (candidate ? compareHTML(r[8][assets.indexOf(candidate)]) : "") +
    (has
      ? "<h3>" +
        t("whatCheck") +
        '</h3><p class="readable">' +
        checkMessage(r, candidate) +
        "</p>"
      : "");
  $("investigate").style.display = candidate ? "block" : "none";
  let stats = M.models;
  $("metrics").innerHTML =
    "<p>" +
    t("sourceCount") +
    ": " +
    fmt(M.rows) +
    " · " +
    t("testCount") +
    ": " +
    fmt(M.test) +
    " · " +
    t("testErrors") +
    ": " +
    fmt(M.test_errors) +
    "</p><table><thead><tr><th>" +
    t("model") +
    "</th><th>" +
    t("precision") +
    "</th><th>" +
    t("recall") +
    "</th><th>F1</th><th>" +
    t("falseAlarm") +
    "</th><th>" +
    t("miss") +
    "</th></tr></thead><tbody>" +
    Object.entries(stats)
      .map(
        ([k, v]) =>
          "<tr><td>" +
          k.replace("_", " ") +
          "</td><td>" +
          fmt(v.precision) +
          "</td><td>" +
          fmt(v.recall) +
          "</td><td>" +
          fmt(v.f1) +
          "</td><td>" +
          v.confusion[0][1] +
          "</td><td>" +
          v.confusion[1][0] +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table>";
  if (agentResult) showAgent(agentResult);
  else $("agentNote").textContent = "";
}
function showAgent(res) {
  let r = res;
  let html =
    '<div class="state-block"><h3>' +
    t("agentLocal") +
    (r.runtime === "langgraph-qwen"
      ? " · Qwen"
      : r.runtime === "offline"
        ? " · " + (lang === "tr" ? "Çevrimdışı" : "Offline")
        : "") +
    "</h3>";
  if (r.asset) {
    html +=
      "<strong>" +
      r.asset +
      " · " +
      assetName(r.asset) +
      "</strong><p>" +
      labelName(r.feature) +
      ": " +
      val(r.feature, r.value) +
      " / " +
      t("usual") +
      ": " +
      val(r.feature, r.baseline) +
      "</p>";
    if (r.verified) html += "<p>" + t("verification") + "</p>";
    html +=
      "<p>" + t("checkAsset") + '</p><p class="sub">' + t("reason") + "</p>";
  } else
    html +=
      "<p>" +
      t(
        r.status === "verification_failed"
          ? "verificationFailed"
          : "noCandidate",
      ) +
      "</p>";
  if (r.runtime === "offline")
    html += '<p class="sub">' + t("agentOffline") + "</p>";
  $("agentNote").innerHTML = html + "</div>";
}
