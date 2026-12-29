/** Bridge the source replay to the locally bundled Three.js scene. */
let scene3d = null;
let attemptedWebGL = false;
let webglFailed = false;

function sceneState(record) {
  const candidate = assets[currentTop(record)];
  return Object.fromEntries(
    assets.map((asset) => {
      const active = activeAsset(asset, record);
      const review = asset === candidate;
      const index = asset.slice(1);
      const isConveyor = asset[0] === "C";
      const status = isConveyor
        ? t(active ? "motorOn" : "motorOff")
        : t(active ? "active" : "inactive");
      return [
        asset,
        {
          title:
            asset +
            " · " +
            (asset === "C3"
              ? t("entryReturn")
              : isConveyor
                ? t("conveyor")
                : t("jackShort")),
          status: status + (review ? " · " + t("inspectShort") : ""),
          active,
          review,
          part: isConveyor && bit(record, "LS" + index),
          extended:
            !isConveyor &&
            (bit(record, "ES" + index) || bit(record, "EA" + index)),
          lowered:
            !isConveyor &&
            (bit(record, "BS" + index) || bit(record, "BA" + index)),
          vacuum: !isConveyor && bit(record, "VA" + index),
        },
      ];
    }),
  );
}

function floor(record) {
  if (viewMode === "three" && !attemptedWebGL) {
    attemptedWebGL = true;
    try {
      if (typeof FactoryTwinScene === "undefined")
        throw new Error("3D rendering unavailable");
      // Mount only while visible, so the first renderer dimensions are correct.
      $("threeViewport").classList.toggle("hidden", false);
      scene3d = FactoryTwinScene.mount({
        container: $("threeViewport"),
        labels: $("threeLabels"),
        connections: $("threeConnections"),
        onSelect: hit,
      });
    } catch (error) {
      console.warn("3D rendering unavailable; using the isometric diagram.");
      webglFailed = true;
    }
  }
  const renderThree = viewMode === "three" && scene3d && !webglFailed;
  $("threeViewport").classList.toggle("hidden", !renderThree);
  $("floor").classList.toggle("hidden", Boolean(renderThree));
  $("webglInfo").classList.toggle(
    "hidden",
    !(viewMode === "three" && webglFailed),
  );
  $("three").classList.toggle("active", viewMode === "three");
  $("iso").classList.toggle("active", viewMode === "iso");
  $("plan").classList.toggle("active", viewMode === "plan");
  if (scene3d) scene3d.show(Boolean(renderThree) && page === "overview");
  if (renderThree) {
    scene3d.update(sceneState(record), selected, {
      input: "IN-01 · " + t("feedLabel"),
      robot: "R1 · " + t("robotLabel"),
      output: "OUT-01 · " + t("exitConveyor"),
      tag: t("scenarioShort"),
      active: t("demoActive"),
      product: t("trackedProduct"),
    });
    return;
  }
  if (viewMode === "three" && webglFailed) planFloor(record);
  else drawFallback(record);
}

function resetCamera() {
  scene3d?.reset();
}
function zoomCamera(scale) {
  scene3d?.zoom(scale);
}

// A separate user-triggered illustrative route, not historical part tracking.
function playFlowDemo(mode = "full") {
  pause();
  viewMode = "three";
  render();
  if (!scene3d || webglFailed) {
    $("flowDemoStatus").textContent = t("demoUnavailable");
    return;
  }
  const stages = ["approach", "pick", "transfer", "place", "complete"];
  const progressFor = {
    feed: -1,
    moving: -1,
    approach: 0,
    pick: 1,
    transfer: 2,
    place: 3,
    release: 3,
    outfeed: 4,
    complete: 4,
    stopped: -1,
  };
  $("transferStages").classList.toggle("hidden", false);
  scene3d.playFlow(
    (phase) => {
      const messages = {
        feed: "demoFeed",
        moving: "demoMoving",
        approach: "demoApproach",
        pick: "demoPick",
        transfer: "demoTransfer",
        place: "demoPlace",
        release: "demoRelease",
        outfeed: "demoOutfeed",
        complete: "demoComplete",
        stopped: "demoStopped",
      };
      $("flowDemoStatus").textContent = t(messages[phase] || "demoMoving");
      $("dockOverlay").classList.toggle("demo-active", phase !== "stopped");
      $("transferStages").classList.toggle("hidden", phase === "stopped");
      for (const node of document.querySelectorAll(
        "#transferStages [data-stage]",
      )) {
        const step = stages.indexOf(node.dataset.stage);
        node.classList.toggle("current", step === progressFor[phase]);
        node.classList.toggle(
          "done",
          step < progressFor[phase] || phase === "complete",
        );
      }
    },
    mode === "transfer" ? "transfer" : "full",
  );
}
