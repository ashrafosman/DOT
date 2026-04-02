import { useGetTrafficSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { ROAD_TYPE_COLORS, formatNumber } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function RoadTypeBreakdown() {
  const { data } = useGetTrafficSummarySuspense(selector());
  const maxCount = Math.max(...data.by_road_type.map((t) => t.corridor_count));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By Road Type</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.by_road_type.map((type) => {
          const pct = maxCount > 0 ? (type.corridor_count / maxCount) * 100 : 0;
          const color = ROAD_TYPE_COLORS[type.road_type] ?? "bg-gray-400";
          return (
            <div key={type.road_type} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{type.road_type}</span>
                <span className="text-muted-foreground">
                  {type.corridor_count} corridors (AADT:{" "}
                  {formatNumber(type.total_aadt)})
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
