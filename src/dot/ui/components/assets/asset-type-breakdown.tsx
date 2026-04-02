import { useGetAssetSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { ASSET_TYPE_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AssetTypeBreakdownProps {
  onSelect?: (assetType: string) => void;
  activeType?: string;
}

export function AssetTypeBreakdown({
  onSelect,
  activeType,
}: AssetTypeBreakdownProps) {
  const { data } = useGetAssetSummarySuspense(selector());
  const maxCount = Math.max(...data.by_type.map((t) => t.count));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By Asset Type</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.by_type.map((type) => {
          const pct = maxCount > 0 ? (type.count / maxCount) * 100 : 0;
          const color = ASSET_TYPE_COLORS[type.asset_type] ?? "bg-gray-400";
          const isActive = activeType === type.asset_type;
          const dimmed = activeType && !isActive;
          return (
            <div
              key={type.asset_type}
              className={`space-y-1 ${onSelect ? "cursor-pointer" : ""} ${dimmed ? "opacity-40" : ""} transition-opacity`}
              onClick={() => onSelect?.(type.asset_type)}
            >
              <div className="flex justify-between text-sm">
                <span className={`font-medium ${isActive ? "underline" : ""}`}>
                  {type.asset_type}
                </span>
                <span className="text-muted-foreground">
                  {type.count} assets (avg: {type.avg_condition.toFixed(1)})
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
