/** A single delegated listener serves both static controls and generated SVG/alert rows. */
const actions = {
  setLang,
  go,
  changeView,
  toggle,
  step: (value) => step(Number(value)),
  jump,
  hit,
  filterAlarms,
  chooseAlarm: (value) => chooseAlarm(Number(value)),
  investigate,
  resetCamera,
  playFlowDemo,
  zoomIn: () => zoomCamera(0.85),
  zoomOut: () => zoomCamera(1.15),
};
document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const handler = actions[control.dataset.action];
  if (handler) handler(control.dataset.value);
});
document.addEventListener("keydown", (event) => {
  const control = event.target.closest("g[data-action]");
  if (control && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    actions[control.dataset.action]?.(control.dataset.value);
  }
});
document.addEventListener("change", (event) => {
  if (event.target.dataset.change === "selectDay")
    selectDay(event.target.value);
});
document.addEventListener("input", (event) => {
  if (event.target.dataset.input === "choose") {
    pause();
    choose(Number(event.target.value));
  }
});
setLang("tr");
