import { useGetFinancialSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency, FUND_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FundDistribution() {
  const { data } = useGetFinancialSummarySuspense(selector());
  const maxAllocated = Math.max(...data.by_fund_source.map((f) => f.allocated));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By Funding Source</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.by_fund_source.map((fund) => {
          const barWidth =
            maxAllocated > 0 ? (fund.allocated / maxAllocated) * 100 : 0;
          const spendPct =
            fund.allocated > 0 ? (fund.spent / fund.allocated) * 100 : 0;
          const color = FUND_COLORS[fund.fund_source] ?? "bg-gray-400";
          return (
            <div key={fund.fund_source} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{fund.fund_source}</span>
                <span className="text-muted-foreground">
                  {formatCurrency(fund.spent)} / {formatCurrency(fund.allocated)}{" "}
                  ({spendPct.toFixed(0)}%)
                </span>
              </div>
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full relative"
                  style={{ width: `${barWidth}%` }}
                >
                  {/* Allocated (full width, lighter) */}
                  <div
                    className={`absolute inset-0 rounded-full ${color} opacity-25`}
                  />
                  {/* Spent (partial fill, solid) */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full ${color}`}
                    style={{ width: `${spendPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
        <p className="text-xs text-muted-foreground">
          Light = allocated, solid = spent
        </p>
      </CardContent>
    </Card>
  );
}
