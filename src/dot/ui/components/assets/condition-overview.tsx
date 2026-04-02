import { useGetAssetSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { CONDITION_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ConditionOverviewProps {
  onSelect?: (status: string) => void;
  activeStatus?: string;
}

export function ConditionOverview({
  onSelect,
  activeStatus,
}: ConditionOverviewProps) {
  const { data } = useGetAssetSummarySuspense(selector());
  const total = data.condition_distribution.reduce(
    (sum, c) => sum + c.count,
    0,
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Condition Distribution</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-1 h-4 rounded-full overflow-hidden">
          {data.condition_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = CONDITION_COLORS[c.status] ?? "bg-gray-400";
            return (
              <div
                key={c.status}
                className={`${color} ${onSelect ? "cursor-pointer hover:opacity-80" : ""} transition-opacity ${activeStatus && activeStatus !== c.status ? "opacity-30" : ""}`}
                style={{ width: `${pct}%` }}
                onClick={() => onSelect?.(c.status)}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          {data.condition_distribution.map((c) => {
            const pct = total > 0 ? (c.count / total) * 100 : 0;
            const color = CONDITION_COLORS[c.status] ?? "bg-gray-400";
            const isActive = activeStatus === c.status;
            return (
              <Badge
                key={c.status}
                variant={isActive ? "default" : "outline"}
                className={`gap-1.5 ${onSelect ? "cursor-pointer" : ""}`}
                onClick={() => onSelect?.(c.status)}
              >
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
