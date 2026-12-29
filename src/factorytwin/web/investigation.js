/** Fetch a verified investigation from the local API, never pretend an offline result is verified. */
async function investigate() {
  pause();
  const record = state();
  const requestedDay = day;
  const requestedIndex = index;
  const stillSelected = () => day === requestedDay && index === requestedIndex;
  $("agentNote").textContent = t("working");

  if (!["127.0.0.1", "localhost"].includes(window.location.hostname)) {
    const top = currentTop(record);
    if (top < 0) {
      agentResult = { runtime: "offline", status: "no_candidate" };
    } else {
      const [_, feature, value, baseline] = record[8][top];
      agentResult = {
        runtime: "offline",
        asset: assets[top],
        feature,
        value,
        baseline,
      };
      selected = assets[top];
    }
    render();
    return;
  }

  try {
    const response = await fetch("/api/investigate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: requestedDay, index: requestedIndex }),
    });
    if (!response.ok) throw new Error("Investigation API unavailable");
    const result = await response.json();
    if (!stillSelected()) return;
    // Only display equipment returned by the constrained, verified local API.
    if (result.asset && (!result.verified || !assets.includes(result.asset))) {
      throw new Error("Unverified equipment response");
    }
    if (
      result.feature &&
      !record[8].some((candidate) => candidate[1] === result.feature)
    ) {
      throw new Error("Unrecognized feature response");
    }
    agentResult = result;
    if (result.asset) selected = result.asset;
    render();
  } catch {
    if (stillSelected()) $("agentNote").textContent = t("apiUnavailable");
  }
}
