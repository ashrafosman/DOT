import { useGetDashboardSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { SCHEDULE_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ScheduleHealth() {
  const { data } = useGetDashboardSummarySuspense(selector());
  const total = data.schedule_distribution.reduce(
    (sum, s) => sum + s.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule Health</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2 h-4 rounded-full overflow-hidden">
          {data.schedule_distribution.map((s) => {
            const pct = total > 0 ? (s.count / total) * 100 : 0;
            const color = SCHEDULE_COLORS[s.status] ?? "bg-gray-400";
            return (
              <div
                key={s.status}
                className={`${color}`}
                style={{ width: `${pct}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {data.schedule_distribution.map((s) => {
            const pct = total > 0 ? (s.count / total) * 100 : 0;
            const color = SCHEDULE_COLORS[s.status] ?? "bg-gray-400";
            return (
              <div key={s.status} className="flex items-center gap-2">
                <Badge variant="outline" className="gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  {s.status}: {s.count} ({pct.toFixed(0)}%)
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
