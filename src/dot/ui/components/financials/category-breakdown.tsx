import { useGetFinancialSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency, CATEGORY_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CategoryBreakdown() {
  const { data } = useGetFinancialSummarySuspense(selector());
  const maxAllocated = Math.max(...data.by_category.map((c) => c.allocated));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By Category</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.by_category.map((cat) => {
          const barWidth =
            maxAllocated > 0 ? (cat.allocated / maxAllocated) * 100 : 0;
          const spendPct =
            cat.allocated > 0 ? (cat.spent / cat.allocated) * 100 : 0;
          const color = CATEGORY_COLORS[cat.category] ?? "bg-gray-400";
          return (
            <div key={cat.category} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{cat.category}</span>
                <span className="text-muted-foreground">
                  {formatCurrency(cat.spent)} / {formatCurrency(cat.allocated)}{" "}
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
