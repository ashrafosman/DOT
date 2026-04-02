export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(1)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount.toFixed(0)}`;
}

export const SCHEDULE_COLORS: Record<string, string> = {
  Ahead: "bg-green-500",
  "On Track": "bg-blue-500",
  Behind: "bg-red-500",
};

export const PHASE_COLORS: Record<string, string> = {
  "Phase 1": "bg-sky-400",
  "Phase 2": "bg-indigo-400",
  "Phase 3": "bg-violet-400",
  Construction: "bg-amber-400",
};

export const FUND_COLORS: Record<string, string> = {
  Federal: "bg-blue-500",
  State: "bg-emerald-500",
  Local: "bg-amber-500",
  Bond: "bg-purple-500",
};

export const CATEGORY_COLORS: Record<string, string> = {
  Construction: "bg-orange-500",
  Engineering: "bg-cyan-500",
  "Right-of-Way": "bg-pink-500",
  Admin: "bg-slate-400",
};

export const CONDITION_COLORS: Record<string, string> = {
  Good: "bg-green-500",
  Fair: "bg-yellow-500",
  Poor: "bg-orange-500",
  Critical: "bg-red-500",
};

export const ASSET_TYPE_COLORS: Record<string, string> = {
  Road: "bg-blue-400",
  Bridge: "bg-teal-400",
  Signal: "bg-amber-400",
  Tunnel: "bg-violet-400",
};

export const ROAD_TYPE_COLORS: Record<string, string> = {
  Highway: "bg-red-500",
  Arterial: "bg-orange-500",
  Freeway: "bg-indigo-500",
  Local: "bg-yellow-500",
};

export const CONGESTION_COLORS: Record<string, string> = {
  Low: "bg-green-500",
  Moderate: "bg-yellow-500",
  High: "bg-orange-500",
  Severe: "bg-red-500",
};

export const PROGRAM_TYPE_COLORS: Record<string, string> = {
  Capital: "bg-blue-500",
  Maintenance: "bg-teal-500",
  Safety: "bg-rose-500",
  Modernization: "bg-purple-500",
};

export const PRIORITY_COLORS: Record<string, string> = {
  High: "bg-red-500",
  Medium: "bg-amber-500",
  Low: "bg-green-500",
};

export const PLANNING_STATUS_COLORS: Record<string, string> = {
  Draft: "bg-gray-400",
  "Under Review": "bg-yellow-500",
  Approved: "bg-blue-500",
  "In Progress": "bg-indigo-500",
  Complete: "bg-green-500",
};

export function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
