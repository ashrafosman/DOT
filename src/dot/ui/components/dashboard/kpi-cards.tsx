import { useGetDashboardSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function KpiCards() {
  const { data } = useGetDashboardSummarySuspense(selector());

  const kpis = [
    { label: "Total Budget", value: formatCurrency(data.total_budget) },
    {
      label: "Contract Value",
      value: formatCurrency(data.total_contract_value),
    },
    { label: "Total Spent", value: formatCurrency(data.total_spent) },
    { label: "Projects", value: data.project_count.toString() },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {kpi.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{kpi.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
