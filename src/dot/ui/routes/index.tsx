import { createFileRoute, useNavigate } from "@tanstack/react-router";
import Navbar from "@/components/apx/navbar";
import { BubbleBackground } from "@/components/backgrounds/bubble";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: () => <Index />,
});

function Index() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col">
      <Navbar />

      <main className="flex-1 grid md:grid-cols-2">
        <BubbleBackground interactive />

        <div className="relative flex flex-col items-center justify-center p-8 md:p-12 border-l">
          <div className="max-w-lg space-y-8 text-center">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold">
              Welcome to {__APP_NAME__}
            </h1>
            <p className="text-muted-foreground text-lg">
              Project Delivery Dashboard
            </p>
            <Button
              size="lg"
              onClick={() => navigate({ to: "/dashboard" })}
            >
              Open Dashboard
            </Button>
          </div>
        </div>
      </main>

      <div className="absolute inset-0 -z-10 h-full w-full bg-background" />
    </div>
  );
}
