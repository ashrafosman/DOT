import { useGetDashboardSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { PHASE_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PhaseDistribution() {
  const { data } = useGetDashboardSummarySuspense(selector());
  const total = data.project_counts_by_phase.reduce(
    (sum, p) => sum + p.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Phase Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.project_counts_by_phase.map((phase) => {
          const pct = total > 0 ? (phase.count / total) * 100 : 0;
          const color = PHASE_COLORS[phase.phase] ?? "bg-gray-400";
          return (
            <div key={phase.phase} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{phase.phase}</span>
                <span className="text-muted-foreground">
                  {phase.count} ({pct.toFixed(0)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
