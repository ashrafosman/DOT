import { useGetPlanningSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { PLANNING_STATUS_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function StatusDistribution() {
  const { data } = useGetPlanningSummarySuspense(selector());
  const total = data.status_distribution.reduce(
    (sum, c) => sum + c.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-1 h-4 rounded-full overflow-hidden">
          {data.status_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = PLANNING_STATUS_COLORS[c.status] ?? "bg-gray-400";
            return (
              <div
                key={c.status}
                className={color}
                style={{ width: `${pct}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {data.status_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = PLANNING_STATUS_COLORS[c.status] ?? "bg-gray-400";
            return (
              <Badge key={c.status} variant="outline" className="gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                {c.status}: {c.count} ({pct.toFixed(0)}%)
              </Badge>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
