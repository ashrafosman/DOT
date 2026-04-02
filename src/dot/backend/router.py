from databricks.sdk.service.iam import User as UserOut

from .core import Dependencies, create_router
from .models import (
    DashboardSummaryOut,
    PhaseCount,
    ScheduleCount,
    VersionOut,
)

router = create_router()


@router.get("/version", response_model=VersionOut, operation_id="version")
async def version():
    return VersionOut.from_metadata()


@router.get("/current-user", response_model=UserOut, operation_id="currentUser")
def me(user_ws: Dependencies.UserClient):
    return user_ws.current_user.me()


@router.get(
    "/dashboard/summary",
    response_model=DashboardSummaryOut,
    operation_id="getDashboardSummary",
)
def dashboard_summary(ws: Dependencies.Client, config: Dependencies.Config):
    def run_query(sql: str):
        resp = ws.statement_execution.execute_statement(
            statement=sql,
            warehouse_id=config.warehouse_id,
        )
        return resp.result.data_array if resp.result and resp.result.data_array else []

    table = config.gold_table

    # Totals query
    totals_rows = run_query(
        f"SELECT SUM(budget), SUM(contract_value), SUM(spent), COUNT(*) FROM {table}"
    )
    row = totals_rows[0] if totals_rows else ["0", "0", "0", "0"]
    total_budget = float(row[0] or 0)
    total_contract_value = float(row[1] or 0)
    total_spent = float(row[2] or 0)
    project_count = int(row[3] or 0)

    # Phase counts
    phase_rows = run_query(
        f"SELECT phase, COUNT(*) as cnt FROM {table} GROUP BY phase ORDER BY phase"
    )
    phase_counts = [PhaseCount(phase=r[0], count=int(r[1])) for r in phase_rows]

    # Schedule distribution
    schedule_rows = run_query(
        f"SELECT schedule_status, COUNT(*) as cnt FROM {table} GROUP BY schedule_status ORDER BY schedule_status"
    )
    schedule_dist = [ScheduleCount(status=r[0], count=int(r[1])) for r in schedule_rows]

    return DashboardSummaryOut(
        total_budget=total_budget,
        total_contract_value=total_contract_value,
        total_spent=total_spent,
        project_count=project_count,
        project_counts_by_phase=phase_counts,
        schedule_distribution=schedule_dist,
    )


# --- Domain sub-routers ---
from .routers.projects import projects_router
from .routers.financials import financials_router
from .routers.assets import assets_router
from .routers.traffic import traffic_router
from .routers.planning import planning_router

router.include_router(projects_router)
router.include_router(financials_router)
router.include_router(assets_router)
router.include_router(traffic_router)
router.include_router(planning_router)
