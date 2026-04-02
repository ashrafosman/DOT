import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanningKpis } from "@/components/planning/planning-kpis";
import { ProgramTypeBreakdown } from "@/components/planning/program-type-breakdown";
import { PriorityDistribution } from "@/components/planning/priority-distribution";
import { StatusDistribution } from "@/components/planning/status-distribution";
import { ProgramTimeline } from "@/components/planning/program-timeline";

export const Route = createFileRoute("/_app/planning")({
  component: PlanningPage,
});

function PlanningPage() {
  return (
    <div className="max-w-[1400px] mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold">Planning & Programming</h1>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">
                  Failed to load planning data.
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
                  <Skeleton className="h-64 w-full" />
                </div>
              }
            >
              <PlanningKpis />
              <div className="grid md:grid-cols-2 gap-6">
                <ProgramTypeBreakdown />
                <PriorityDistribution />
              </div>
              <StatusDistribution />
              <ProgramTimeline />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
