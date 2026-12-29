"""Deterministic downstream operations and simulated measurement generation.

All part IDs, work orders, machine telemetry, quality limits and downtime
outside the observed EnAS sensor circuit are an explicitly synthetic scenario.
"""

from __future__ import annotations
import numpy as np

FEATURES = (
    "robotTime",
    "transferTime",
    "packTime",
    "sealTemperature",
    "packWait",
    "robotCurrent",
    "vacuumMin",
    "sealPressure",
    "weightDeviation",
    "labelRead",
)
FEATURE_ASSETS = (
    "R1",
    "OUT-01",
    "PKG-01",
    "PKG-01",
    "PKG-01",
    "R1",
    "R1",
    "PKG-01",
    "PKG-01",
    "PKG-01",
)
LIMITS = {"temperature": [165, 175], "seal_pressure": [4.2, 5.4], "weight_tolerance_g": 7}
TARGET_RATE = 105  # synthetic hourly output plan, never represented as the real EnAS plan


def shift_at(ms: int) -> str:
    hour = (ms // 3_600_000) % 24
    return "A" if 6 <= hour < 14 else "B" if 14 <= hour < 22 else "C"


def simulation(cycles, day, rng, variants):
    robot_free = pack_free = 0
    out = []
    telemetry = []
    work_index = 0
    in_order = 0
    previous_group = None
    for n, route in enumerate(cycles, 1):
        start, returned = route[0], route[-1]
        variant = int(variants[n - 1])
        shift = shift_at(start)
        group = (shift, variant)
        if group != previous_group or in_order >= 50:
            work_index += 1
            in_order = 0
            previous_group = group
        in_order += 1
        barcode = f"FT{day.replace('-', '')}{n:04d}"
        work_order = f"WO-{day.replace('-', '')}-{shift}-{work_index:03d}"
        robot_start = max(returned, robot_free)
        draw = float(rng.random())
        fault = next(
            (
                name
                for limit, name in [
                    (0.022, "robot_delay"),
                    (0.037, "vacuum_loss"),
                    (0.062, "pack_jam"),
                    (0.077, "seal_temp"),
                    (0.092, "weight_error"),
                    (0.102, "label_error"),
                ]
                if draw < limit
            ),
            "normal",
        )
        approach = int(rng.uniform(1100, 1800))
        lift = int(rng.uniform(1300, 2100))
        carry = int(rng.uniform(3100, 4600))
        place = int(rng.uniform(1100, 1900))
        grip = robot_start + approach
        lifted = grip + lift
        stops = []
        robot_delay = (
            int(rng.uniform(7000, 14000))
            if fault == "robot_delay"
            else int(rng.uniform(3500, 6500))
            if fault == "vacuum_loss"
            else 0
        )
        if robot_delay:
            stopped = lifted + carry // 3
            stops.append(
                {
                    "asset": "R1",
                    "start": stopped,
                    "end": stopped + robot_delay,
                    "reason": fault,
                    "barcode": barcode,
                }
            )
        across = lifted + carry + robot_delay
        released = across + place
        robot_free = released + 1000
        arrived = released + int(rng.uniform(2600, 4100))
        pack_start = max(arrived, pack_free)
        insert = pack_start + int(rng.uniform(1800, 3100))
        normal_seal = int(rng.uniform(2000, 3300))
        pack_delay = int(rng.uniform(9000, 17000)) if fault == "pack_jam" else 0
        if pack_delay:
            stop = insert + normal_seal // 3
            stops.append(
                {
                    "asset": "PKG-01",
                    "start": stop,
                    "end": stop + pack_delay,
                    "reason": "pack_jam",
                    "barcode": barcode,
                }
            )
        sealed = insert + normal_seal + pack_delay
        pack_free = sealed + 1300
        done = sealed + int(rng.uniform(3000, 4900))
        # Nominal setpoints are invented engineering assumptions, not EnAS specifications.
        target_weight = 320 if variant == 1 else 385
        temp_center = 170 + 1.15 * np.sin(n / 36)
        if fault == "seal_temp":
            temp_center = float(rng.choice([153, 187]))
        pressure_center = 4.85 + 0.07 * np.sin(n / 29)
        weight = float(rng.normal(target_weight, 1.8))
        if fault == "weight_error":
            weight += float(rng.choice([-20, 18]))
        label_ok = fault != "label_error"
        samples_r = []
        samples_p = []
        for timestamp in sorted(
            set(range(robot_start, released, 1000))
            | {grip, lifted, across, released - 1}
            | {s["start"] for s in stops if s["asset"] == "R1"}
            | {s["end"] - 1 for s in stops if s["asset"] == "R1"}
        ):
            stopped = any(s["asset"] == "R1" and s["start"] <= timestamp < s["end"] for s in stops)
            current = max(0.05, float(rng.normal(0.55 if stopped else 1.9, 0.12)))
            if fault == "robot_delay" and stopped:
                current = float(rng.normal(3.6, 0.2))
            vacuum = float(rng.normal(61, 2)) if timestamp >= grip else 0.0
            if fault == "vacuum_loss" and stopped:
                vacuum = float(rng.normal(33, 2))
            samples_r.append(
                (
                    timestamp,
                    round(current, 3),
                    round(vacuum, 2),
                    "stopped" if stopped else "running",
                )
            )
        for timestamp in sorted(
            set(range(pack_start, sealed, 1000))
            | {insert, sealed - 1}
            | {s["start"] for s in stops if s["asset"] == "PKG-01"}
            | {s["end"] - 1 for s in stops if s["asset"] == "PKG-01"}
        ):
            stopped = any(
                s["asset"] == "PKG-01" and s["start"] <= timestamp < s["end"] for s in stops
            )
            temp = float(rng.normal(temp_center, 0.65))
            pressure = float(rng.normal(0.6 if stopped else pressure_center, 0.11))
            samples_p.append(
                (timestamp, round(temp, 2), round(pressure, 3), "stopped" if stopped else "running")
            )
        current = round(float(np.max([r[1] for r in samples_r])), 3)
        vacuum = round(float(np.min([r[2] for r in samples_r if r[0] >= grip])), 2)
        temp = round(float(samples_p[-1][1]), 2)
        pressure = round(float(samples_p[-1][2]), 3)
        weight = round(weight, 2)
        reasons = []
        if not LIMITS["temperature"][0] <= temp <= LIMITS["temperature"][1]:
            reasons.append("seal_temp")
        if not LIMITS["seal_pressure"][0] <= pressure <= LIMITS["seal_pressure"][1]:
            reasons.append("seal_pressure")
        if abs(weight - target_weight) > LIMITS["weight_tolerance_g"]:
            reasons.append("weight_error")
        if not label_ok:
            reasons.append("label_error")
        row = {
            "id": f"SIM-{day.replace('-', '')}-{n:04d}",
            "barcode": barcode,
            "variant": variant,
            "shift": shift,
            "work_order": work_order,
            "order_target": 50,
            "route": route,
            "feed": max(0, start - 3000),
            "robot": robot_start,
            "grip": grip,
            "lift": lifted,
            "across": across,
            "release": released,
            "arrive": arrived,
            "pack": pack_start,
            "insert": insert,
            "seal": sealed,
            "done": done,
            "temperature": temp,
            "fault": fault,
            "hold": bool(reasons),
            "quality_reasons": reasons,
            "weight": weight,
            "weight_target": target_weight,
            "label_ok": label_ok,
            "seal_pressure": pressure,
            "robot_current": current,
            "vacuum_min": vacuum,
            "stops": stops,
            "features": [
                round((released - robot_start) / 1000, 3),
                round((arrived - released) / 1000, 3),
                round((sealed - pack_start) / 1000, 3),
                temp,
                round((pack_start - arrived) / 1000, 3),
                current,
                vacuum,
                pressure,
                round(weight - target_weight, 2),
                int(label_ok),
            ],
        }
        out.append(row)
        for t, i, v, state in samples_r:
            telemetry.append([day, t, barcode, "R1", state, i, v, "", "", "", "", "SYNTHETIC"])
        for t, temp_s, p, state in samples_p:
            telemetry.append(
                [
                    day,
                    t,
                    barcode,
                    "PKG-01",
                    state,
                    "",
                    "",
                    temp_s,
                    p,
                    weight if t == sealed - 1 else "",
                    int(label_ok) if t == sealed - 1 else "",
                    "SYNTHETIC",
                ]
            )
    return out, sorted(telemetry, key=lambda r: (r[1], r[2], r[3]))
