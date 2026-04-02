# Claude Instructions for This Repository

## 1. Project Overview

This project is a full-stack Databricks App built using:
- **Frontend:** React + Vite (apx framework)
- **Backend:** FastAPI
- **Data Platform:** Databricks Lakehouse (Delta + Unity Catalog)

The application powers a **Project Delivery Dashboard** for infrastructure/program analytics, enabling:
- Portfolio-level insights
- Budget vs contract tracking
- Schedule performance (Ahead / On / Behind)
- Drill-through analytics

Key business questions:
- Which Phase 1 & 2 projects have the largest budgets?
- What are total dollars spent and total contract values?
- What % of projects are ahead, on, or behind schedule?
- Which improvement types have the highest value?
- How many projects are in each phase or near completion?

---

## 2. Core Architecture Principles

### Lakehouse Design
- Use Medallion Architecture:
  - Bronze: raw ingestion
  - Silver: cleaned/conformed
  - Gold: KPI-ready tables

### Data Platform Rules
- Use Delta format only
- Govern all data via Unity Catalog
- Never access storage paths directly (no `abfss://` in production logic)

### App Architecture
- Backend serves:
  - `/` → frontend
  - `/api` → FastAPI endpoints
- OpenAPI schema auto-generates frontend client

---

## 3. Databricks & Data Modeling Standards

### Core Entities
- Projects
- Phases (Phase 1, Phase 2, Phase 3, Construction)
- Budgets / Contracts / Spend
- Improvement Types
- Fund Types
- Schedule Status

### Required Metrics
- Total Budget
- Total Contract Value
- Dollars Spent
- % Complete
- Schedule Distribution:
  - Ahead
  - On Track
  - Behind

### Gold Layer Expectations
- All dashboard KPIs must be precomputed
- Metrics must be consistent and reusable
- Avoid recomputing logic in frontend or BI

---

## 4. Backend (FastAPI) Rules

### Dependencies (MANDATORY)
Always use typed dependencies from:
`src/dot/backend/core.py`

Never:
- Instantiate Databricks clients manually
- Access `request.app.state`

Use:
- `Dependencies.Client` (service principal)
- `Dependencies.UserClient` (user context)
- `Dependencies.Session` (DB session)
- `Dependencies.Config`

### API Design
- Follow **3-model pattern**:
  - `Entity` (DB)
  - `EntityIn` (input)
  - `EntityOut` (output)
- Every route must include:
  - `response_model`
  - `operation_id`

### Data Access
- Query Gold tables for dashboard APIs
- Avoid querying raw/silver layers from APIs

---

## 5. Frontend (React + Vite) Rules

### Data Fetching
- Always use `useXSuspense` hooks
- Wrap with `Suspense` + `Skeleton`

### Rendering Pattern
- Render static UI immediately
- Fetch API data via suspense

### Error Handling
- Use error boundaries for all API calls

### Routing
- Use `@tanstack/react-router`
- Routes located in `src/dot/ui/routes/`

### Components
- Use shadcn/ui components
- Prefer registry components via MCP tools
- Organize by feature, not file type

---

## 6. apx Development Rules

### Do's
- Use MCP tools instead of CLI when available
- Run `apx dev check` after changes
- Use `search_registry_components` before building UI
- Use `docs` MCP tool for Databricks SDK references

### Don'ts
- Do not manually regenerate OpenAPI client
- Do not restart dev servers unnecessarily
- Do not guess SDK APIs

---

## 7. Package Management

- **Frontend:** `apx bun install` / `apx bun add`
- **Python:** use `uv` (never `pip`)

---

## 8. Pipeline & Transformation Rules

### Bronze
- Raw ingestion only

### Silver
- Data cleansing and normalization
- Standardize:
  - Phase labels
  - Status values

### Gold
- Precompute:
  - KPI aggregates
  - Phase counts
  - Budget rollups
  - Schedule distributions

---

## 9. Governance & Security

- Enforce Unity Catalog for all data
- No direct file access
- Apply:
  - Table-level permissions
  - Row-level security where needed

- Ensure auditability:
  - Queries
  - Access
  - KPI generation

---

## 10. Dashboard Alignment Rules

All outputs must support:

### Executive Views
- Portfolio summary
- Budget vs contract comparisons
- Schedule health

### Drilldowns
- Project-level details
- Phase filtering
- Improvement type analysis

---

## 11. Anti-Patterns (STRICT)

- Do not compute KPIs in frontend
- Do not mix raw and curated data
- Do not bypass Unity Catalog
- Do not duplicate metric definitions
- Do not manually manage OpenAPI clients

---

## 12. Testing & Validation

- Ensure:
  - Totals reconcile (budget, contract, spend)
  - Percentages sum correctly
- Validate edge cases:
  - Missing phases
  - Partial financial data
  - Late updates

- Always run:
  - `apx dev check`

---

## 13. MCP Tooling (Preferred Interface)

Always prefer MCP tools over CLI:

- `start`, `stop`, `restart`
- `check`, `logs`
- `search_registry_components`, `add_component`
- `docs` (Databricks SDK)
- `routes`, `get_route_info`

---

## 14. When Generating Code or Analysis

Claude must:
- Prioritize clarity and maintainability
- Follow governed lakehouse patterns
- Ensure outputs answer business questions
- Avoid assumptions not grounded in data

If uncertain:
- Ask for clarification instead of guessing

---

## 15. Traffic Map Layers

The Corridor Map (`src/dot/ui/components/traffic/corridor-map.tsx`) supports toggleable overlay layers:

### Weather Layer
- Uses **RainViewer** (free, no API key) for precipitation radar tiles
- Uses **OpenWeatherMap** for clouds and temperature tiles (requires `VITE_OWM_API_KEY` in `.env`)
- Controlled via a Select dropdown in the map card header
- Layers render at 60% opacity over the base map

### Traffic Camera Layer
- Proxied from **Oregon DOT TripCheck** (`/api/traffic/cameras`)
- Backend fetches from `https://tripcheck.com/Scripts/map/data/cctvinventory.js` and caches for 1 hour
- 1,120 ODOT cameras with lat/lng, title, route, and still image filenames
- Camera images served from `https://tripcheck.com/RoadCams/cams/{filename}`
- Toggle button in map header shows/hides blue camera markers
- Only cameras in the current viewport are rendered (performance optimization)
- Clicking a marker shows a popup with camera title, route, and live still image
- Uses non-suspense query (`useListTrafficCameras`) so camera failures don't crash the traffic page
- SSL verification disabled on backend proxy due to macOS Python cert issues with TripCheck

### Environment Variables
- `VITE_OWM_API_KEY` — OpenWeatherMap API key (optional, enables clouds/temperature layers)
- `DATABRICKS_CONFIG_PROFILE` — Databricks workspace profile