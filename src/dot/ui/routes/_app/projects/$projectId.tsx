import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectDetail } from "@/components/projects/project-detail";

export const Route = createFileRoute("/_app/projects/$projectId")({
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { projectId } = Route.useParams();

  return (
    <div className="max-w-[1200px] mx-auto w-full space-y-6">
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">Failed to load project.</p>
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
                <div className="space-y-4">
                  <Skeleton className="h-8 w-64" />
                  <Skeleton className="h-96 w-full" />
                </div>
              }
            >
              <ProjectDetail projectId={projectId} />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
