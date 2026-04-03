# DOT - Department of Transportation Dashboard

A full-stack Databricks App for infrastructure project delivery analytics, built with React and FastAPI on the Databricks Lakehouse using [`apx`](https://github.com/databricks-solutions/apx).

## Features

### Dashboard Overview
- Portfolio-level KPIs: total budget, contract value, dollars spent, and project count
- Project phase distribution (Phase 1, Phase 2, Phase 3, Construction)
- Schedule health tracking (Ahead / On Track / Behind)

### Project Management
- Searchable project table with filtering by phase, region, and schedule status
- Project detail drill-through with budget, timeline, and approval status
- Geographic project map with location markers

### Financial Analytics
- Budget allocation and spend tracking by fund source
- Category-level breakdown (design, construction, environmental, etc.)
- Budget utilization heatmap across fund sources and categories

### Asset Management
- Infrastructure asset inventory with condition scoring
- Asset type breakdown and condition distribution
- Critical asset identification and maintenance scheduling

### Traffic Monitoring
- Traffic corridor overview with congestion index tracking
- Road type breakdown with AADT (Annual Average Daily Traffic) counts
- Interactive corridor map with toggleable overlay layers:
  - **Weather radar** via RainViewer (precipitation) and OpenWeatherMap (clouds/temperature)
  - **Live traffic cameras** proxied from Oregon DOT TripCheck (1,120+ ODOT cameras)
- Camera markers with live still image popups

### Capital Planning
- Long-range program tracking with estimated cost vs. funded amounts
- Priority and status distribution across programs
- Program type breakdown and timeline visualization

## Tech Stack

- **Backend**: Python + [FastAPI](https://fastapi.tiangolo.com/) + Pydantic
- **Frontend**: React + TypeScript + Vite + [TanStack Router](https://tanstack.com/router)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/) + Radix primitives
- **Data Platform**: Databricks Lakehouse (Delta + Unity Catalog)
- **API Client**: Auto-generated TypeScript client from OpenAPI schema
- **Build Tools**: uv (Python), bun (JavaScript/TypeScript)
- **Deployment**: Databricks Apps via apx toolkit

## Project Structure

```
DOT/
├── pyproject.toml              # Python project config
├── src/dot/
│   ├── backend/
│   │   ├── app.py              # FastAPI entrypoint
│   │   ├── router.py           # Main API router
│   │   ├── models.py           # Pydantic response models
│   │   ├── core/               # Dependencies and config
│   │   └── routers/            # Domain routers (projects, financials, assets, traffic, planning)
│   └── ui/
│       ├── routes/             # Page components (TanStack Router)
│       ├── components/
│       │   ├── dashboard/      # KPI cards, phase distribution, project map, schedule health
│       │   ├── financials/     # Budget heatmap, fund distribution, category breakdown
│       │   ├── assets/         # Asset list, condition overview, type breakdown
│       │   ├── traffic/        # Corridor map, congestion overview, road type breakdown
│       │   ├── planning/       # Program timeline, priority/status distribution
│       │   ├── projects/       # Project table and detail views
│       │   ├── layout/         # App sidebar navigation
│       │   └── ui/             # shadcn/ui primitives
│       ├── lib/                # API client (auto-generated via Orval)
│       └── hooks/              # Custom React hooks
└── databricks.yml              # Deployment config
```

## Data Architecture

Uses the **Medallion Architecture** on Databricks Lakehouse:

- **Bronze**: Raw data ingestion
- **Silver**: Cleaned and conformed data
- **Gold**: Precomputed KPI tables powering all dashboard APIs

All data governed via Unity Catalog with table-level permissions.

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js / bun
- Databricks workspace with SQL warehouse access
- apx CLI toolkit

### Development

```bash
# Install dependencies
uv sync
apx bun install

# Start dev server
apx dev start

# View logs
apx dev logs -f

# Run type checks
apx dev check
```

### Build & Deploy

```bash
# Production build
apx build

# Deploy to Databricks
databricks bundle deploy -p <your-profile>
```

### Environment Variables

| Variable | Description |
|---|---|
| `DATABRICKS_CONFIG_PROFILE` | Databricks workspace profile |
| `VITE_OWM_API_KEY` | OpenWeatherMap API key (optional — enables cloud/temperature map layers) |
