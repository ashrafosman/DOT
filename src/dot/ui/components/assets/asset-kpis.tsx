import { useGetAssetSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AssetKpis() {
  const { data } = useGetAssetSummarySuspense(selector());

  const kpis = [
    { label: "Total Assets", value: data.total_assets.toString() },
    {
      label: "Avg Condition Score",
      value: data.avg_condition_score.toFixed(1),
    },
    {
      label: "Critical Assets",
      value: data.critical_assets.toString(),
      alert: data.critical_assets > 0,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {kpi.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${
                "alert" in kpi && kpi.alert ? "text-red-500" : ""
              }`}
            >
              {kpi.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
