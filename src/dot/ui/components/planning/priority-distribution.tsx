import { useGetPlanningSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { PRIORITY_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PriorityDistribution() {
  const { data } = useGetPlanningSummarySuspense(selector());
  const total = data.priority_distribution.reduce(
    (sum, c) => sum + c.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Priority Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-1 h-4 rounded-full overflow-hidden">
          {data.priority_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = PRIORITY_COLORS[c.priority] ?? "bg-gray-400";
            return (
              <div
                key={c.priority}
                className={color}
                style={{ width: `${pct}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {data.priority_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = PRIORITY_COLORS[c.priority] ?? "bg-gray-400";
            return (
              <Badge key={c.priority} variant="outline" className="gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                {c.priority}: {c.count} ({pct.toFixed(0)}%)
              </Badge>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
