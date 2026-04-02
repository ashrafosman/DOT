from pydantic import BaseModel
from .. import __version__


class VersionOut(BaseModel):
    version: str

    @classmethod
    def from_metadata(cls):
        return cls(version=__version__)


# --- Dashboard ---

class PhaseCount(BaseModel):
    phase: str
    count: int


class ScheduleCount(BaseModel):
    status: str
    count: int


class DashboardSummaryOut(BaseModel):
    total_budget: float
    total_contract_value: float
    total_spent: float
    project_count: int
    project_counts_by_phase: list[PhaseCount]
    schedule_distribution: list[ScheduleCount]


# --- Projects ---

class ProjectOut(BaseModel):
    project_id: str
    project_name: str
    phase: str
    schedule_status: str
    budget: float
    contract_value: float
    spent: float
    percent_complete: float
    start_date: str
    target_end_date: str
    project_manager: str
    region: str
    latitude: float
    longitude: float
    description: str
    environmental_approval: str
    design_approval: str
    permit_approval: str
    funding_approval: str
    risk_level: str


class ProjectListOut(BaseModel):
    projects: list[ProjectOut]
    total: int


# --- Financials ---

class FundSummary(BaseModel):
    fund_source: str
    allocated: float
    spent: float
    remaining: float


class CategorySummary(BaseModel):
    category: str
    allocated: float
    spent: float


class HeatmapCell(BaseModel):
    fund_source: str
    category: str
    allocated: float
    spent: float
    utilization: float


class BudgetHeatmapOut(BaseModel):
    cells: list[HeatmapCell]
    fund_sources: list[str]
    categories: list[str]


class FinancialSummaryOut(BaseModel):
    total_allocated: float
    total_spent: float
    total_remaining: float
    by_fund_source: list[FundSummary]
    by_category: list[CategorySummary]


# --- Assets ---

class AssetTypeSummary(BaseModel):
    asset_type: str
    count: int
    avg_condition: float


class ConditionDistribution(BaseModel):
    status: str
    count: int


class AssetOut(BaseModel):
    asset_id: str
    asset_name: str
    asset_type: str
    region: str
    condition_score: float
    last_inspection: str
    next_maintenance: str
    maintenance_status: str
    replacement_cost: float
    annual_maintenance_cost: float


class AssetListOut(BaseModel):
    assets: list[AssetOut]
    total: int


class AssetSummaryOut(BaseModel):
    total_assets: int
    avg_condition_score: float
    by_type: list[AssetTypeSummary]
    condition_distribution: list[ConditionDistribution]
    critical_assets: int


# --- Traffic ---

class RoadTypeSummary(BaseModel):
    road_type: str
    corridor_count: int
    avg_congestion: float
    total_aadt: int


class CongestionDistribution(BaseModel):
    level: str
    count: int


class TrafficSummaryOut(BaseModel):
    total_corridors: int
    avg_congestion_index: float
    total_incidents: int
    by_road_type: list[RoadTypeSummary]
    congestion_distribution: list[CongestionDistribution]


class CorridorOut(BaseModel):
    corridor_id: str
    corridor_name: str
    road_type: str
    region: str
    congestion_index: float
    incident_count: int
    aadt: int
    avg_speed_mph: float
    latitude: float
    longitude: float


class CorridorListOut(BaseModel):
    corridors: list[CorridorOut]
    total: int


class CameraOut(BaseModel):
    camera_id: int
    title: str
    route: str
    latitude: float
    longitude: float
    filename: str
    has_video: bool


class CameraListOut(BaseModel):
    cameras: list[CameraOut]
    total: int


# --- Planning ---

class ProgramTypeSummary(BaseModel):
    program_type: str
    program_count: int
    total_estimated_cost: float
    total_funded: float


class PriorityDistribution(BaseModel):
    priority: str
    count: int


class StatusDistribution(BaseModel):
    status: str
    count: int


class ProgramOut(BaseModel):
    program_id: str
    program_name: str
    program_type: str
    priority: str
    status: str
    region: str
    estimated_cost: float
    funded_amount: float
    start_year: int
    end_year: int
    project_count: int


class ProgramListOut(BaseModel):
    programs: list[ProgramOut]
    total: int


class PlanningSummaryOut(BaseModel):
    total_programs: int
    total_estimated_cost: float
    total_funded: float
    by_program_type: list[ProgramTypeSummary]
    priority_distribution: list[PriorityDistribution]
    status_distribution: list[StatusDistribution]
