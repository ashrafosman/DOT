import { Suspense, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { AssetKpis } from "@/components/assets/asset-kpis";
import { ConditionOverview } from "@/components/assets/condition-overview";
import { AssetTypeBreakdown } from "@/components/assets/asset-type-breakdown";
import { AssetList } from "@/components/assets/asset-list";

export const Route = createFileRoute("/_app/assets")({
  component: AssetsPage,
});

type Filter =
  | { kind: "status"; value: string }
  | { kind: "type"; value: string }
  | null;

function AssetsPage() {
  const [filter, setFilter] = useState<Filter>(null);

  return (
    <div className="max-w-[1400px] mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold">Asset Management</h1>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">Failed to load asset data.</p>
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
              <AssetKpis />
              <div className="grid md:grid-cols-2 gap-6">
                <ConditionOverview
                  onSelect={(status) =>
                    setFilter((prev) =>
                      prev?.kind === "status" && prev.value === status
                        ? null
                        : { kind: "status", value: status },
                    )
                  }
                  activeStatus={
                    filter?.kind === "status" ? filter.value : undefined
                  }
                />
                <AssetTypeBreakdown
                  onSelect={(assetType) =>
                    setFilter((prev) =>
                      prev?.kind === "type" && prev.value === assetType
                        ? null
                        : { kind: "type", value: assetType },
                    )
                  }
                  activeType={
                    filter?.kind === "type" ? filter.value : undefined
                  }
                />
              </div>
              {filter && (
                <AssetList
                  assetType={
                    filter.kind === "type" ? filter.value : undefined
                  }
                  maintenanceStatus={
                    filter.kind === "status" ? filter.value : undefined
                  }
                  onClear={() => setFilter(null)}
                />
              )}
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
