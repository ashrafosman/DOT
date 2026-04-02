import { Suspense } from "react";
import { useListAssetsSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency, CONDITION_COLORS, ASSET_TYPE_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { X } from "lucide-react";

interface AssetListProps {
  assetType?: string;
  maintenanceStatus?: string;
  onClear: () => void;
}

function AssetListContent({
  assetType,
  maintenanceStatus,
}: {
  assetType?: string;
  maintenanceStatus?: string;
}) {
  const { data } = useListAssetsSuspense({
    params: { asset_type: assetType, maintenance_status: maintenanceStatus },
    ...selector(),
  });

  return (
    <div className="divide-y">
      {data.assets.map((a) => {
        const condColor = CONDITION_COLORS[a.maintenance_status] ?? "bg-gray-400";
        const typeColor = ASSET_TYPE_COLORS[a.asset_type] ?? "bg-gray-400";
        return (
          <div
            key={a.asset_id}
            className="py-3 px-1 grid grid-cols-[1fr_auto] gap-4 items-start"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{a.asset_name}</span>
                <Badge variant="outline" className="gap-1 text-xs">
                  <span className={`h-2 w-2 rounded-full ${typeColor}`} />
                  {a.asset_type}
                </Badge>
                <Badge variant="outline" className="gap-1 text-xs">
                  <span className={`h-2 w-2 rounded-full ${condColor}`} />
                  {a.maintenance_status}
                </Badge>
              </div>
              <div className="flex gap-4 text-xs text-muted-foreground">
                <span>Region: {a.region}</span>
                <span>Score: {a.condition_score.toFixed(1)}</span>
                <span>Last inspected: {a.last_inspection}</span>
                <span>Next maint: {a.next_maintenance}</span>
              </div>
            </div>
            <div className="text-right text-xs space-y-0.5">
              <div className="font-medium">
                {formatCurrency(a.replacement_cost)}
              </div>
              <div className="text-muted-foreground">
                {formatCurrency(a.annual_maintenance_cost)}/yr
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AssetList({
  assetType,
  maintenanceStatus,
  onClear,
}: AssetListProps) {
  const filterLabel = assetType
    ? `Type: ${assetType}`
    : `Status: ${maintenanceStatus}`;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Assets</CardTitle>
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Badge variant="secondary" className="gap-1">
              {filterLabel}
              <X className="h-3 w-3" />
            </Badge>
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<Skeleton className="h-48 w-full" />}>
          <AssetListContent
            assetType={assetType}
            maintenanceStatus={maintenanceStatus}
          />
        </Suspense>
      </CardContent>
    </Card>
  );
}
