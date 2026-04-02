from fastapi import APIRouter, Query

from ..core import Dependencies
from ..models import (
    PlanningSummaryOut,
    PriorityDistribution,
    ProgramListOut,
    ProgramOut,
    ProgramTypeSummary,
    StatusDistribution,
)

planning_router = APIRouter(tags=["planning"])

ALLOWED_PROGRAM_TYPES = {"Capital", "Maintenance", "Safety", "Modernization"}
ALLOWED_PRIORITIES = {"High", "Medium", "Low"}
ALLOWED_STATUSES = {"Draft", "Under Review", "Approved", "In Progress", "Complete"}


def _run_query(ws, config, sql: str):
    resp = ws.statement_execution.execute_statement(
        statement=sql,
        warehouse_id=config.warehouse_id,
    )
    return resp.result.data_array if resp.result and resp.result.data_array else []


@planning_router.get(
    "/planning/summary",
    response_model=PlanningSummaryOut,
    operation_id="getPlanningSummary",
)
def planning_summary(ws: Dependencies.Client, config: Dependencies.Config):
    table = config.planning_table

    # Totals
    totals = _run_query(
        ws,
        config,
        f"SELECT COUNT(*), SUM(estimated_cost), SUM(funded_amount) FROM {table}",
    )
    row = totals[0] if totals else ["0", "0", "0"]
    total_programs = int(row[0] or 0)
    total_estimated_cost = float(row[1] or 0)
    total_funded = float(row[2] or 0)

    # By program type
    type_rows = _run_query(
        ws,
        config,
        f"SELECT program_type, COUNT(*), SUM(estimated_cost), SUM(funded_amount) "
        f"FROM {table} GROUP BY program_type ORDER BY program_type",
    )
    by_program_type = [
        ProgramTypeSummary(
            program_type=r[0] or "",
            program_count=int(r[1] or 0),
            total_estimated_cost=float(r[2] or 0),
            total_funded=float(r[3] or 0),
        )
        for r in type_rows
    ]

    # Priority distribution
    priority_rows = _run_query(
        ws,
        config,
        f"SELECT priority, COUNT(*) FROM {table} GROUP BY priority ORDER BY priority",
    )
    priority_distribution = [
        PriorityDistribution(priority=r[0] or "", count=int(r[1] or 0))
        for r in priority_rows
    ]

    # Status distribution
    status_rows = _run_query(
        ws,
        config,
        f"SELECT status, COUNT(*) FROM {table} GROUP BY status ORDER BY status",
    )
    status_distribution = [
        StatusDistribution(status=r[0] or "", count=int(r[1] or 0))
        for r in status_rows
    ]

    return PlanningSummaryOut(
        total_programs=total_programs,
        total_estimated_cost=total_estimated_cost,
        total_funded=total_funded,
        by_program_type=by_program_type,
        priority_distribution=priority_distribution,
        status_distribution=status_distribution,
    )


@planning_router.get(
    "/planning/programs",
    response_model=ProgramListOut,
    operation_id="listPrograms",
)
def list_programs(
    ws: Dependencies.Client,
    config: Dependencies.Config,
    program_type: str | None = Query(None),
    priority: str | None = Query(None),
    status: str | None = Query(None),
):
    table = config.planning_table
    conditions = []
    if program_type and program_type in ALLOWED_PROGRAM_TYPES:
        conditions.append(f"program_type = '{program_type}'")
    if priority and priority in ALLOWED_PRIORITIES:
        conditions.append(f"priority = '{priority}'")
    if status and status in ALLOWED_STATUSES:
        conditions.append(f"status = '{status}'")

    where = f" WHERE {' AND '.join(conditions)}" if conditions else ""
    sql = (
        f"SELECT program_id, program_name, program_type, priority, status, "
        f"region, estimated_cost, funded_amount, start_year, end_year, project_count "
        f"FROM {table}{where} ORDER BY start_year, program_name"
    )
    rows = _run_query(ws, config, sql)
    programs = [
        ProgramOut(
            program_id=r[0] or "",
            program_name=r[1] or "",
            program_type=r[2] or "",
            priority=r[3] or "",
            status=r[4] or "",
            region=r[5] or "",
            estimated_cost=float(r[6] or 0),
            funded_amount=float(r[7] or 0),
            start_year=int(r[8] or 0),
            end_year=int(r[9] or 0),
            project_count=int(r[10] or 0),
        )
        for r in rows
    ]
    return ProgramListOut(programs=programs, total=len(programs))
