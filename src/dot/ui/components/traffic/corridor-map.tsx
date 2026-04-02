import { useState, useEffect, useMemo } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import {
  useListTrafficCorridorsSuspense,
  useListTrafficCameras,
} from "@/lib/api";
import selector from "@/lib/selector";
import { formatNumber } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const OWM_API_KEY = import.meta.env.VITE_OWM_API_KEY ?? "";
const TRIPCHECK_IMG = "https://tripcheck.com/RoadCams/cams/";

type WeatherLayer = "none" | "rain" | "clouds_new" | "temp_new";

const WEATHER_LAYERS: { value: WeatherLayer; label: string }[] = [
  { value: "none", label: "Weather: Off" },
  { value: "rain", label: "Precipitation" },
  ...(OWM_API_KEY
    ? [
        { value: "clouds_new" as const, label: "Clouds" },
        { value: "temp_new" as const, label: "Temperature" },
      ]
    : []),
];

function useRainViewerTimestamp() {
  const [ts, setTs] = useState("");
  useEffect(() => {
    fetch("https://api.rainviewer.com/public/weather-maps.json")
      .then((r) => r.json())
      .then((data) => {
        const frames = data?.radar?.past;
        if (frames?.length) setTs(String(frames[frames.length - 1].path));
      })
      .catch(() => {});
  }, []);
  return ts;
}

const CONGESTION_HEX: Record<string, string> = {
  Low: "#22c55e",
  Moderate: "#eab308",
  High: "#f97316",
  Severe: "#ef4444",
};

const cameraIcon = new L.DivIcon({
  html: `<div style="background:#3b82f6;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3)">
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/></svg>
  </div>`,
  className: "",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
});

function getCongestionLevel(index: number): string {
  if (index < 30) return "Low";
  if (index < 55) return "Moderate";
  if (index < 75) return "High";
  return "Severe";
}

function getMarkerRadius(aadt: number): number {
  if (aadt >= 50000) return 12;
  if (aadt >= 20000) return 9;
  if (aadt >= 10000) return 7;
  return 5;
}

/** Track the map's bounding box so we only render visible cameras. */
function MapBoundsTracker({
  onBoundsChange,
}: {
  onBoundsChange: (b: L.LatLngBounds) => void;
}) {
  const map = useMapEvents({
    moveend: () => onBoundsChange(map.getBounds()),
    zoomend: () => onBoundsChange(map.getBounds()),
  });
  useEffect(() => {
    onBoundsChange(map.getBounds());
  }, [map, onBoundsChange]);
  return null;
}

export function CorridorMap() {
  const { data } = useListTrafficCorridorsSuspense(selector());
  const { data: cameraData } = useListTrafficCameras(selector());
  const [weatherLayer, setWeatherLayer] = useState<WeatherLayer>("none");
  const [showCameras, setShowCameras] = useState(false);
  const [bounds, setBounds] = useState<L.LatLngBounds | null>(null);
  const rainPath = useRainViewerTimestamp();

  const visibleCameras = useMemo(() => {
    if (!showCameras || !bounds || !cameraData?.cameras) return [];
    return cameraData.cameras.filter((c) =>
      bounds.contains([c.latitude, c.longitude]),
    );
  }, [showCameras, bounds, cameraData]);

  return (
    <Card>
      <CardHeader className="pb-3 relative z-[1000]">
        <div className="flex items-center justify-between">
          <CardTitle>Corridor Map</CardTitle>
          <div className="flex items-center gap-3">
            <Button
              variant={showCameras ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => setShowCameras((v) => !v)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
                <rect x="2" y="6" width="14" height="12" rx="2" />
              </svg>
              Cameras{showCameras ? ` (${visibleCameras.length})` : ""}
            </Button>
            <Select
              value={weatherLayer}
              onValueChange={(v) => setWeatherLayer(v as WeatherLayer)}
            >
              <SelectTrigger className="w-[160px] h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="z-[1001]">
                {WEATHER_LAYERS.map((l) => (
                  <SelectItem
                    key={l.value}
                    value={l.value}
                    className="text-xs"
                  >
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              {Object.entries(CONGESTION_HEX).map(([level, color]) => (
                <Badge
                  key={level}
                  variant="outline"
                  className="gap-1.5 text-xs"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {level}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[500px] w-full rounded-b-lg overflow-hidden relative z-0">
          <MapContainer
            center={[44.0, -120.5]}
            zoom={7}
            className="h-full w-full"
            scrollWheelZoom={true}
          >
            <MapBoundsTracker onBoundsChange={setBounds} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {weatherLayer === "rain" && rainPath && (
              <TileLayer
                key="rain"
                url={`https://tilecache.rainviewer.com${rainPath}/256/{z}/{x}/{y}/2/1_1.png`}
                opacity={0.6}
              />
            )}
            {weatherLayer !== "none" &&
              weatherLayer !== "rain" &&
              OWM_API_KEY && (
                <TileLayer
                  key={weatherLayer}
                  url={`https://tile.openweathermap.org/map/${weatherLayer}/{z}/{x}/{y}.png?appid=${OWM_API_KEY}`}
                  opacity={0.6}
                />
              )}
            {data.corridors.map((c) => {
              const level = getCongestionLevel(c.congestion_index);
              const color = CONGESTION_HEX[level] ?? "#9ca3af";
              return (
                <CircleMarker
                  key={c.corridor_id}
                  center={[c.latitude, c.longitude]}
                  radius={getMarkerRadius(c.aadt)}
                  pathOptions={{
                    fillColor: color,
                    color: color,
                    weight: 2,
                    opacity: 0.9,
                    fillOpacity: 0.7,
                  }}
                >
                  <Popup>
                    <div className="space-y-1 text-sm min-w-[200px]">
                      <p className="font-semibold text-base">
                        {c.corridor_name}
                      </p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs">
                        <span className="text-muted-foreground">Type</span>
                        <span>{c.road_type}</span>
                        <span className="text-muted-foreground">Region</span>
                        <span>{c.region}</span>
                        <span className="text-muted-foreground">
                          Congestion
                        </span>
                        <span style={{ color }}>
                          {c.congestion_index.toFixed(1)} ({level})
                        </span>
                        <span className="text-muted-foreground">AADT</span>
                        <span>{formatNumber(c.aadt)}</span>
                        <span className="text-muted-foreground">
                          Incidents
                        </span>
                        <span>{c.incident_count}</span>
                        <span className="text-muted-foreground">
                          Avg Speed
                        </span>
                        <span>{c.avg_speed_mph.toFixed(0)} mph</span>
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
            {visibleCameras.map((cam) => (
              <Marker
                key={cam.camera_id}
                position={[cam.latitude, cam.longitude]}
                icon={cameraIcon}
              >
                <Popup minWidth={320} maxWidth={360}>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm">{cam.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {cam.route}
                      {cam.has_video && " \u2022 Live video available"}
                    </p>
                    <img
                      src={`${TRIPCHECK_IMG}${cam.filename}`}
                      alt={cam.title}
                      className="w-full rounded"
                      loading="lazy"
                    />
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
}
