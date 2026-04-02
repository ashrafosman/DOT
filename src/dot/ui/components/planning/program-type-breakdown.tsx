import { useGetPlanningSummarySuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency, PROGRAM_TYPE_COLORS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProgramTypeBreakdown() {
  const { data } = useGetPlanningSummarySuspense(selector());
  const maxCost = Math.max(
    ...data.by_program_type.map((p) => p.total_estimated_cost),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>By Program Type</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.by_program_type.map((prog) => {
          const pct =
            maxCost > 0 ? (prog.total_estimated_cost / maxCost) * 100 : 0;
          const fundPct =
            prog.total_estimated_cost > 0
              ? (prog.total_funded / prog.total_estimated_cost) * 100
              : 0;
          const color =
            PROGRAM_TYPE_COLORS[prog.program_type] ?? "bg-gray-400";
          return (
            <div key={prog.program_type} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{prog.program_type}</span>
                <span className="text-muted-foreground">
                  {formatCurrency(prog.total_funded)} /{" "}
                  {formatCurrency(prog.total_estimated_cost)} (
                  {fundPct.toFixed(0)}% funded)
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
