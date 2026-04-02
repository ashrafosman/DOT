import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { UseQueryOptions, UseSuspenseQueryOptions } from "@tanstack/react-query";
export class ApiError extends Error {
    status: number;
    statusText: string;
    body: unknown;
    constructor(status: number, statusText: string, body: unknown){
        super(`HTTP ${status}: ${statusText}`);
        this.name = "ApiError";
        this.status = status;
        this.statusText = statusText;
        this.body = body;
    }
}
export interface AssetListOut {
    assets: AssetOut[];
    total: number;
}
export interface AssetOut {
    annual_maintenance_cost: number;
    asset_id: string;
    asset_name: string;
    asset_type: string;
    condition_score: number;
    last_inspection: string;
    maintenance_status: string;
    next_maintenance: string;
    region: string;
    replacement_cost: number;
}
export interface AssetSummaryOut {
    avg_condition_score: number;
    by_type: AssetTypeSummary[];
    condition_distribution: ConditionDistribution[];
    critical_assets: number;
    total_assets: number;
}
export interface AssetTypeSummary {
    asset_type: string;
    avg_condition: number;
    count: number;
}
export interface BudgetHeatmapOut {
    categories: string[];
    cells: HeatmapCell[];
    fund_sources: string[];
}
export interface CameraListOut {
    cameras: CameraOut[];
    total: number;
}
export interface CameraOut {
    camera_id: number;
    filename: string;
    has_video: boolean;
    latitude: number;
    longitude: number;
    route: string;
    title: string;
}
export interface CategorySummary {
    allocated: number;
    category: string;
    spent: number;
}
export interface ComplexValue {
    display?: string | null;
    primary?: boolean | null;
    ref?: string | null;
    type?: string | null;
    value?: string | null;
}
export interface ConditionDistribution {
    count: number;
    status: string;
}
export interface CongestionDistribution {
    count: number;
    level: string;
}
export interface CorridorListOut {
    corridors: CorridorOut[];
    total: number;
}
export interface CorridorOut {
    aadt: number;
    avg_speed_mph: number;
    congestion_index: number;
    corridor_id: string;
    corridor_name: string;
    incident_count: number;
    latitude: number;
    longitude: number;
    region: string;
    road_type: string;
}
export interface DashboardSummaryOut {
    project_count: number;
    project_counts_by_phase: PhaseCount[];
    schedule_distribution: ScheduleCount[];
    total_budget: number;
    total_contract_value: number;
    total_spent: number;
}
export interface FinancialSummaryOut {
    by_category: CategorySummary[];
    by_fund_source: FundSummary[];
    total_allocated: number;
    total_remaining: number;
    total_spent: number;
}
export interface FundSummary {
    allocated: number;
    fund_source: string;
    remaining: number;
    spent: number;
}
export interface HTTPValidationError {
    detail?: ValidationError[];
}
export interface HeatmapCell {
    allocated: number;
    category: string;
    fund_source: string;
    spent: number;
    utilization: number;
}
export interface Name {
    family_name?: string | null;
    given_name?: string | null;
}
export interface PhaseCount {
    count: number;
    phase: string;
}
export interface PlanningSummaryOut {
    by_program_type: ProgramTypeSummary[];
    priority_distribution: PriorityDistribution[];
    status_distribution: StatusDistribution[];
    total_estimated_cost: number;
    total_funded: number;
    total_programs: number;
}
export interface PriorityDistribution {
    count: number;
    priority: string;
}
export interface ProgramListOut {
    programs: ProgramOut[];
    total: number;
}
export interface ProgramOut {
    end_year: number;
    estimated_cost: number;
    funded_amount: number;
    priority: string;
    program_id: string;
    program_name: string;
    program_type: string;
    project_count: number;
    region: string;
    start_year: number;
    status: string;
}
export interface ProgramTypeSummary {
    program_count: number;
    program_type: string;
    total_estimated_cost: number;
    total_funded: number;
}
export interface ProjectListOut {
    projects: ProjectOut[];
    total: number;
}
export interface ProjectOut {
    budget: number;
    contract_value: number;
    description: string;
    design_approval: string;
    environmental_approval: string;
    funding_approval: string;
    latitude: number;
    longitude: number;
    percent_complete: number;
    permit_approval: string;
    phase: string;
    project_id: string;
    project_manager: string;
    project_name: string;
    region: string;
    risk_level: string;
    schedule_status: string;
    spent: number;
    start_date: string;
    target_end_date: string;
}
export interface RoadTypeSummary {
    avg_congestion: number;
    corridor_count: number;
    road_type: string;
    total_aadt: number;
}
export interface ScheduleCount {
    count: number;
    status: string;
}
export interface StatusDistribution {
    count: number;
    status: string;
}
export interface TrafficSummaryOut {
    avg_congestion_index: number;
    by_road_type: RoadTypeSummary[];
    congestion_distribution: CongestionDistribution[];
    total_corridors: number;
    total_incidents: number;
}
export interface User {
    active?: boolean | null;
    display_name?: string | null;
    emails?: ComplexValue[] | null;
    entitlements?: ComplexValue[] | null;
    external_id?: string | null;
    groups?: ComplexValue[] | null;
    id?: string | null;
    name?: Name | null;
    roles?: ComplexValue[] | null;
    schemas?: UserSchema[] | null;
    user_name?: string | null;
}
export const UserSchema = {
    "urn:ietf:params:scim:schemas:core:2.0:User": "urn:ietf:params:scim:schemas:core:2.0:User",
    "urn:ietf:params:scim:schemas:extension:workspace:2.0:User": "urn:ietf:params:scim:schemas:extension:workspace:2.0:User"
} as const;
export type UserSchema = typeof UserSchema[keyof typeof UserSchema];
export interface ValidationError {
    ctx?: Record<string, unknown>;
    input?: unknown;
    loc: (string | number)[];
    msg: string;
    type: string;
}
export interface VersionOut {
    version: string;
}
export interface ListAssetsParams {
    asset_type?: string | null;
    maintenance_status?: string | null;
}
export const listAssets = async (params?: ListAssetsParams, options?: RequestInit): Promise<{
    data: AssetListOut;
}> =>{
    const searchParams = new URLSearchParams();
    if (params?.asset_type != null) searchParams.set("asset_type", String(params?.asset_type));
    if (params?.maintenance_status != null) searchParams.set("maintenance_status", String(params?.maintenance_status));
    const queryString = searchParams.toString();
    const url = queryString ? `/api/assets?${queryString}` : "/api/assets";
    const res = await fetch(url, {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const listAssetsKey = (params?: ListAssetsParams)=>{
    return [
        "/api/assets",
        params
    ] as const;
};
export function useListAssets<TData = {
    data: AssetListOut;
}>(options?: {
    params?: ListAssetsParams;
    query?: Omit<UseQueryOptions<{
        data: AssetListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: listAssetsKey(options?.params),
        queryFn: ()=>listAssets(options?.params),
        ...options?.query
    });
}
export function useListAssetsSuspense<TData = {
    data: AssetListOut;
}>(options?: {
    params?: ListAssetsParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: AssetListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: listAssetsKey(options?.params),
        queryFn: ()=>listAssets(options?.params),
        ...options?.query
    });
}
export const getAssetSummary = async (options?: RequestInit): Promise<{
    data: AssetSummaryOut;
}> =>{
    const res = await fetch("/api/assets/summary", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getAssetSummaryKey = ()=>{
    return [
        "/api/assets/summary"
    ] as const;
};
export function useGetAssetSummary<TData = {
    data: AssetSummaryOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: AssetSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getAssetSummaryKey(),
        queryFn: ()=>getAssetSummary(),
        ...options?.query
    });
}
export function useGetAssetSummarySuspense<TData = {
    data: AssetSummaryOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: AssetSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getAssetSummaryKey(),
        queryFn: ()=>getAssetSummary(),
        ...options?.query
    });
}
export interface CurrentUserParams {
    "X-Forwarded-Host"?: string | null;
    "X-Forwarded-Preferred-Username"?: string | null;
    "X-Forwarded-User"?: string | null;
    "X-Forwarded-Email"?: string | null;
    "X-Request-Id"?: string | null;
    "X-Forwarded-Access-Token"?: string | null;
}
export const currentUser = async (params?: CurrentUserParams, options?: RequestInit): Promise<{
    data: User;
}> =>{
    const res = await fetch("/api/current-user", {
        ...options,
        method: "GET",
        headers: {
            ...(params?.["X-Forwarded-Host"] != null && {
                "X-Forwarded-Host": params["X-Forwarded-Host"]
            }),
            ...(params?.["X-Forwarded-Preferred-Username"] != null && {
                "X-Forwarded-Preferred-Username": params["X-Forwarded-Preferred-Username"]
            }),
            ...(params?.["X-Forwarded-User"] != null && {
                "X-Forwarded-User": params["X-Forwarded-User"]
            }),
            ...(params?.["X-Forwarded-Email"] != null && {
                "X-Forwarded-Email": params["X-Forwarded-Email"]
            }),
            ...(params?.["X-Request-Id"] != null && {
                "X-Request-Id": params["X-Request-Id"]
            }),
            ...(params?.["X-Forwarded-Access-Token"] != null && {
                "X-Forwarded-Access-Token": params["X-Forwarded-Access-Token"]
            }),
            ...options?.headers
        }
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const currentUserKey = (params?: CurrentUserParams)=>{
    return [
        "/api/current-user",
        params
    ] as const;
};
export function useCurrentUser<TData = {
    data: User;
}>(options?: {
    params?: CurrentUserParams;
    query?: Omit<UseQueryOptions<{
        data: User;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: currentUserKey(options?.params),
        queryFn: ()=>currentUser(options?.params),
        ...options?.query
    });
}
export function useCurrentUserSuspense<TData = {
    data: User;
}>(options?: {
    params?: CurrentUserParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: User;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: currentUserKey(options?.params),
        queryFn: ()=>currentUser(options?.params),
        ...options?.query
    });
}
export const getDashboardSummary = async (options?: RequestInit): Promise<{
    data: DashboardSummaryOut;
}> =>{
    const res = await fetch("/api/dashboard/summary", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getDashboardSummaryKey = ()=>{
    return [
        "/api/dashboard/summary"
    ] as const;
};
export function useGetDashboardSummary<TData = {
    data: DashboardSummaryOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: DashboardSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getDashboardSummaryKey(),
        queryFn: ()=>getDashboardSummary(),
        ...options?.query
    });
}
export function useGetDashboardSummarySuspense<TData = {
    data: DashboardSummaryOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: DashboardSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getDashboardSummaryKey(),
        queryFn: ()=>getDashboardSummary(),
        ...options?.query
    });
}
export const getFinancialHeatmap = async (options?: RequestInit): Promise<{
    data: BudgetHeatmapOut;
}> =>{
    const res = await fetch("/api/financials/heatmap", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getFinancialHeatmapKey = ()=>{
    return [
        "/api/financials/heatmap"
    ] as const;
};
export function useGetFinancialHeatmap<TData = {
    data: BudgetHeatmapOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: BudgetHeatmapOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getFinancialHeatmapKey(),
        queryFn: ()=>getFinancialHeatmap(),
        ...options?.query
    });
}
export function useGetFinancialHeatmapSuspense<TData = {
    data: BudgetHeatmapOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: BudgetHeatmapOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getFinancialHeatmapKey(),
        queryFn: ()=>getFinancialHeatmap(),
        ...options?.query
    });
}
export const getFinancialSummary = async (options?: RequestInit): Promise<{
    data: FinancialSummaryOut;
}> =>{
    const res = await fetch("/api/financials/summary", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getFinancialSummaryKey = ()=>{
    return [
        "/api/financials/summary"
    ] as const;
};
export function useGetFinancialSummary<TData = {
    data: FinancialSummaryOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: FinancialSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getFinancialSummaryKey(),
        queryFn: ()=>getFinancialSummary(),
        ...options?.query
    });
}
export function useGetFinancialSummarySuspense<TData = {
    data: FinancialSummaryOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: FinancialSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getFinancialSummaryKey(),
        queryFn: ()=>getFinancialSummary(),
        ...options?.query
    });
}
export interface ListProgramsParams {
    program_type?: string | null;
    priority?: string | null;
    status?: string | null;
}
export const listPrograms = async (params?: ListProgramsParams, options?: RequestInit): Promise<{
    data: ProgramListOut;
}> =>{
    const searchParams = new URLSearchParams();
    if (params?.program_type != null) searchParams.set("program_type", String(params?.program_type));
    if (params?.priority != null) searchParams.set("priority", String(params?.priority));
    if (params?.status != null) searchParams.set("status", String(params?.status));
    const queryString = searchParams.toString();
    const url = queryString ? `/api/planning/programs?${queryString}` : "/api/planning/programs";
    const res = await fetch(url, {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const listProgramsKey = (params?: ListProgramsParams)=>{
    return [
        "/api/planning/programs",
        params
    ] as const;
};
export function useListPrograms<TData = {
    data: ProgramListOut;
}>(options?: {
    params?: ListProgramsParams;
    query?: Omit<UseQueryOptions<{
        data: ProgramListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: listProgramsKey(options?.params),
        queryFn: ()=>listPrograms(options?.params),
        ...options?.query
    });
}
export function useListProgramsSuspense<TData = {
    data: ProgramListOut;
}>(options?: {
    params?: ListProgramsParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: ProgramListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: listProgramsKey(options?.params),
        queryFn: ()=>listPrograms(options?.params),
        ...options?.query
    });
}
export const getPlanningSummary = async (options?: RequestInit): Promise<{
    data: PlanningSummaryOut;
}> =>{
    const res = await fetch("/api/planning/summary", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getPlanningSummaryKey = ()=>{
    return [
        "/api/planning/summary"
    ] as const;
};
export function useGetPlanningSummary<TData = {
    data: PlanningSummaryOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: PlanningSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getPlanningSummaryKey(),
        queryFn: ()=>getPlanningSummary(),
        ...options?.query
    });
}
export function useGetPlanningSummarySuspense<TData = {
    data: PlanningSummaryOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: PlanningSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getPlanningSummaryKey(),
        queryFn: ()=>getPlanningSummary(),
        ...options?.query
    });
}
export interface ListProjectsParams {
    phase?: string | null;
    schedule_status?: string | null;
    region?: string | null;
}
export const listProjects = async (params?: ListProjectsParams, options?: RequestInit): Promise<{
    data: ProjectListOut;
}> =>{
    const searchParams = new URLSearchParams();
    if (params?.phase != null) searchParams.set("phase", String(params?.phase));
    if (params?.schedule_status != null) searchParams.set("schedule_status", String(params?.schedule_status));
    if (params?.region != null) searchParams.set("region", String(params?.region));
    const queryString = searchParams.toString();
    const url = queryString ? `/api/projects?${queryString}` : "/api/projects";
    const res = await fetch(url, {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const listProjectsKey = (params?: ListProjectsParams)=>{
    return [
        "/api/projects",
        params
    ] as const;
};
export function useListProjects<TData = {
    data: ProjectListOut;
}>(options?: {
    params?: ListProjectsParams;
    query?: Omit<UseQueryOptions<{
        data: ProjectListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: listProjectsKey(options?.params),
        queryFn: ()=>listProjects(options?.params),
        ...options?.query
    });
}
export function useListProjectsSuspense<TData = {
    data: ProjectListOut;
}>(options?: {
    params?: ListProjectsParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: ProjectListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: listProjectsKey(options?.params),
        queryFn: ()=>listProjects(options?.params),
        ...options?.query
    });
}
export interface GetProjectParams {
    project_id: string;
}
export const getProject = async (params: GetProjectParams, options?: RequestInit): Promise<{
    data: ProjectOut;
}> =>{
    const res = await fetch(`/api/projects/${params.project_id}`, {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getProjectKey = (params?: GetProjectParams)=>{
    return [
        "/api/projects/{project_id}",
        params
    ] as const;
};
export function useGetProject<TData = {
    data: ProjectOut;
}>(options: {
    params: GetProjectParams;
    query?: Omit<UseQueryOptions<{
        data: ProjectOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getProjectKey(options.params),
        queryFn: ()=>getProject(options.params),
        ...options?.query
    });
}
export function useGetProjectSuspense<TData = {
    data: ProjectOut;
}>(options: {
    params: GetProjectParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: ProjectOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getProjectKey(options.params),
        queryFn: ()=>getProject(options.params),
        ...options?.query
    });
}
export const listTrafficCameras = async (options?: RequestInit): Promise<{
    data: CameraListOut;
}> =>{
    const res = await fetch("/api/traffic/cameras", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const listTrafficCamerasKey = ()=>{
    return [
        "/api/traffic/cameras"
    ] as const;
};
export function useListTrafficCameras<TData = {
    data: CameraListOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: CameraListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: listTrafficCamerasKey(),
        queryFn: ()=>listTrafficCameras(),
        ...options?.query
    });
}
export function useListTrafficCamerasSuspense<TData = {
    data: CameraListOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: CameraListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: listTrafficCamerasKey(),
        queryFn: ()=>listTrafficCameras(),
        ...options?.query
    });
}
export interface ListTrafficCorridorsParams {
    road_type?: string | null;
    region?: string | null;
}
export const listTrafficCorridors = async (params?: ListTrafficCorridorsParams, options?: RequestInit): Promise<{
    data: CorridorListOut;
}> =>{
    const searchParams = new URLSearchParams();
    if (params?.road_type != null) searchParams.set("road_type", String(params?.road_type));
    if (params?.region != null) searchParams.set("region", String(params?.region));
    const queryString = searchParams.toString();
    const url = queryString ? `/api/traffic/corridors?${queryString}` : "/api/traffic/corridors";
    const res = await fetch(url, {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const listTrafficCorridorsKey = (params?: ListTrafficCorridorsParams)=>{
    return [
        "/api/traffic/corridors",
        params
    ] as const;
};
export function useListTrafficCorridors<TData = {
    data: CorridorListOut;
}>(options?: {
    params?: ListTrafficCorridorsParams;
    query?: Omit<UseQueryOptions<{
        data: CorridorListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: listTrafficCorridorsKey(options?.params),
        queryFn: ()=>listTrafficCorridors(options?.params),
        ...options?.query
    });
}
export function useListTrafficCorridorsSuspense<TData = {
    data: CorridorListOut;
}>(options?: {
    params?: ListTrafficCorridorsParams;
    query?: Omit<UseSuspenseQueryOptions<{
        data: CorridorListOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: listTrafficCorridorsKey(options?.params),
        queryFn: ()=>listTrafficCorridors(options?.params),
        ...options?.query
    });
}
export const getTrafficSummary = async (options?: RequestInit): Promise<{
    data: TrafficSummaryOut;
}> =>{
    const res = await fetch("/api/traffic/summary", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const getTrafficSummaryKey = ()=>{
    return [
        "/api/traffic/summary"
    ] as const;
};
export function useGetTrafficSummary<TData = {
    data: TrafficSummaryOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: TrafficSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: getTrafficSummaryKey(),
        queryFn: ()=>getTrafficSummary(),
        ...options?.query
    });
}
export function useGetTrafficSummarySuspense<TData = {
    data: TrafficSummaryOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: TrafficSummaryOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: getTrafficSummaryKey(),
        queryFn: ()=>getTrafficSummary(),
        ...options?.query
    });
}
export const version = async (options?: RequestInit): Promise<{
    data: VersionOut;
}> =>{
    const res = await fetch("/api/version", {
        ...options,
        method: "GET"
    });
    if (!res.ok) {
        const body = await res.text();
        let parsed: unknown;
        try {
            parsed = JSON.parse(body);
        } catch  {
            parsed = body;
        }
        throw new ApiError(res.status, res.statusText, parsed);
    }
    return {
        data: await res.json()
    };
};
export const versionKey = ()=>{
    return [
        "/api/version"
    ] as const;
};
export function useVersion<TData = {
    data: VersionOut;
}>(options?: {
    query?: Omit<UseQueryOptions<{
        data: VersionOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useQuery({
        queryKey: versionKey(),
        queryFn: ()=>version(),
        ...options?.query
    });
}
export function useVersionSuspense<TData = {
    data: VersionOut;
}>(options?: {
    query?: Omit<UseSuspenseQueryOptions<{
        data: VersionOut;
    }, ApiError, TData>, "queryKey" | "queryFn">;
}) {
    return useSuspenseQuery({
        queryKey: versionKey(),
        queryFn: ()=>version(),
        ...options?.query
    });
}
