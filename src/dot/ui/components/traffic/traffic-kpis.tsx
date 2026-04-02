import { useGetTrafficSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatNumber } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TrafficKpis() {
  const { data } = useGetTrafficSummarySuspense(selector());

  const kpis = [
    { label: "Total Corridors", value: data.total_corridors.toString() },
    {
      label: "Avg Congestion Index",
      value: data.avg_congestion_index.toFixed(1),
    },
    {
      label: "Total Incidents",
      value: formatNumber(data.total_incidents),
      alert: data.total_incidents > 500,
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
