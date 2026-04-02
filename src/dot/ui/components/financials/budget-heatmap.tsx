import { useGetFinancialHeatmapSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function utilColor(pct: number): string {
  // Green (low spend) → Yellow (mid) → Orange → Red (high spend)
  if (pct < 60) return "bg-emerald-200 text-emerald-900";
  if (pct < 75) return "bg-emerald-400 text-white";
  if (pct < 85) return "bg-amber-300 text-amber-900";
  if (pct < 92) return "bg-orange-400 text-white";
  return "bg-red-500 text-white";
}

function utilBorder(pct: number): string {
  if (pct >= 92) return "ring-2 ring-red-400/50";
  return "";
}

export function BudgetHeatmap() {
  const { data } = useGetFinancialHeatmapSuspense(selector());
  const { fund_sources, categories, cells } = data;

  const lookup = new Map(
    cells.map((c) => [`${c.fund_source}|${c.category}`, c]),
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Budget Utilization Heatmap</CardTitle>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Low</span>
            <div className="flex h-3 rounded overflow-hidden">
              <div className="w-5 bg-emerald-200" />
              <div className="w-5 bg-emerald-400" />
              <div className="w-5 bg-amber-300" />
              <div className="w-5 bg-orange-400" />
              <div className="w-5 bg-red-500" />
            </div>
            <span>High</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <TooltipProvider delayDuration={150}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left text-xs font-medium text-muted-foreground p-2 w-28">
                    Fund \ Category
                  </th>
                  {categories.map((cat) => (
                    <th
                      key={cat}
                      className="text-center text-xs font-medium text-muted-foreground p-2"
                    >
                      {cat}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {fund_sources.map((fs) => (
                  <tr key={fs}>
                    <td className="text-sm font-medium p-2 border-t">
                      {fs}
                    </td>
                    {categories.map((cat) => {
                      const cell = lookup.get(`${fs}|${cat}`);
                      if (!cell) {
                        return (
                          <td
                            key={cat}
                            className="p-1.5 border-t"
                          >
                            <div className="h-14 rounded bg-muted/30 flex items-center justify-center text-xs text-muted-foreground">
                              —
                            </div>
                          </td>
                        );
                      }
                      const bg = utilColor(cell.utilization);
                      const ring = utilBorder(cell.utilization);
                      return (
                        <td key={cat} className="p-1.5 border-t">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div
                                className={`h-14 rounded flex flex-col items-center justify-center cursor-default ${bg} ${ring}`}
                              >
                                <span className="text-base font-bold">
                                  {cell.utilization.toFixed(0)}%
                                </span>
                                <span className="text-[10px] opacity-80">
                                  {formatCurrency(cell.spent)}
                                </span>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <div className="text-xs space-y-0.5">
                                <p className="font-semibold">
                                  {fs} — {cat}
                                </p>
                                <p>
                                  Allocated: {formatCurrency(cell.allocated)}
                                </p>
                                <p>Spent: {formatCurrency(cell.spent)}</p>
                                <p>
                                  Utilization: {cell.utilization.toFixed(1)}%
                                </p>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
