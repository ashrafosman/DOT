import { Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { ProjectsContent } from "@/components/projects/project-table";

export const Route = createFileRoute("/_app/projects/")({
  component: ProjectsPage,
});

function ProjectsPage() {
  return (
    <div className="max-w-[1400px] mx-auto w-full space-y-6">
      <h1 className="text-3xl font-bold">Projects</h1>

      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            onReset={reset}
            fallbackRender={({ resetErrorBoundary }) => (
              <div className="p-8 text-center space-y-2">
                <p className="text-destructive">Failed to load projects.</p>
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
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-96 w-full" />
                </div>
              }
            >
              <ProjectsContent />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </div>
  );
}
