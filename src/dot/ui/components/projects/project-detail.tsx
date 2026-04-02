import { Link } from "@tanstack/react-router";
import { useGetProjectSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  FileCheck,
  Landmark,
  Leaf,
  PenTool,
} from "lucide-react";

interface Props {
  projectId: string;
}

interface ProjectData {
  start_date: string;
  target_end_date: string;
  percent_complete: number;
  schedule_status: string;
  phase: string;
  budget: number;
  spent: number;
}

function parseDate(s: string): Date {
  return new Date(s);
}

function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function TimelineTab({ project }: { project: ProjectData }) {
  const start = parseDate(project.start_date);
  const end = parseDate(project.target_end_date);
  const now = new Date();

  const totalDays = daysBetween(start, end);
  const elapsedDays = Math.max(0, daysBetween(start, now));
  const remainingDays = Math.max(0, daysBetween(now, end));
  const timeElapsedPct =
    totalDays > 0 ? Math.min((elapsedDays / totalDays) * 100, 100) : 0;
  const isOverdue = now > end;
  const overdueDays = isOverdue ? daysBetween(end, now) : 0;

  // Schedule health: compare time elapsed vs work completed
  const completionDelta = project.percent_complete - timeElapsedPct;
  const scheduleHealth =
    completionDelta >= 5
      ? "ahead"
      : completionDelta >= -5
        ? "on-track"
        : "behind";

  const healthConfig = {
    ahead: {
      label: "Ahead of Schedule",
      color: "text-green-600",
      bg: "bg-green-50 border-green-200",
      icon: CheckCircle2,
    },
    "on-track": {
      label: "On Track",
      color: "text-blue-600",
      bg: "bg-blue-50 border-blue-200",
      icon: TrendingUp,
    },
    behind: {
      label: "Behind Schedule",
      color: "text-red-600",
      bg: "bg-red-50 border-red-200",
      icon: AlertTriangle,
    },
  };

  const health = healthConfig[scheduleHealth];
  const HealthIcon = health.icon;

  return (
    <>
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Start Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{formatDate(start)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-1.5">
              <CalendarCheck className="h-3.5 w-3.5" />
              Target End
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{formatDate(end)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{totalDays} days</p>
            <p className="text-xs text-muted-foreground">
              {Math.round(totalDays / 30)} months
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Remaining
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isOverdue ? (
              <>
                <p className="text-lg font-semibold text-red-600">
                  {overdueDays} days overdue
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-semibold">{remainingDays} days</p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(remainingDays / 30)} months
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Visual Timeline Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Project Timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Timeline bar */}
          <div className="relative">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>{formatDate(start)}</span>
              <span>{formatDate(end)}</span>
            </div>
            <div className="h-8 rounded-lg bg-muted overflow-hidden relative">
              {/* Time elapsed (gray) */}
              <div
                className="absolute inset-y-0 left-0 bg-muted-foreground/20 rounded-l-lg"
                style={{ width: `${timeElapsedPct}%` }}
              />
              {/* Work completed (colored) */}
              <div
                className={`absolute inset-y-0 left-0 rounded-l-lg ${
                  scheduleHealth === "ahead"
                    ? "bg-green-500"
                    : scheduleHealth === "on-track"
                      ? "bg-blue-500"
                      : "bg-red-500"
                }`}
                style={{
                  width: `${Math.min(project.percent_complete, 100)}%`,
                  opacity: 0.8,
                }}
              />
              {/* Today marker */}
              {!isOverdue && (
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-foreground z-10"
                  style={{ left: `${timeElapsedPct}%` }}
                >
                  <div className="absolute -top-5 -translate-x-1/2 text-[10px] font-medium whitespace-nowrap">
                    Today
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-between text-xs mt-2">
              <span className="text-muted-foreground">
                Time elapsed: {timeElapsedPct.toFixed(0)}%
              </span>
              <span className="font-medium">
                Work done: {project.percent_complete.toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded bg-muted-foreground/20" />
              Time elapsed
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded ${
                  scheduleHealth === "ahead"
                    ? "bg-green-500"
                    : scheduleHealth === "on-track"
                      ? "bg-blue-500"
                      : "bg-red-500"
                }`}
              />
              Work completed
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Health */}
      <Card className={`border ${health.bg}`}>
        <CardContent className="flex items-center gap-4 py-5">
          <HealthIcon className={`h-8 w-8 ${health.color}`} />
          <div>
            <p className={`text-lg font-semibold ${health.color}`}>
              {health.label}
            </p>
            <p className="text-sm text-muted-foreground">
              {completionDelta >= 0
                ? `${completionDelta.toFixed(0)}% ahead`
                : `${Math.abs(completionDelta).toFixed(0)}% behind`}{" "}
              — {project.percent_complete.toFixed(0)}% complete with{" "}
              {timeElapsedPct.toFixed(0)}% of time elapsed
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Time vs Completion comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Time vs Completion</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Time Elapsed</span>
              <span>{timeElapsedPct.toFixed(0)}%</span>
            </div>
            <Progress value={timeElapsedPct} className="h-3" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Work Completed</span>
              <span>{project.percent_complete.toFixed(0)}%</span>
            </div>
            <Progress value={project.percent_complete} className="h-3" />
          </div>
          {project.budget > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Budget Consumed</span>
                <span>
                  {((project.spent / project.budget) * 100).toFixed(0)}%
                </span>
              </div>
              <Progress
                value={(project.spent / project.budget) * 100}
                className="h-3"
              />
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

const APPROVAL_STYLE: Record<string, { color: string; bg: string }> = {
  Approved: { color: "text-green-700", bg: "bg-green-50" },
  "In Review": { color: "text-blue-700", bg: "bg-blue-50" },
  Pending: { color: "text-amber-700", bg: "bg-amber-50" },
  "Not Started": { color: "text-gray-500", bg: "bg-gray-50" },
};

function ApprovalItem({
  icon: Icon,
  label,
  status,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  status: string;
}) {
  const style = APPROVAL_STYLE[status] ?? APPROVAL_STYLE["Not Started"];
  return (
    <div className={`flex items-center gap-2 rounded-md px-3 py-2 ${style.bg}`}>
      <Icon className={`h-4 w-4 shrink-0 ${style.color}`} />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-sm font-medium ${style.color}`}>{status || "N/A"}</p>
      </div>
    </div>
  );
}

function computeScheduleLabel(project: ProjectData) {
  const start = parseDate(project.start_date);
  const end = parseDate(project.target_end_date);
  const now = new Date();
  const totalDays = daysBetween(start, end);
  const elapsedDays = Math.max(0, daysBetween(start, now));
  const timeElapsedPct =
    totalDays > 0 ? Math.min((elapsedDays / totalDays) * 100, 100) : 0;
  const delta = project.percent_complete - timeElapsedPct;
  if (delta >= 5) return "Ahead";
  if (delta >= -5) return "On Track";
  return "Behind";
}

const SCHEDULE_BADGE_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive"
> = {
  Ahead: "default",
  "On Track": "secondary",
  Behind: "destructive",
};

export function ProjectDetail({ projectId }: Props) {
  const { data: project } = useGetProjectSuspense({
    params: { project_id: projectId },
    ...selector(),
  });

  const spendPct =
    project.budget > 0 ? (project.spent / project.budget) * 100 : 0;
  const contractPct =
    project.contract_value > 0
      ? (project.spent / project.contract_value) * 100
      : 0;

  const liveStatus = computeScheduleLabel(project);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/projects">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{project.project_name}</h1>
          <p className="text-muted-foreground">{project.project_id}</p>
        </div>
        <Badge
          variant={SCHEDULE_BADGE_VARIANT[liveStatus] ?? "secondary"}
          className="ml-auto"
        >
          {liveStatus}
        </Badge>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Phase
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{project.phase}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Region
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{project.region}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Project Manager
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{project.project_manager}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Completion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {project.percent_complete.toFixed(0)}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          {project.description && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Risk Level + Approvals */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Risk Level */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Risk Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge
                  variant={
                    project.risk_level === "High"
                      ? "destructive"
                      : project.risk_level === "Medium"
                        ? "secondary"
                        : "default"
                  }
                  className="text-sm px-3 py-1"
                >
                  {project.risk_level || "N/A"}
                </Badge>
              </CardContent>
            </Card>

            {/* Approvals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  Approvals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <ApprovalItem
                    icon={Leaf}
                    label="Environmental"
                    status={project.environmental_approval}
                  />
                  <ApprovalItem
                    icon={PenTool}
                    label="Design"
                    status={project.design_approval}
                  />
                  <ApprovalItem
                    icon={FileCheck}
                    label="Permit"
                    status={project.permit_approval}
                  />
                  <ApprovalItem
                    icon={Landmark}
                    label="Funding"
                    status={project.funding_approval}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="budget" className="space-y-6 mt-4">
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Budget
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(project.budget)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Contract Value
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(project.contract_value)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">
                  Spent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {formatCurrency(project.spent)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Spend vs Budget</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Budget utilization</span>
                  <span>{spendPct.toFixed(0)}%</span>
                </div>
                <Progress value={spendPct} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Contract utilization</span>
                  <span>{contractPct.toFixed(0)}%</span>
                </div>
                <Progress value={contractPct} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6 mt-4">
          <TimelineTab project={project} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
