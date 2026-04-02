import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useListProjectsSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency, PHASE_COLORS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LayoutGrid, List } from "lucide-react";

const SCHEDULE_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  Ahead: "default",
  "On Track": "secondary",
  Behind: "destructive",
};

const PHASE_HEX: Record<string, string> = {
  "Phase 1": "#38bdf8",
  "Phase 2": "#818cf8",
  "Phase 3": "#a78bfa",
  Construction: "#fbbf24",
};

function ProgressRing({
  percent,
  size = 56,
  stroke = 5,
  color,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <svg width={size} height={size} className="shrink-0">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-muted/40"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.35em"
        className="fill-foreground text-xs font-bold"
      >
        {percent.toFixed(0)}%
      </text>
    </svg>
  );
}

export function ProjectsContent() {
  const [phase, setPhase] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [region, setRegion] = useState<string>("");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"table" | "grid">("table");

  const { data } = useListProjectsSuspense({
    ...(phase || status || region
      ? {
          params: {
            ...(phase && { phase }),
            ...(status && { schedule_status: status }),
            ...(region && { region }),
          },
        }
      : {}),
    ...selector(),
  });

  const navigate = useNavigate();

  const filtered = search
    ? data.projects.filter((p) =>
        p.project_name.toLowerCase().includes(search.toLowerCase()),
      )
    : data.projects;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center">
        <Input
          placeholder="Search projects..."
          className="max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          value={phase}
          onValueChange={(v) => setPhase(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Phase" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Phases</SelectItem>
            <SelectItem value="Phase 1">Phase 1</SelectItem>
            <SelectItem value="Phase 2">Phase 2</SelectItem>
            <SelectItem value="Phase 3">Phase 3</SelectItem>
            <SelectItem value="Construction">Construction</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={status}
          onValueChange={(v) => setStatus(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Ahead">Ahead</SelectItem>
            <SelectItem value="On Track">On Track</SelectItem>
            <SelectItem value="Behind">Behind</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={region}
          onValueChange={(v) => setRegion(v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Regions</SelectItem>
            <SelectItem value="North">North</SelectItem>
            <SelectItem value="South">South</SelectItem>
            <SelectItem value="East">East</SelectItem>
            <SelectItem value="West">West</SelectItem>
            <SelectItem value="Central">Central</SelectItem>
          </SelectContent>
        </Select>

        {/* View toggle */}
        <div className="ml-auto flex rounded-md border">
          <button
            className={`p-2 ${view === "table" ? "bg-muted" : "hover:bg-muted/50"} rounded-l-md transition-colors`}
            onClick={() => setView("table")}
            aria-label="Table view"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            className={`p-2 ${view === "grid" ? "bg-muted" : "hover:bg-muted/50"} rounded-r-md transition-colors`}
            onClick={() => setView("grid")}
            aria-label="Grid view"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        {filtered.length} project{filtered.length !== 1 ? "s" : ""}
      </div>

      {view === "table" ? (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Phase</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Budget</TableHead>
                <TableHead className="text-right">% Complete</TableHead>
                <TableHead>Region</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                return (
                  <TableRow
                    key={p.project_id}
                    className="cursor-pointer"
                    onClick={() =>
                      navigate({
                        to: "/projects/$projectId",
                        params: { projectId: p.project_id },
                      })
                    }
                  >
                    <TableCell className="font-medium">
                      {p.project_name}
                    </TableCell>
                    <TableCell>{p.phase}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          SCHEDULE_VARIANT[p.schedule_status] ?? "outline"
                        }
                      >
                        {p.schedule_status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(p.budget)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Progress
                          value={p.percent_complete}
                          className="h-2 w-16"
                        />
                        <span className="text-xs w-8 text-right tabular-nums">
                          {p.percent_complete.toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{p.region}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const phaseColor = PHASE_HEX[p.phase] ?? "#9ca3af";
            const phaseBg = PHASE_COLORS[p.phase] ?? "bg-gray-400";
            const spendPct = p.budget > 0 ? (p.spent / p.budget) * 100 : 0;
            return (
              <Card
                key={p.project_id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() =>
                  navigate({
                    to: "/projects/$projectId",
                    params: { projectId: p.project_id },
                  })
                }
              >
                <CardContent className="pt-5 pb-4 space-y-3">
                  {/* Header row */}
                  <div className="flex items-start gap-3">
                    <ProgressRing
                      percent={p.percent_complete}
                      color={phaseColor}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm leading-tight truncate">
                        {p.project_name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.project_id} · {p.region}
                      </p>
                      <div className="flex gap-1.5 mt-1.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] px-1.5 py-0 gap-1"
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${phaseBg}`}
                          />
                          {p.phase}
                        </Badge>
                        <Badge
                          variant={
                            SCHEDULE_VARIANT[p.schedule_status] ?? "outline"
                          }
                          className="text-[10px] px-1.5 py-0"
                        >
                          {p.schedule_status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Budget bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        Budget: {formatCurrency(p.budget)}
                      </span>
                      <span className="text-muted-foreground">
                        {spendPct.toFixed(0)}% spent
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(spendPct, 100)}%`,
                          backgroundColor: phaseColor,
                        }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex justify-between text-xs text-muted-foreground pt-1">
                    <span>{p.project_manager}</span>
                    <span>
                      {p.start_date} → {p.target_end_date}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
