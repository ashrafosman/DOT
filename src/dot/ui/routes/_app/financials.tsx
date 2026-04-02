import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { FinancialKpis } from "@/components/financials/financial-kpis";
import { FundDistribution } from "@/components/financials/fund-distribution";
import { CategoryBreakdown } from "@/components/financials/category-breakdown";
import { BudgetHeatmap } from "@/components/financials/budget-heatmap";

export const Route = createFileRoute("/_app/financials")({
  component: FinancialsPage,
});

function FinancialsPage() {
  return (
    <div className="max-w-[1400px] mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold">Financial Management</h1>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">
                  Failed to load financial data.
                </p>
                <button
                  onClick={resetErrorBoundary}
                  className="text-sm underline"
                >
                  Try again
                </button>
              </div>
            )}
          >
            <Suspense
              fallback={
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-24 w-full" />
                    ))}
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                  </div>
                </div>
              }
            >
              <FinancialKpis />
              <div className="grid md:grid-cols-2 gap-6">
                <FundDistribution />
                <CategoryBreakdown />
              </div>
              <BudgetHeatmap />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
