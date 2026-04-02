from fastapi import APIRouter, Query

from ..core import Dependencies
from ..models import (
    AssetListOut,
    AssetOut,
    AssetSummaryOut,
    AssetTypeSummary,
    ConditionDistribution,
)

assets_router = APIRouter(tags=["assets"])

ALLOWED_ASSET_TYPES = {"Road", "Bridge", "Signal", "Tunnel"}
ALLOWED_STATUSES = {"Good", "Fair", "Poor", "Critical"}


def _run_query(ws, config, sql: str):
    resp = ws.statement_execution.execute_statement(
        statement=sql,
        warehouse_id=config.warehouse_id,
    )
    return resp.result.data_array if resp.result and resp.result.data_array else []


@assets_router.get(
    "/assets/summary",
    response_model=AssetSummaryOut,
    operation_id="getAssetSummary",
)
def asset_summary(ws: Dependencies.Client, config: Dependencies.Config):
    table = config.asset_table

    # Totals
    totals = _run_query(
        ws, config,
        f"SELECT COUNT(*), AVG(condition_score) FROM {table}",
    )
    row = totals[0] if totals else ["0", "0"]
    total_assets = int(row[0] or 0)
    avg_condition = round(float(row[1] or 0), 1)

    # By asset type
    type_rows = _run_query(
        ws, config,
        f"SELECT asset_type, COUNT(*), ROUND(AVG(condition_score), 1) "
        f"FROM {table} GROUP BY asset_type ORDER BY asset_type",
    )
    by_type = [
        AssetTypeSummary(
            asset_type=r[0],
            count=int(r[1] or 0),
            avg_condition=float(r[2] or 0),
        )
        for r in type_rows
    ]

    # Condition distribution
    cond_rows = _run_query(
        ws, config,
        f"SELECT maintenance_status, COUNT(*) "
        f"FROM {table} GROUP BY maintenance_status ORDER BY maintenance_status",
    )
    condition_dist = [
        ConditionDistribution(status=r[0], count=int(r[1] or 0))
        for r in cond_rows
    ]

    # Critical count
    crit_rows = _run_query(
        ws, config,
        f"SELECT COUNT(*) FROM {table} WHERE maintenance_status = 'Critical'",
    )
    critical = int(crit_rows[0][0] or 0) if crit_rows else 0

    return AssetSummaryOut(
        total_assets=total_assets,
        avg_condition_score=avg_condition,
        by_type=by_type,
        condition_distribution=condition_dist,
        critical_assets=critical,
    )


@assets_router.get(
    "/assets",
    response_model=AssetListOut,
    operation_id="listAssets",
)
def list_assets(
    ws: Dependencies.Client,
    config: Dependencies.Config,
    asset_type: str | None = Query(None),
    maintenance_status: str | None = Query(None),
):
    table = config.asset_table
    conditions = []
    if asset_type and asset_type in ALLOWED_ASSET_TYPES:
        conditions.append(f"asset_type = '{asset_type}'")
    if maintenance_status and maintenance_status in ALLOWED_STATUSES:
        conditions.append(f"maintenance_status = '{maintenance_status}'")

    where = f" WHERE {' AND '.join(conditions)}" if conditions else ""
    sql = (
        f"SELECT asset_id, asset_name, asset_type, region, condition_score, "
        f"last_inspection, next_maintenance, maintenance_status, "
        f"replacement_cost, annual_maintenance_cost "
        f"FROM {table}{where} ORDER BY asset_name"
    )
    rows = _run_query(ws, config, sql)
    assets = [
        AssetOut(
            asset_id=r[0] or "",
            asset_name=r[1] or "",
            asset_type=r[2] or "",
            region=r[3] or "",
            condition_score=float(r[4] or 0),
            last_inspection=r[5] or "",
            next_maintenance=r[6] or "",
            maintenance_status=r[7] or "",
            replacement_cost=float(r[8] or 0),
            annual_maintenance_cost=float(r[9] or 0),
        )
        for r in rows
    ]
    return AssetListOut(assets=assets, total=len(assets))
