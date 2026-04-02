import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { TrafficKpis } from "@/components/traffic/traffic-kpis";
import { CorridorMap } from "@/components/traffic/corridor-map";
import { CongestionOverview } from "@/components/traffic/congestion-overview";
import { RoadTypeBreakdown } from "@/components/traffic/road-type-breakdown";

export const Route = createFileRoute("/_app/traffic")({
  component: TrafficPage,
});

function TrafficPage() {
  return (
    <div className="max-w-[1400px] mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold">Traffic & Operations</h1>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">
                  Failed to load traffic data.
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
                  <Skeleton className="h-[500px] w-full" />
                  <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                  </div>
                </div>
              }
            >
              <TrafficKpis />
              <CorridorMap />
              <div className="grid md:grid-cols-2 gap-6">
                <CongestionOverview />
                <RoadTypeBreakdown />
              </div>
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
