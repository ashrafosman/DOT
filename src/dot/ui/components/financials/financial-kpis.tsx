import { useGetFinancialSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FinancialKpis() {
  const { data } = useGetFinancialSummarySuspense(selector());

  const kpis = [
    { label: "Total Allocated", value: formatCurrency(data.total_allocated) },
    { label: "Total Spent", value: formatCurrency(data.total_spent) },
    { label: "Remaining", value: formatCurrency(data.total_remaining) },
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
