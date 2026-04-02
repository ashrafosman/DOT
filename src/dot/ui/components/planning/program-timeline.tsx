import { Suspense } from "react";
import { useListProgramsSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const STATUS_HEX: Record<string, string> = {
  Draft: "#9ca3af",
  "Under Review": "#eab308",
  Approved: "#3b82f6",
  "In Progress": "#6366f1",
  Complete: "#22c55e",
};

const PRIORITY_LABEL: Record<string, string> = {
  High: "text-red-600",
  Medium: "text-amber-600",
  Low: "text-green-600",
};

function TimelineContent() {
  const { data } = useListProgramsSuspense(selector());
  const programs = data.programs;

  if (programs.length === 0) {
    return <p className="text-sm text-muted-foreground">No programs found.</p>;
  }

  const minYear = Math.min(...programs.map((p) => p.start_year));
  const maxYear = Math.max(...programs.map((p) => p.end_year));
  const years = Array.from(
    { length: maxYear - minYear + 1 },
    (_, i) => minYear + i,
  );
  const totalSpan = maxYear - minYear + 1;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-0">
        {/* Year header */}
        <div className="flex items-end mb-2 pl-[220px]">
          {years.map((y) => (
            <div
              key={y}
              className="text-xs text-muted-foreground text-center"
              style={{ width: `${100 / totalSpan}%` }}
            >
              {y}
            </div>
          ))}
        </div>

        {/* Program rows */}
        <div className="space-y-1">
          {programs.map((p) => {
            const startOffset =
              ((p.start_year - minYear) / totalSpan) * 100;
            const barWidth =
              ((p.end_year - p.start_year + 1) / totalSpan) * 100;
            const color = STATUS_HEX[p.status] ?? "#9ca3af";
            const fundingPct =
              p.estimated_cost > 0
                ? Math.round((p.funded_amount / p.estimated_cost) * 100)
                : 0;

            return (
              <div key={p.program_id} className="flex items-center gap-2">
                {/* Label */}
                <div className="w-[212px] shrink-0 truncate text-xs font-medium pr-2 text-right">
                  {p.program_name}
                </div>

                {/* Bar area */}
                <div className="flex-1 relative h-7">
                  {/* Grid lines */}
                  {years.map((y) => (
                    <div
                      key={y}
                      className="absolute top-0 bottom-0 border-l border-dashed border-muted"
                      style={{ left: `${((y - minYear) / totalSpan) * 100}%` }}
                    />
                  ))}

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className="absolute top-0.5 h-6 rounded cursor-default flex items-center px-2 text-[11px] text-white font-medium overflow-hidden whitespace-nowrap"
                        style={{
                          left: `${startOffset}%`,
                          width: `${barWidth}%`,
                          backgroundColor: color,
                          minWidth: "2rem",
                        }}
                      >
                        {barWidth > 15 && (
                          <span className="truncate">
                            {p.program_type} · {fundingPct}% funded
                          </span>
                        )}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-xs">
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-sm">
                          {p.program_name}
                        </p>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                          <span className="text-muted-foreground">Type</span>
                          <span>{p.program_type}</span>
                          <span className="text-muted-foreground">
                            Priority
                          </span>
                          <span className={PRIORITY_LABEL[p.priority]}>
                            {p.priority}
                          </span>
                          <span className="text-muted-foreground">Status</span>
                          <span style={{ color }}>{p.status}</span>
                          <span className="text-muted-foreground">
                            Timeline
                          </span>
                          <span>
                            {p.start_year}–{p.end_year}
                          </span>
                          <span className="text-muted-foreground">
                            Est. Cost
                          </span>
                          <span>{formatCurrency(p.estimated_cost)}</span>
                          <span className="text-muted-foreground">Funded</span>
                          <span>
                            {formatCurrency(p.funded_amount)} ({fundingPct}%)
                          </span>
                          <span className="text-muted-foreground">Region</span>
                          <span>{p.region}</span>
                          <span className="text-muted-foreground">
                            Projects
                          </span>
                          <span>{p.project_count}</span>
                        </div>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-2 pt-4 pl-[220px]">
          {Object.entries(STATUS_HEX).map(([status, color]) => (
            <Badge key={status} variant="outline" className="gap-1.5 text-xs">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              {status}
            </Badge>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}

export function ProgramTimeline() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Program Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <TimelineContent />
        </Suspense>
      </CardContent>
    </Card>
  );
}
