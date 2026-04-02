from fastapi import APIRouter, HTTPException, Query

from ..core import Dependencies
from ..models import ProjectListOut, ProjectOut

projects_router = APIRouter(tags=["projects"])

ALLOWED_PHASES = {"Phase 1", "Phase 2", "Phase 3", "Construction"}
ALLOWED_STATUSES = {"Ahead", "On Track", "Behind"}
ALLOWED_REGIONS = {"North", "South", "East", "West", "Central"}


def _run_query(ws, config, sql: str):
    resp = ws.statement_execution.execute_statement(
        statement=sql,
        warehouse_id=config.warehouse_id,
    )
    return resp.result.data_array if resp.result and resp.result.data_array else []


_SELECT_COLS = (
    "project_id, project_name, phase, schedule_status, budget, "
    "contract_value, spent, percent_complete, start_date, target_end_date, "
    "project_manager, region, latitude, longitude, "
    "description, environmental_approval, design_approval, "
    "permit_approval, funding_approval, risk_level"
)


def _build_project(row: list) -> ProjectOut:
    return ProjectOut(
        project_id=row[0] or "",
        project_name=row[1] or "",
        phase=row[2] or "",
        schedule_status=row[3] or "",
        budget=float(row[4] or 0),
        contract_value=float(row[5] or 0),
        spent=float(row[6] or 0),
        percent_complete=float(row[7] or 0),
        start_date=row[8] or "",
        target_end_date=row[9] or "",
        project_manager=row[10] or "",
        region=row[11] or "",
        latitude=float(row[12] or 0),
        longitude=float(row[13] or 0),
        description=row[14] or "",
        environmental_approval=row[15] or "",
        design_approval=row[16] or "",
        permit_approval=row[17] or "",
        funding_approval=row[18] or "",
        risk_level=row[19] or "",
    )


@projects_router.get(
    "/projects",
    response_model=ProjectListOut,
    operation_id="listProjects",
)
def list_projects(
    ws: Dependencies.Client,
    config: Dependencies.Config,
    phase: str | None = Query(None),
    schedule_status: str | None = Query(None),
    region: str | None = Query(None),
):
    table = config.gold_table
    conditions = []
    if phase and phase in ALLOWED_PHASES:
        conditions.append(f"phase = '{phase}'")
    if schedule_status and schedule_status in ALLOWED_STATUSES:
        conditions.append(f"schedule_status = '{schedule_status}'")
    if region and region in ALLOWED_REGIONS:
        conditions.append(f"region = '{region}'")

    where = f" WHERE {' AND '.join(conditions)}" if conditions else ""
    sql = f"SELECT {_SELECT_COLS} FROM {table}{where} ORDER BY project_name"
    rows = _run_query(ws, config, sql)
    projects = [_build_project(r) for r in rows]
    return ProjectListOut(projects=projects, total=len(projects))


@projects_router.get(
    "/projects/{project_id}",
    response_model=ProjectOut,
    operation_id="getProject",
)
def get_project(
    project_id: str,
    ws: Dependencies.Client,
    config: Dependencies.Config,
):
    table = config.gold_table
    # Validate project_id format (alphanumeric + hyphens)
    clean_id = "".join(c for c in project_id if c.isalnum() or c == "-")
    sql = f"SELECT {_SELECT_COLS} FROM {table} WHERE project_id = '{clean_id}'"
    rows = _run_query(ws, config, sql)
    if not rows:
        raise HTTPException(status_code=404, detail="Project not found")
    return _build_project(rows[0])
