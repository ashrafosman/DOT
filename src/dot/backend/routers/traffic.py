import ssl
import time
from urllib.request import urlopen

from fastapi import APIRouter, Query

from ..core import Dependencies
from ..models import (
    CameraListOut,
    CameraOut,
    CongestionDistribution,
    CorridorListOut,
    CorridorOut,
    RoadTypeSummary,
    TrafficSummaryOut,
)

ALLOWED_ROAD_TYPES = {"Highway", "Arterial", "Freeway", "Local"}
ALLOWED_REGIONS = {"North", "South", "East", "West", "Central"}

traffic_router = APIRouter(tags=["traffic"])


def _run_query(ws, config, sql: str):
    resp = ws.statement_execution.execute_statement(
        statement=sql,
        warehouse_id=config.warehouse_id,
    )
    return resp.result.data_array if resp.result and resp.result.data_array else []


@traffic_router.get(
    "/traffic/summary",
    response_model=TrafficSummaryOut,
    operation_id="getTrafficSummary",
)
def traffic_summary(ws: Dependencies.Client, config: Dependencies.Config):
    table = config.traffic_table

    # Totals
    totals = _run_query(
        ws,
        config,
        f"SELECT COUNT(*), AVG(congestion_index), SUM(incident_count) FROM {table}",
    )
    row = totals[0] if totals else ["0", "0", "0"]
    total_corridors = int(row[0] or 0)
    avg_congestion = round(float(row[1] or 0), 1)
    total_incidents = int(row[2] or 0)

    # By road type
    type_rows = _run_query(
        ws,
        config,
        f"SELECT road_type, COUNT(*), AVG(congestion_index), SUM(aadt) "
        f"FROM {table} GROUP BY road_type ORDER BY road_type",
    )
    by_road_type = [
        RoadTypeSummary(
            road_type=r[0] or "",
            corridor_count=int(r[1] or 0),
            avg_congestion=round(float(r[2] or 0), 1),
            total_aadt=int(float(r[3] or 0)),
        )
        for r in type_rows
    ]

    # Congestion distribution (bin into Low/Moderate/High/Severe)
    cong_rows = _run_query(
        ws,
        config,
        f"SELECT "
        f"  CASE "
        f"    WHEN congestion_index < 30 THEN 'Low' "
        f"    WHEN congestion_index < 55 THEN 'Moderate' "
        f"    WHEN congestion_index < 75 THEN 'High' "
        f"    ELSE 'Severe' "
        f"  END AS level, "
        f"  COUNT(*) "
        f"FROM {table} GROUP BY level ORDER BY level",
    )
    congestion_distribution = [
        CongestionDistribution(level=r[0] or "", count=int(r[1] or 0))
        for r in cong_rows
    ]

    return TrafficSummaryOut(
        total_corridors=total_corridors,
        avg_congestion_index=avg_congestion,
        total_incidents=total_incidents,
        by_road_type=by_road_type,
        congestion_distribution=congestion_distribution,
    )


@traffic_router.get(
    "/traffic/corridors",
    response_model=CorridorListOut,
    operation_id="listTrafficCorridors",
)
def list_corridors(
    ws: Dependencies.Client,
    config: Dependencies.Config,
    road_type: str | None = Query(None),
    region: str | None = Query(None),
):
    table = config.traffic_table
    conditions = []
    if road_type and road_type in ALLOWED_ROAD_TYPES:
        conditions.append(f"road_type = '{road_type}'")
    if region and region in ALLOWED_REGIONS:
        conditions.append(f"region = '{region}'")

    where = f" WHERE {' AND '.join(conditions)}" if conditions else ""
    sql = (
        f"SELECT corridor_id, corridor_name, road_type, region, "
        f"congestion_index, incident_count, aadt, avg_speed_mph, "
        f"latitude, longitude "
        f"FROM {table}{where} ORDER BY corridor_name"
    )
    rows = _run_query(ws, config, sql)
    corridors = [
        CorridorOut(
            corridor_id=r[0] or "",
            corridor_name=r[1] or "",
            road_type=r[2] or "",
            region=r[3] or "",
            congestion_index=float(r[4] or 0),
            incident_count=int(r[5] or 0),
            aadt=int(float(r[6] or 0)),
            avg_speed_mph=float(r[7] or 0),
            latitude=float(r[8] or 0),
            longitude=float(r[9] or 0),
        )
        for r in rows
    ]
    return CorridorListOut(corridors=corridors, total=len(corridors))


# --- Traffic Cameras (proxied from TripCheck) ---

_TRIPCHECK_URL = "https://tripcheck.com/Scripts/map/data/cctvinventory.js"
_cached_cameras: list[CameraOut] = []
_cache_ts: float = 0.0
_CACHE_TTL = 3600  # 1 hour


def _fetch_cameras() -> list[CameraOut]:
    import json

    global _cached_cameras, _cache_ts

    now = time.time()
    if _cached_cameras and (now - _cache_ts) < _CACHE_TTL:
        return _cached_cameras

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    with urlopen(_TRIPCHECK_URL, timeout=10, context=ctx) as resp:
        raw = json.loads(resp.read())

    cameras = [
        CameraOut(
            camera_id=f["attributes"]["cameraId"],
            title=f["attributes"]["title"].strip(),
            route=f["attributes"]["route"].strip(),
            latitude=f["attributes"]["latitude"],
            longitude=f["attributes"]["longitude"],
            filename=f["attributes"]["filename"],
            has_video=f["attributes"].get("videoId", 0) > 0,
        )
        for f in raw.get("features", [])
        if f["attributes"].get("latitude") and f["attributes"].get("longitude")
    ]
    _cached_cameras = cameras
    _cache_ts = now
    return cameras


@traffic_router.get(
    "/traffic/cameras",
    response_model=CameraListOut,
    operation_id="listTrafficCameras",
)
def list_cameras():
    try:
        cameras = _fetch_cameras()
    except Exception:
        cameras = []
    return CameraListOut(cameras=cameras, total=len(cameras))
