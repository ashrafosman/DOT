from fastapi import APIRouter

from ..core import Dependencies
from ..models import (
    BudgetHeatmapOut,
    CategorySummary,
    FinancialSummaryOut,
    FundSummary,
    HeatmapCell,
)

financials_router = APIRouter(tags=["financials"])


def _run_query(ws, config, sql: str):
    resp = ws.statement_execution.execute_statement(
        statement=sql,
        warehouse_id=config.warehouse_id,
    )
    return resp.result.data_array if resp.result and resp.result.data_array else []


@financials_router.get(
    "/financials/summary",
    response_model=FinancialSummaryOut,
    operation_id="getFinancialSummary",
)
def financial_summary(ws: Dependencies.Client, config: Dependencies.Config):
    table = config.financial_table

    # Totals
    totals = _run_query(
        ws, config,
        f"SELECT SUM(allocated), SUM(spent), SUM(remaining) FROM {table}",
    )
    row = totals[0] if totals else ["0", "0", "0"]
    total_allocated = float(row[0] or 0)
    total_spent = float(row[1] or 0)
    total_remaining = float(row[2] or 0)

    # By fund source
    fund_rows = _run_query(
        ws, config,
        f"SELECT fund_source, SUM(allocated), SUM(spent), SUM(remaining) "
        f"FROM {table} GROUP BY fund_source ORDER BY fund_source",
    )
    by_fund = [
        FundSummary(
            fund_source=r[0],
            allocated=float(r[1] or 0),
            spent=float(r[2] or 0),
            remaining=float(r[3] or 0),
        )
        for r in fund_rows
    ]

    # By category
    cat_rows = _run_query(
        ws, config,
        f"SELECT category, SUM(allocated), SUM(spent) "
        f"FROM {table} GROUP BY category ORDER BY category",
    )
    by_category = [
        CategorySummary(
            category=r[0],
            allocated=float(r[1] or 0),
            spent=float(r[2] or 0),
        )
        for r in cat_rows
    ]

    return FinancialSummaryOut(
        total_allocated=total_allocated,
        total_spent=total_spent,
        total_remaining=total_remaining,
        by_fund_source=by_fund,
        by_category=by_category,
    )


@financials_router.get(
    "/financials/heatmap",
    response_model=BudgetHeatmapOut,
    operation_id="getFinancialHeatmap",
)
def financial_heatmap(ws: Dependencies.Client, config: Dependencies.Config):
    table = config.financial_table
    rows = _run_query(
        ws,
        config,
        f"SELECT fund_source, category, SUM(allocated), SUM(spent) "
        f"FROM {table} GROUP BY fund_source, category "
        f"ORDER BY fund_source, category",
    )

    fund_sources: list[str] = []
    categories: list[str] = []
    cells: list[HeatmapCell] = []

    for r in rows:
        fs = r[0] or ""
        cat = r[1] or ""
        allocated = float(r[2] or 0)
        spent = float(r[3] or 0)
        utilization = round((spent / allocated) * 100, 1) if allocated > 0 else 0

        if fs not in fund_sources:
            fund_sources.append(fs)
        if cat not in categories:
            categories.append(cat)

        cells.append(
            HeatmapCell(
                fund_source=fs,
                category=cat,
                allocated=allocated,
                spent=spent,
                utilization=utilization,
            )
        )

    return BudgetHeatmapOut(
        cells=cells,
        fund_sources=fund_sources,
        categories=categories,
    )
