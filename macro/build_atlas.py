#!/usr/bin/env python3
"""Build the browser-ready copy of the macro atlas and validate its structure."""

from __future__ import annotations

import json
import math
from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "data" / "atlas.json"
TARGET = ROOT / "data" / "atlas.js"
OBSERVATIONS = ROOT / "data" / "observations.json"
LIQUIDITY = ROOT / "data" / "liquidity.json"


def fail(message: str) -> None:
    print(f"atlas validation failed: {message}", file=sys.stderr)
    raise SystemExit(1)


def require(condition: bool, message: str) -> None:
    if not condition:
        fail(message)


def unique_ids(items: list[dict], label: str) -> set[str]:
    ids = [item.get("id") for item in items]
    require(all(isinstance(item_id, str) and item_id for item_id in ids), f"{label} has an empty id")
    require(len(ids) == len(set(ids)), f"{label} has duplicate ids")
    return set(ids)


def finite_number(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def main() -> None:
    data = json.loads(SOURCE.read_text(encoding="utf-8"))

    for key in ("meta", "horizons", "cycleLayers", "quickSignals", "regions", "assets", "chains", "indicatorGroups", "details"):
        require(key in data, f"missing top-level key: {key}")

    horizon_ids = unique_ids(data["horizons"], "horizons")
    region_ids = unique_ids(data["regions"], "regions")
    asset_ids = unique_ids(data["assets"], "assets")
    chain_ids = unique_ids(data["chains"], "chains")
    indicator_group_ids = unique_ids(data["indicatorGroups"], "indicatorGroups")

    require(len(horizon_ids) == 3, "expected short/mid/long horizons")
    require(len(region_ids) == 3, "expected china/us/world regions")
    require(len(asset_ids) >= 8, "expected at least 8 assets")
    require(len(chain_ids) >= 3, "expected at least 3 chains")
    require(len(indicator_group_ids) >= 3, "expected at least 3 indicator groups")

    node_ids = set(data["details"].keys())
    require(node_ids, "details is empty")

    known = {
        "asset": asset_ids,
        "node": node_ids,
    }

    def check_links(links: list[dict], where: str) -> None:
        for link in links:
            kind = link.get("kind")
            target = link.get("id")
            require(kind in known, f"{where} has unknown link kind: {kind}")
            require(target in known[kind], f"{where} links to unknown {kind}: {target}")

    for asset in data["assets"]:
        require("horizons" in asset, f"asset {asset.get('id')} missing horizons")
        for horizon in ("short", "mid", "long"):
            item = asset["horizons"].get(horizon)
            require(isinstance(item, dict), f"asset {asset['id']} missing {horizon}")
            require(item.get("stance") in {"up", "down", "neutral", "volatile"}, f"asset {asset['id']} {horizon} has unknown stance")
        check_links(asset.get("links", []), f"asset {asset['id']}")

    for chain in data["chains"]:
        require(len(chain.get("steps", [])) >= 2, f"chain {chain['id']} needs steps")
        for step in chain["steps"]:
            require(step.get("kind") in known, f"chain {chain['id']} has unknown step kind")
            require(step.get("id") in known[step["kind"]], f"chain {chain['id']} links to unknown {step['kind']}: {step.get('id')}")

    for group in data["indicatorGroups"]:
        require(group.get("items"), f"indicator group {group['id']} is empty")
        for item in group["items"]:
            detail_id = item.get("detailId")
            if detail_id:
                require(
                    detail_id in node_ids or detail_id in asset_ids,
                    f"indicator {item.get('name')} links to unknown detail: {detail_id}",
                )

    for key, detail in data["details"].items():
        require(detail.get("title"), f"detail {key} missing title")
        require(detail.get("summary"), f"detail {key} missing summary")
        check_links(detail.get("links", []), f"detail {key}")

    observations: list[dict] = []
    if OBSERVATIONS.exists():
        obs_payload = json.loads(OBSERVATIONS.read_text(encoding="utf-8"))
        observations = obs_payload.get("items", [])
        require(isinstance(observations, list), "observations.items must be a list")
        obs_ids = unique_ids(observations, "observations")
        for item in observations:
            link = item.get("link")
            if link:
                require(link in node_ids or link in asset_ids, f"observation {item['id']} links to unknown detail: {link}")
        data["observations"] = {
            "updatedAt": obs_payload.get("updatedAt"),
            "items": observations,
        }

    liquidity_points = 0
    if LIQUIDITY.exists():
        liquidity = json.loads(LIQUIDITY.read_text(encoding="utf-8"))
        points = liquidity.get("points", [])
        components = liquidity.get("components", [])
        require(isinstance(points, list) and len(points) >= 12, "liquidity points must be a list with history")
        require(isinstance(components, list) and len(components) >= 6, "liquidity components must be a list")
        require(isinstance(liquidity.get("summary"), dict), "liquidity summary is missing")
        dates = [point.get("date") for point in points]
        require(all(isinstance(date, str) and date for date in dates), "liquidity point has an empty date")
        require(len(dates) == len(set(dates)), "liquidity points have duplicate dates")
        require(dates == sorted(dates), "liquidity points must be sorted by date")
        for point in points:
            require(finite_number(point.get("liquidity")), f"liquidity point {point.get('date')} has no value")
        data["liquidity"] = liquidity
        liquidity_points = len(points)

    payload = json.dumps(data, ensure_ascii=False, indent=2)
    TARGET.write_text("window.MACRO_ATLAS = " + payload + ";\n", encoding="utf-8")

    print(
        "atlas built: "
        f"{len(data['assets'])} assets, "
        f"{len(data['chains'])} chains, "
        f"{len(data['regions'])} regions, "
        f"{len(data['details'])} detail nodes, "
        f"{sum(len(g['items']) for g in data['indicatorGroups'])} indicators, "
        f"{len(observations)} observations, "
        f"{liquidity_points} liquidity months"
    )
    print(f"updated: {data['meta'].get('updated', 'unknown')}")
    print(f"wrote: {TARGET}")


if __name__ == "__main__":
    main()
