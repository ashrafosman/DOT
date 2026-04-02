import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { useListProjectsSuspense } from "@/lib/api";
import selector from "@/lib/selector";
import { formatCurrency } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PHASE_HEX: Record<string, string> = {
  "Phase 1": "#38bdf8",
  "Phase 2": "#818cf8",
  "Phase 3": "#a78bfa",
  Construction: "#fbbf24",
};

const STATUS_ICON: Record<string, string> = {
  Ahead: "text-green-600",
  "On Track": "text-blue-600",
  Behind: "text-red-600",
};

function getMarkerRadius(budget: number): number {
  if (budget >= 20_000_000) return 12;
  if (budget >= 10_000_000) return 9;
  if (budget >= 5_000_000) return 7;
  return 5;
}

export function ProjectMap() {
  const { data } = useListProjectsSuspense(selector());

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>Project Locations</CardTitle>
          <div className="flex gap-2">
            {Object.entries(PHASE_HEX).map(([phase, color]) => (
              <Badge key={phase} variant="outline" className="gap-1.5 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: color }}
                />
                {phase}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[500px] w-full rounded-b-lg overflow-hidden">
          <MapContainer
            center={[44.0, -120.5]}
            zoom={7}
            className="h-full w-full"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {data.projects.map((p) => {
              const color = PHASE_HEX[p.phase] ?? "#9ca3af";
              return (
                <CircleMarker
                  key={p.project_id}
                  center={[p.latitude, p.longitude]}
                  radius={getMarkerRadius(p.budget)}
                  pathOptions={{
                    fillColor: color,
                    color: color,
                    weight: 2,
                    opacity: 0.9,
                    fillOpacity: 0.7,
                  }}
                >
                  <Popup>
                    <div className="space-y-1 text-sm min-w-[220px]">
                      <p className="font-semibold text-base">
                        {p.project_name}
                      </p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
                        <span className="text-muted-foreground">Phase</span>
                        <span style={{ color }}>{p.phase}</span>
                        <span className="text-muted-foreground">Status</span>
                        <span className={STATUS_ICON[p.schedule_status]}>
                          {p.schedule_status}
                        </span>
                        <span className="text-muted-foreground">Budget</span>
                        <span>{formatCurrency(p.budget)}</span>
                        <span className="text-muted-foreground">Spent</span>
                        <span>{formatCurrency(p.spent)}</span>
                        <span className="text-muted-foreground">Complete</span>
                        <span>{p.percent_complete.toFixed(0)}%</span>
                        <span className="text-muted-foreground">Region</span>
                        <span>{p.region}</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
}
