const projection = (x, y, z = 0) => [
  485 + (x - y) * 48,
  120 + (x + y) * 25 - z * 48,
];
function polygon(points, fill, stroke = "#506978", width = 1) {
  return (
    '<polygon points="' +
    points
      .map((p) =>
        projection(...p)
          .map((v) => v.toFixed(1))
          .join(","),
      )
      .join(" ") +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>'
  );
}
function line(a, b, color, width = 2, dash = "") {
  return (
    '<line x1="' +
    projection(...a)[0] +
    '" y1="' +
    projection(...a)[1] +
    '" x2="' +
    projection(...b)[0] +
    '" y2="' +
    projection(...b)[1] +
    '" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" ' +
    (dash ? 'stroke-dasharray="' + dash + '"' : "") +
    "/>"
  );
}
function box(
  x,
  y,
  w,
  d,
  z,
  h,
  top = "#c8d7df",
  side = "#8aa1ae",
  front = "#6c8593",
) {
  return (
    polygon(
      [
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      front,
    ) +
    polygon(
      [
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h],
      ],
      side,
    ) +
    polygon(
      [
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      top,
    )
  );
}
const layout = {
  C3: [0, 0, 3.3, 1.25, "x", 1],
  C4: [3.3, 0, 3.3, 1.25, "x", 1],
  C5: [5.35, 1.25, 1.25, 3.5, "y", 1],
  C6: [3.3, 4.75, 3.3, 1.25, "x", -1],
  C1: [0, 4.75, 3.3, 1.25, "x", -1],
  C2: [0, 1.25, 1.25, 3.5, "y", -1],
};
function currentTop(r) {
  return r[7] & 2
    ? r[8].reduce((best, x, i) => (x[0] > r[8][best][0] ? i : best), 0)
    : -1;
}
function wrap(a, shape) {
  return (
    '<g class="asset" role="button" tabindex="0" aria-label="' +
    assetName(a) +
    '" data-action="hit" data-value="' +
    a +
    '">' +
    shape +
    "</g>"
  );
}
function svgText(x, y, value, opts = "") {
  return '<text x="' + x + '" y="' + y + '" ' + opts + ">" + value + "</text>";
}
function label(a, px, py, x, y, r, compact = false) {
  const w = a[0] === "J" ? 184 : 155,
    h = 48,
    c = statusAsset(a, r),
    is = a === selected,
    v =
      a === assets[currentTop(r)]
        ? a.startsWith("C")
          ? (activeAsset(a, r) ? t("motorOn") : t("motorOff")) +
            " · " +
            (lang === "tr" ? "İncele" : "Inspect")
          : t("assetScore")
        : a.startsWith("C")
          ? activeAsset(a, r)
            ? t("motorOn")
            : t("motorOff")
          : activeAsset(a, r)
            ? t("active")
            : t("inactive");
  const tx = x + w / 2,
    ty = y + h / 2;
  return wrap(
    a,
    '<path d="M' +
      px +
      " " +
      py +
      " L" +
      tx +
      " " +
      ty +
      '" stroke="' +
      c +
      '" stroke-width="1.7" fill="none"/><circle cx="' +
      px +
      '" cy="' +
      py +
      '" r="6" fill="' +
      c +
      '" stroke="white" stroke-width="2"/><rect x="' +
      (x + 2) +
      '" y="' +
      (y + 3) +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="8" fill="#1e394e" opacity=".13"/><rect class="label" x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="8" stroke="' +
      (is ? c : "#c1d1d7") +
      '" stroke-width="' +
      (is ? 2.5 : 1) +
      '" fill="#fff"/><rect x="' +
      x +
      '" y="' +
      (y + 5) +
      '" width="5" height="' +
      (h - 10) +
      '" rx="2" fill="' +
      c +
      '"/>' +
      svgText(
        x + 12,
        y + 18,
        a + " · " + (a[0] === "C" ? t("conveyor") : t("jack")),
        'fill="#173e50" font-weight="700" font-size="12"',
      ) +
      svgText(
        x + 12,
        y + 35,
        v,
        'font-size="11" font-weight="600" fill="' +
          (a === assets[currentTop(r)] ? "#9a6813" : "#557582") +
          '"',
      ),
  );
}
function projectedTip(points, clr) {
  return polygon(points, clr, "none", 0);
}
function drawFallback(r) {
  $("iso").classList.toggle("active", viewMode === "iso");
  $("plan").classList.toggle("active", viewMode === "plan");
  if (viewMode === "plan") {
    planFloor(r);
    return;
  }
  const top = assets[currentTop(r)],
    background = "#d6e2e6";
  let out = '<rect width="1000" height="605" fill="' + background + '"/>';
  // Factory bay: perspective floor tiles, marked equipment boundary, no invented process assets.
  out += polygon(
    [
      [-2.2, -1.9, -0.17],
      [8.8, -1.9, -0.17],
      [8.8, 8.2, -0.17],
      [-2.2, 8.2, -0.17],
    ],
    "url(#base)",
    "#a1b6be",
    1,
  );
  for (let i = -2; i < 9; i++) {
    out += line([i, -1.9, -0.15], [i, 8.2, -0.15], "#b5c7cb", 0.75);
    if (i <= 8) out += line([-2.2, i, -0.15], [8.8, i, -0.15], "#b5c7cb", 0.75);
  }
  out += polygon(
    [
      [-0.38, -0.38, -0.02],
      [6.98, -0.38, -0.02],
      [6.98, 6.38, -0.02],
      [-0.38, 6.38, -0.02],
    ],
    "#829aa4",
    "#f5ca55",
    3.5,
  );
  out += polygon(
    [
      [-0.16, -0.16, 0.005],
      [6.76, -0.16, 0.005],
      [6.76, 6.16, 0.005],
      [-0.16, 6.16, 0.005],
    ],
    "#c1cdd1",
    "#c1cdd1",
    1,
  );
  const targets = {};
  // Layer far-to-near zones, each conveyor has a realistic frame, motor housing, rollers, sensor light and direction.
  for (const a of ["C3", "C4", "C2", "C5", "C1", "C6"]) {
    const [x, y, w, d, axis, dir] = layout[a],
      c = statusAsset(a, r),
      isOn = activeAsset(a, r);
    let sh = polygon(
      [
        [x - 0.07, y - 0.07, -0.015],
        [x + w + 0.12, y - 0.07, -0.015],
        [x + w + 0.12, y + d + 0.12, -0.015],
        [x - 0.07, y + d + 0.12, -0.015],
      ],
      "#78949c",
      "#78949c",
      1,
    );
    for (const [xx, yy] of [
      [x + 0.16, y + 0.15],
      [x + w - 0.32, y + 0.15],
      [x + 0.16, y + d - 0.32],
      [x + w - 0.32, y + d - 0.32],
    ]) {
      sh += box(
        xx - 0.07,
        yy - 0.07,
        0.3,
        0.3,
        0,
        0.035,
        "#647b86",
        "#4e6875",
        "#405966",
      );
      sh += box(
        xx,
        yy,
        0.16,
        0.16,
        0.035,
        0.54,
        "#b8c9cf",
        "#688493",
        "#597480",
      );
      sh += line([xx, yy, 0.13], [xx + 0.12, yy + 0.12, 0.48], "#e1e9e9", 1.6);
    }
    sh += box(
      x + 0.02,
      y + 0.02,
      w - 0.04,
      d - 0.04,
      0.4,
      0.27,
      "url(#metal)",
      "#5b7888",
      "#597281",
    );
    sh += box(
      x + 0.11,
      y + 0.11,
      w - 0.22,
      d - 0.22,
      0.675,
      0.065,
      "#314b59",
      "#344c58",
      "#314754",
    );
    const n = Math.ceil((axis === "x" ? w : d) * 10);
    for (let j = 0; j < n; j++) {
      const frac = (j + 0.5) / n;
      if (axis === "x") {
        const xx = x + 0.15 + (w - 0.3) * frac;
        sh +=
          line([xx, y + 0.14, 0.76], [xx, y + d - 0.14, 0.76], "#203d4b", 3.5) +
          line(
            [xx - 0.017, y + 0.14, 0.77],
            [xx - 0.017, y + d - 0.14, 0.77],
            "#91aeb8",
            2.1,
          );
      } else {
        const yy = y + 0.15 + (d - 0.3) * frac;
        sh +=
          line([x + 0.14, yy, 0.76], [x + w - 0.14, yy, 0.76], "#203d4b", 3.5) +
          line(
            [x + 0.14, yy - 0.017, 0.77],
            [x + w - 0.14, yy - 0.017, 0.77],
            "#91aeb8",
            2.1,
          );
      }
    }
    // Chassis guide rails and status strip.
    if (axis === "x") {
      sh +=
        box(x, y, w, 0.09, 0.69, 0.12, "#c7d8dc", "#7897a6", "#657e8c") +
        box(
          x,
          y + d - 0.09,
          w,
          0.09,
          0.69,
          0.12,
          "#c7d8dc",
          "#7897a6",
          "#657e8c",
        );
      sh += line(
        [x + 0.1, y + d - 0.045, 0.815],
        [x + w - 0.1, y + d - 0.045, 0.815],
        c,
        4,
      );
    } else {
      sh +=
        box(x, y, 0.09, d, 0.69, 0.12, "#c7d8dc", "#7897a6", "#657e8c") +
        box(
          x + w - 0.09,
          y,
          0.09,
          d,
          0.69,
          0.12,
          "#c7d8dc",
          "#7897a6",
          "#657e8c",
        );
      sh += line(
        [x + w - 0.045, y + 0.1, 0.815],
        [x + w - 0.045, y + d - 0.1, 0.815],
        c,
        4,
      );
    }
    // Enclosed motor on the outside edge. Its color follows the recorded motor signal.
    const mx = axis === "x" ? x + w - 0.57 : x === 0 ? x - 0.3 : x + w - 0.02,
      my = axis === "x" ? (y === 0 ? y - 0.25 : y + d - 0.02) : y + d - 0.65;
    sh +=
      box(mx, my, 0.49, 0.38, 0.37, 0.33, "#7292a1", "#3c667b", "#385969") +
      box(
        mx + 0.07,
        my + 0.055,
        0.33,
        0.26,
        0.71,
        0.07,
        "#c1d0d5",
        "#637d89",
        "#53717f",
      );
    for (let j = 0; j < 4; j++)
      sh += line(
        [mx + 0.08 + j * 0.08, my + 0.39, 0.42],
        [mx + 0.08 + j * 0.08, my + 0.39, 0.64],
        "#8ca1a7",
        1.5,
      );
    const mp = projection(mx + 0.24, my + 0.18, 0.8);
    sh +=
      '<circle cx="' +
      mp[0] +
      '" cy="' +
      mp[1] +
      '" r="4.5" fill="' +
      (isOn ? "#26e6ac" : "#657782") +
      '" stroke="#d7e4e8" stroke-width="1"/>';
    const xx = x + w / 2,
      yy = y + d / 2;
    for (const off of [-0.75, 0.0, 0.75]) {
      const cx = axis === "x" ? xx + off : xx,
        cy = axis === "x" ? yy : yy + off,
        z = 0.79;
      const pts =
        axis === "x"
          ? [
              [cx - 0.24 * dir, cy - 0.22, z],
              [cx + 0.18 * dir, cy, z],
              [cx - 0.24 * dir, cy + 0.22, z],
              [cx - 0.09 * dir, cy, z],
            ]
          : [
              [cx - 0.22, cy - 0.24 * dir, z],
              [cx, cy + 0.18 * dir, z],
              [cx + 0.22, cy - 0.24 * dir, z],
              [cx, cy - 0.09 * dir, z],
            ];
      sh +=
        "<g " +
        (isOn ? 'class="flow-arrow"' : "") +
        ">" +
        projectedTip(pts, isOn ? "#42f0c4" : "#dce9ed") +
        "</g>";
    }
    const sensor = "LS" + a.slice(1),
      seen = bit(r, sensor);
    if (seen) {
      sh += box(
        xx - 0.21,
        yy - 0.21,
        0.42,
        0.42,
        0.8,
        0.11,
        "#d4e0dc",
        "#718e97",
        "#6b8089",
      );
      sh += box(
        xx - 0.13,
        yy - 0.13,
        0.26,
        0.26,
        0.91,
        0.24,
        "#f2e1a7",
        "#bba165",
        "#9a884e",
      );
    }
    const sx = axis === "x" ? x + w - 0.34 : x + w - 0.16,
      sy = axis === "x" ? y + d - 0.16 : y + d - 0.34;
    sh += box(
      sx,
      sy,
      0.13,
      0.13,
      0.81,
      0.3,
      seen ? "#41e8af" : "#8eabb2",
      "#4b7282",
      "#395967",
    );
    const sp = projection(sx + 0.065, sy + 0.065, 1.11);
    sh +=
      '<circle cx="' +
      sp[0] +
      '" cy="' +
      sp[1] +
      '" r="3" fill="' +
      (seen ? "#29ffba" : "#bbced0") +
      '"/>';
    targets[a] = projection(xx, yy, 1.02);
    out += wrap(a, sh);
  }
  // Vacuum handling stations. The arm position and vacuum output follow the corresponding recorded bits.
  for (const [a, x, y] of [
    ["J1", 1.78, 2.83],
    ["J2", 3.95, 1.8],
  ]) {
    const id = a[1],
      c = statusAsset(a, r),
      extended = bit(r, "ES" + id) || bit(r, "EA" + id),
      lower = bit(r, "BS" + id) || bit(r, "BA" + id),
      vacuum = bit(r, "VA" + id);
    let sh =
      box(
        x - 0.07,
        y - 0.07,
        1.64,
        1.36,
        0,
        0.12,
        "#6e8793",
        "#597985",
        "#4c6a79",
      ) + box(x, y, 1.5, 1.2, 0.12, 0.22, "#c4d1d6", "#8ca6b1", "#6f8b9a");
    sh +=
      box(
        x + 0.08,
        y + 0.12,
        0.37,
        0.37,
        0.34,
        1.54,
        "#e7b956",
        "#ae7929",
        "#a9823b",
      ) +
      box(
        x + 0.07,
        y + 0.1,
        1.3,
        0.4,
        1.76,
        0.26,
        "#ffd17b",
        "#ac7b2c",
        "#c2913a",
      );
    sh += box(
      x + 0.11,
      y + 0.15,
      1.16,
      0.3,
      1.69,
      0.08,
      "#6d7d86",
      "#3d5968",
      "#415a66",
    );
    const xx = x + (extended ? 1.06 : 0.6),
      zz = lower ? 0.7 : 1.12;
    sh +=
      box(
        xx - 0.05,
        y + 0.08,
        0.34,
        0.4,
        1.7,
        0.2,
        "#9bb3bf",
        "#54788a",
        "#476779",
      ) +
      box(
        xx,
        y + 0.18,
        0.24,
        0.22,
        zz,
        1.7 - zz,
        "#d6e4e7",
        "#829fae",
        "#6c8793",
      ) +
      box(
        xx - 0.11,
        y + 0.08,
        0.47,
        0.4,
        zz - 0.08,
        0.12,
        "#6d8791",
        "#31586c",
        "#294b5c",
      );
    sh += box(
      xx - 0.03,
      y + 0.17,
      0.31,
      0.2,
      zz - 0.19,
      0.11,
      vacuum ? "#22dbaa" : "#9aadb4",
      "#577680",
      "#476570",
    );
    sh += box(
      x + 1.06,
      y + 0.8,
      0.28,
      0.27,
      0.34,
      0.34,
      "#758c98",
      "#4d6676",
      "#3f5c6c",
    );
    const q = projection(x + 1.19, y + 0.93, 0.71);
    sh +=
      '<circle cx="' +
      q[0] +
      '" cy="' +
      q[1] +
      '" r="5" fill="' +
      c +
      '" stroke="#fff" stroke-width="1.5"/>';
    targets[a] = projection(xx + 0.1, y + 0.3, 1.55);
    out += wrap(a, sh);
  }
  // Compact equipment callouts with a status stripe.
  const ps = {
    C3: [240, 28],
    C4: [625, 28],
    C5: [817, 258],
    C6: [642, 500],
    C1: [178, 500],
    C2: [24, 258],
    J1: [210, 350],
    J2: [613, 350],
  };
  for (const a of assets) out += label(a, ...targets[a], ...ps[a], r);
  $("objects").innerHTML = out;
}
function planFloor(r) {
  let out =
    '<rect width="1000" height="605" fill="#dce7e9"/><rect x="124" y="63" width="752" height="480" rx="13" fill="#edf3f3" stroke="#a5bbbf" stroke-width="2"/>';
  for (let x = 140; x < 865; x += 40)
    out +=
      '<line x1="' + x + '" y1="70" x2="' + x + '" y2="540" stroke="#d4e0e1"/>';
  for (let y = 80; y < 543; y += 40)
    out +=
      '<line x1="130" y1="' +
      y +
      '" x2="870" y2="' +
      y +
      '" stroke="#d4e0e1"/>';
  const coords = {
    C3: [160, 90, 330, 92, "x", 1],
    C4: [510, 90, 330, 92, "x", 1],
    C5: [748, 201, 92, 204, "y", 1],
    C6: [510, 425, 330, 92, "x", -1],
    C1: [160, 425, 330, 92, "x", -1],
    C2: [160, 201, 92, 204, "y", -1],
  };
  // Blue lanes are illustrative, and never drive the source equipment state.
  // The original ring stays intact; its return at C3 reaches the R1 transfer cell.
  out +=
    '<rect x="17" y="89" width="137" height="45" rx="6" fill="#bedcea" stroke="#438bb5" stroke-width="2"/>';
  for (let x = 25; x < 148; x += 10)
    out +=
      '<line x1="' +
      x +
      '" y1="94" x2="' +
      x +
      '" y2="129" stroke="#659dbb" stroke-width="3"/>';
  out +=
    svgText(
      78,
      82,
      "IN-01 · " + t("feedLabel"),
      'text-anchor="middle" font-size="11" fill="#346a8e" font-weight="700"',
    ) +
    svgText(
      85,
      119,
      "→",
      'text-anchor="middle" font-size="25" fill="#28698f" font-weight="800"',
    ) +
    '<path d="M145 111 H160" stroke="#357da7" stroke-width="3"/>' +
    '<rect x="17" y="180" width="132" height="44" rx="6" fill="#bedcea" stroke="#438bb5" stroke-width="2"/>';
  for (let x = 25; x < 143; x += 10)
    out +=
      '<line x1="' +
      x +
      '" y1="185" x2="' +
      x +
      '" y2="219" stroke="#659dbb" stroke-width="3"/>';
  out +=
    svgText(
      81,
      243,
      "OUT-01 · " + t("exitConveyor"),
      'text-anchor="middle" font-size="11" fill="#346a8e" font-weight="700"',
    ) +
    svgText(
      75,
      211,
      "←",
      'text-anchor="middle" font-size="25" fill="#28698f" font-weight="800"',
    ) +
    '<circle cx="118" cy="154" r="12" fill="#eab34a" stroke="#755b27" stroke-width="2"/><path d="M118 154 L148 144 L168 135" fill="none" stroke="#d6a047" stroke-width="10" stroke-linecap="round"/><circle cx="148" cy="144" r="5" fill="#3b6577"/>' +
    svgText(72, 156, "R1", 'font-size="12" font-weight="700" fill="#366f91"') +
    '<path d="M160 153 Q142 155 130 180" fill="none" stroke="#4684a9" stroke-dasharray="5 3" stroke-width="2"/>';
  for (const a of routeOrder) {
    const [x, y, w, h, axis, dir] = coords[a],
      c = statusAsset(a, r),
      on = activeAsset(a, r);
    let sh =
      '<rect x="' +
      (x + 3) +
      '" y="' +
      (y + 5) +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="8" fill="#385365" opacity=".20"/><rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="8" fill="#284b5b" stroke="' +
      c +
      '" stroke-width="5"/>';
    for (let j = 14; j < (axis === "x" ? w : h) - 10; j += 12) {
      sh +=
        axis === "x"
          ? '<line x1="' +
            (x + j) +
            '" y1="' +
            (y + 7) +
            '" x2="' +
            (x + j) +
            '" y2="' +
            (y + h - 7) +
            '" stroke="#9ab1ba" stroke-width="3"/>'
          : '<line x1="' +
            (x + 7) +
            '" y1="' +
            (y + j) +
            '" x2="' +
            (x + w - 7) +
            '" y2="' +
            (y + j) +
            '" stroke="#9ab1ba" stroke-width="3"/>';
    }
    let cx = x + w / 2,
      cy = y + h / 2;
    let arrow = axis === "x" ? (dir > 0 ? "→" : "←") : dir > 0 ? "↓" : "↑";
    sh +=
      '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="22" fill="#203f4e" opacity=".84"/>' +
      svgText(
        cx,
        cy + 9,
        arrow,
        'text-anchor="middle" font-size="25" font-weight="900" fill="' +
          (on ? "#4df5c4" : "#fff") +
          '"',
      );
    if (bit(r, "LS" + a[1]))
      sh +=
        '<rect x="' +
        (axis === "x" ? x + w - 47 : x + 28) +
        '" y="' +
        (axis === "x" ? y + 28 : y + h - 47) +
        '" width="33" height="33" rx="6" fill="#e8d08e" stroke="#fff" stroke-width="2"/>';
    let lx = axis === "x" ? x + 6 : a === "C2" ? 5 : 850,
      ly = axis === "x" ? (y === 90 ? y - 33 : y + h + 9) : y + 94;
    const lw = axis === "x" ? 160 : 145;
    sh +=
      '<rect x="' +
      lx +
      '" y="' +
      ly +
      '" width="' +
      lw +
      '" height="27" rx="6" fill="white" stroke="' +
      c +
      '"/>' +
      svgText(
        lx + 8,
        ly + 17,
        a +
          " · " +
          (a === assets[currentTop(r)]
            ? t("assetScore")
            : on
              ? t("motorOn")
              : t("motorOff")),
        'font-size="12" font-weight="700" fill="#234956"',
      );
    out += wrap(a, sh);
  }
  for (const [a, x, y] of [
    ["J1", 349, 254],
    ["J2", 536, 254],
  ]) {
    const c = statusAsset(a, r),
      id = a[1],
      active = activeAsset(a, r),
      extension = bit(r, "ES" + id) || bit(r, "EA" + id);
    let sh =
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="133" height="94" rx="10" fill="#c2d1d4" stroke="' +
      c +
      '" stroke-width="3"/><rect x="' +
      (x + 12) +
      '" y="' +
      (y + 9) +
      '" width="35" height="36" rx="5" fill="#ddb152"/><rect x="' +
      (x + 26) +
      '" y="' +
      (y + 20) +
      '" width="' +
      (extension ? 80 : 51) +
      '" height="17" rx="4" fill="#eac16b"/><circle cx="' +
      (x + (extension ? 106 : 77)) +
      '" cy="' +
      (y + 29) +
      '" r="10" fill="' +
      (bit(r, "VA" + id) ? "#25dba9" : "#627f8c") +
      '"/>' +
      svgText(
        x + 66,
        y + 64,
        a + " · " + t("jack"),
        'text-anchor="middle" font-size="12" font-weight="700" fill="#234956"',
      ) +
      svgText(
        x + 66,
        y + 79,
        a === assets[currentTop(r)]
          ? t("assetScore")
          : active
            ? t("active")
            : t("inactive"),
        'text-anchor="middle" font-size="11" fill="#486d79"',
      );
    out += wrap(a, sh);
  }
  $("objects").innerHTML = out;
}
