import { useGetPlanningSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PlanningKpis() {
  const { data } = useGetPlanningSummarySuspense(selector());

  const kpis = [
    { label: "Total Programs", value: data.total_programs.toString() },
    {
      label: "Estimated Cost",
      value: formatCurrency(data.total_estimated_cost),
    },
    { label: "Funded Amount", value: formatCurrency(data.total_funded) },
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
            <p className="text-2xl font-bold">{kpi.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
