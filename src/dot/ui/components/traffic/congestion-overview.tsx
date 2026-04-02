import { useGetTrafficSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { CONGESTION_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function CongestionOverview() {
  const { data } = useGetTrafficSummarySuspense(selector());
  const total = data.congestion_distribution.reduce(
    (sum, c) => sum + c.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Congestion Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-1 h-4 rounded-full overflow-hidden">
          {data.congestion_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = CONGESTION_COLORS[c.level] ?? "bg-gray-400";
            return (
              <div
                key={c.level}
                className={color}
                style={{ width: `${pct}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {data.congestion_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = CONGESTION_COLORS[c.level] ?? "bg-gray-400";
            return (
              <Badge key={c.level} variant="outline" className="gap-1.5">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                {c.level}: {c.count} ({pct.toFixed(0)}%)
              </Badge>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
