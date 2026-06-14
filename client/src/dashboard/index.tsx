/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { format, parseISO, subDays, isAfter } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { useResumesQuery, type Resume } from "@/api/services/resume.s";
import {
  useApplicationsQuery,
  type Application,
} from "@/api/services/applications.s";
import { useCoverLettersQuery } from "@/api/services/cl.s";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  FileText,
  Briefcase,
  Mic2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronRight,
  Plus,
  Mail,
  Sparkles,
  Globe,
  Lock,
} from "lucide-react";
import { useCurrentProfile } from "@/hooks/useCurrentProfile";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function greeting(name?: string) {
  const h = new Date().getHours();
  const salutation =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${salutation}${name ? `, ${name.split(" ")[0]}` : ""}`;
}

function formatDate(raw: string) {
  try {
    return format(parseISO(raw), "MMM d");
  } catch {
    return "—";
  }
}

// Build last-N-days time series for applications
function buildTimeSeries(applications: Application[], days = 14) {
  const buckets: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = format(subDays(new Date(), i), "MMM d");
    buckets[d] = 0;
  }
  const cutoff = subDays(new Date(), days);
  applications.forEach((a) => {
    try {
      const d = parseISO(a.applied_at ?? a.created_at);
      if (isAfter(d, cutoff)) {
        const key = format(d, "MMM d");
        if (key in buckets) buckets[key]++;
      }
    } catch {
      /* skip */
    }
  });
  return Object.entries(buckets).map(([date, count]) => ({ date, count }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Status config (mirrors Applications page)
// ─────────────────────────────────────────────────────────────────────────────
const STATUS_META: Record<
  string,
  { label: string; color: string; dot: string }
> = {
  DRAFT: { label: "Draft", color: "#94a3b8", dot: "bg-slate-400" },
  APPLIED: { label: "Applied", color: "#3b82f6", dot: "bg-blue-500" },
  REVIEWING: { label: "Reviewing", color: "#8b5cf6", dot: "bg-violet-500" },
  INTERVIEW: { label: "Interview", color: "#f59e0b", dot: "bg-amber-500" },
  OFFER: { label: "Offer", color: "#10b981", dot: "bg-emerald-500" },
  REJECTED: { label: "Rejected", color: "#f87171", dot: "bg-red-400" },
};

const STATUS_ORDER = [
  "DRAFT",
  "APPLIED",
  "REVIEWING",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
];

// ─────────────────────────────────────────────────────────────────────────────
// Animated wave sparkline — CSS-only, runs on stat cards
// ─────────────────────────────────────────────────────────────────────────────
function WaveSparkline({ color, seed = 0 }: { color: string; seed?: number }) {
  // Generate a simple polyline path deterministically from seed
  const W = 80;
  const H = 28;
  const pts = Array.from({ length: 9 }, (_, i) => {
    const x = (i / 8) * W;
    const y =
      H * 0.3 +
      Math.sin(i * 0.9 + seed) * H * 0.3 +
      Math.cos(i * 1.7 + seed * 0.5) * H * 0.15;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const polyline = pts.join(" ");
  const lastPt = pts[pts.length - 1].split(",");
  const fillPath =
    `M0,${H} L${polyline.replace(/(\d+\.?\d*),/g, "$1,")} L${lastPt[0]},${H} Z`.replace(
      "M0,28 L",
      `M0,${H} L`,
    );

  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{ overflow: "visible" }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`wg-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
        <style>{`
          @keyframes wave-shift-${seed} {
            0%   { transform: translateX(0); }
            100% { transform: translateX(-${W * 0.12}px); }
          }
          .wave-g-${seed} {
            animation: wave-shift-${seed} 3s ease-in-out infinite alternate;
          }
          @media (prefers-reduced-motion: reduce) {
            .wave-g-${seed} { animation: none; }
          }
        `}</style>
      </defs>
      <g className={`wave-g-${seed}`}>
        <path d={fillPath} fill={`url(#wg-${seed})`} />
        <polyline
          points={polyline}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* End dot */}
        <circle
          cx={parseFloat(lastPt[0])}
          cy={parseFloat(lastPt[1])}
          r="2.5"
          fill={color}
        />
      </g>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────────────────────
type StatCardProps = {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string; // hex
  seed: number;
  trend?: number | null; // % vs last period, null = no data
  href: string;
  loading?: boolean;
};

function StatCard({
  label,
  value,
  icon,
  color,
  seed,
  trend,
  href,
  loading,
}: StatCardProps) {
  const TrendIcon =
    trend == null
      ? null
      : trend > 0
        ? TrendingUp
        : trend < 0
          ? TrendingDown
          : Minus;

  return (
    <Link to={href} className="block group">
      <div className="rounded-xl border border-border bg-card p-4 transition-all duration-150 hover:border-primary/30 hover:shadow-sm hover:shadow-primary/5">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-7 w-12" />
            <Skeleton className="h-6 w-full" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="h-7 w-7 rounded-md flex items-center justify-center"
                  style={{ background: `${color}18` }}
                >
                  <span style={{ color }}>{icon}</span>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {label}
                </span>
              </div>
              {TrendIcon && trend != null && (
                <span
                  className={cn(
                    "flex items-center gap-0.5 text-[10px] font-semibold",
                    trend > 0
                      ? "text-emerald-600"
                      : trend < 0
                        ? "text-red-500"
                        : "text-muted-foreground",
                  )}
                >
                  <TrendIcon size={10} />
                  {Math.abs(trend)}%
                </span>
              )}
            </div>
            <p
              className="text-2xl font-bold tracking-tight tabular-nums"
              style={{ color }}
            >
              {value}
            </p>
            <div className="mt-3">
              <WaveSparkline color={color} seed={seed} />
            </div>
          </>
        )}
      </div>
    </Link>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Custom tooltip for area chart
// ─────────────────────────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-background px-3 py-2 shadow-md text-xs">
      <p className="font-medium text-foreground">{label}</p>
      <p className="text-primary mt-0.5">
        {payload[0].value} application{payload[0].value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Applications area chart
// ─────────────────────────────────────────────────────────────────────────────
function ApplicationsChart({
  data,
  loading,
}: {
  data: any[];
  loading: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold">Applications over time</p>
          <p className="text-xs text-muted-foreground mt-0.5">Last 14 days</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1 text-muted-foreground"
          asChild
        >
          <Link to="/dashboard/applications">
            View all <ChevronRight size={12} />
          </Link>
        </Button>
      </div>

      {loading ? (
        <Skeleton className="h-45 w-full rounded-lg" />
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart
            data={data}
            margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
          >
            <defs>
              <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="oklch(0.59 0.245 292)"
                  stopOpacity={0.25}
                />
                <stop
                  offset="95%"
                  stopColor="oklch(0.59 0.245 292)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              interval={2}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="oklch(0.59 0.245 292)"
              strokeWidth={2}
              fill="url(#appGrad)"
              animationDuration={900}
              animationEasing="ease-out"
              dot={false}
              activeDot={{
                r: 4,
                fill: "oklch(0.59 0.245 292)",
                strokeWidth: 0,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Application funnel / donut
// ─────────────────────────────────────────────────────────────────────────────
function ApplicationFunnel({
  applications,
  loading,
}: {
  applications: Application[];
  loading: boolean;
}) {
  const breakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    STATUS_ORDER.forEach((s) => {
      counts[s] = 0;
    });
    applications.forEach((a) => {
      if (a.status in counts) counts[a.status]++;
    });
    return STATUS_ORDER.map((s) => ({
      id: s,
      label: STATUS_META[s].label,
      color: STATUS_META[s].color,
      dot: STATUS_META[s].dot,
      count: counts[s],
    })).filter((d) => d.count > 0);
  }, [applications]);

  const total = applications.length;

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-semibold">Pipeline breakdown</p>
          <p className="text-xs text-muted-foreground mt-0.5">All time</p>
        </div>
        {total > 0 && (
          <span className="text-xs text-muted-foreground">{total} total</span>
        )}
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-6 w-full rounded" />
          ))}
        </div>
      ) : total === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-xs text-muted-foreground">No applications yet</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 text-xs h-7 gap-1"
            asChild
          >
            <Link to="/dashboard/applications">
              <Plus size={11} /> Add one
            </Link>
          </Button>
        </div>
      ) : (
        <div className="flex gap-4 items-center">
          {/* Mini donut */}
          <div className="shrink-0">
            <PieChart width={80} height={80}>
              <Pie
                data={breakdown}
                cx={36}
                cy={36}
                innerRadius={22}
                outerRadius={36}
                dataKey="count"
                strokeWidth={0}
                animationDuration={700}
              >
                {breakdown.map((d) => (
                  <Cell key={d.id} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </div>

          {/* Legend rows */}
          <div className="flex-1 space-y-2">
            {breakdown.map((d) => (
              <div key={d.id} className="flex items-center gap-2">
                <span
                  className={cn("h-1.5 w-1.5 rounded-full shrink-0", d.dot)}
                />
                <span className="text-xs text-muted-foreground flex-1">
                  {d.label}
                </span>
                <span className="text-xs font-semibold tabular-nums">
                  {d.count}
                </span>
                <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(d.count / total) * 100}%`,
                      background: d.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recent applications table
// ─────────────────────────────────────────────────────────────────────────────
function RecentApplications({
  applications,
  loading,
}: {
  applications: Application[];
  loading: boolean;
}) {
  const recent = useMemo(
    () =>
      [...applications]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        )
        .slice(0, 6),
    [applications],
  );

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <p className="text-sm font-semibold">Recent applications</p>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1 text-muted-foreground"
          asChild
        >
          <Link to="/dashboard/applications">
            See all <ChevronRight size={12} />
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="p-5 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center px-5">
          <Briefcase size={20} className="text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">
            No applications yet.{" "}
            <Link
              to="/dashboard/applications"
              className="text-primary hover:underline"
            >
              Add your first one.
            </Link>
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {recent.map((app) => {
            const meta = STATUS_META[app.status] ?? STATUS_META.DRAFT;
            return (
              <Link
                key={app.id}
                to="/dashboard/applications"
                className="flex items-center gap-3 px-5 py-3 hover:bg-muted/40 transition-colors group"
              >
                {/* Company avatar */}
                <div className="h-8 w-8 rounded-lg bg-primary/8 flex items-center justify-center shrink-0 text-[11px] font-bold text-primary">
                  {app.company?.slice(0, 2).toUpperCase() ?? "??"}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate leading-tight">
                    {app.role}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {app.company}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-muted-foreground hidden sm:block">
                    {formatDate(app.applied_at ?? app.created_at)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border",
                      app.status === "OFFER" &&
                        "bg-emerald-50 text-emerald-700 border-emerald-200",
                      app.status === "INTERVIEW" &&
                        "bg-amber-50 text-amber-700 border-amber-200",
                      app.status === "REVIEWING" &&
                        "bg-violet-50 text-violet-700 border-violet-200",
                      app.status === "APPLIED" &&
                        "bg-blue-50 text-blue-700 border-blue-200",
                      app.status === "REJECTED" &&
                        "bg-red-50 text-red-600 border-red-200",
                      app.status === "DRAFT" &&
                        "bg-slate-50 text-slate-600 border-slate-200",
                    )}
                  >
                    <span className={cn("h-1 w-1 rounded-full", meta.dot)} />
                    {meta.label}
                  </span>
                  <ChevronRight
                    size={12}
                    className="text-muted-foreground/40 group-hover:text-muted-foreground transition-colors"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recent resumes strip
// ─────────────────────────────────────────────────────────────────────────────
function RecentResumes({
  resumes,
  loading,
}: {
  resumes: Resume[];
  loading: boolean;
}) {
  const recent = useMemo(
    () =>
      [...resumes]
        .sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
        )
        .slice(0, 3),
    [resumes],
  );

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <p className="text-sm font-semibold">Recent resumes</p>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs gap-1 text-muted-foreground"
          asChild
        >
          <Link to="/dashboard/resumes">
            All resumes <ChevronRight size={12} />
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center px-5">
          <FileText size={18} className="text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground mb-3">No resumes yet.</p>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            asChild
          >
            <Link to="/dashboard/r/builder">
              <Plus size={11} /> Build one
            </Link>
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {recent.map((r) => (
            <Link
              key={r.id}
              to={`/dashboard/r/${r.id}`}
              className="flex items-center gap-3 px-5 py-3 hover:bg-muted/40 transition-colors group"
            >
              <div className="h-8 w-8 rounded-lg bg-primary/8 flex items-center justify-center shrink-0">
                <FileText size={14} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{r.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {r.headline || "No headline"}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {r.visibility === "PUBLIC" ? (
                  <Globe size={11} className="text-primary" />
                ) : (
                  <Lock size={11} className="text-muted-foreground" />
                )}
                <ChevronRight
                  size={12}
                  className="text-muted-foreground/40 group-hover:text-muted-foreground transition-colors"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Quick actions
// ─────────────────────────────────────────────────────────────────────────────
function QuickActions() {
  const actions = [
    {
      icon: <FileText size={15} />,
      label: "New resume",
      href: "/dashboard/r/builder",
      color: "oklch(0.59 0.245 292)",
    },
    {
      icon: <Mail size={15} />,
      label: "New cover letter",
      href: "/dashboard/r/cover-letters/new",
      color: "oklch(0.78 0.164 170)",
    },
    {
      icon: <Briefcase size={15} />,
      label: "Add application",
      href: "/dashboard/applications",
      color: "oklch(0.71 0.19 48)",
    },
    {
      icon: <Sparkles size={15} />,
      label: "Edit profile",
      href: "/dashboard/profile",
      color: "oklch(0.59 0.245 292)",
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <p className="text-sm font-semibold">Quick actions</p>
      </div>
      <div className="p-3 grid grid-cols-2 gap-2">
        {actions.map((a) => (
          <Link
            key={a.href}
            to={a.href}
            className="flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground hover:border-primary/30 hover:bg-muted/30 transition-all group"
          >
            <span style={{ color: a.color }}>{a.icon}</span>
            <span className="truncate">{a.label}</span>
            <ArrowRight
              size={10}
              className="ml-auto text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export function Dash() {
  const { profileId, isLoading: pLoading, profile } = useCurrentProfile();
  const { data: resumes = [], isLoading: rLoading } = useResumesQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const { data: applications = [], isLoading: aLoading } = useApplicationsQuery(
    { enabled: !!profileId },
    { profileId },
  );
  const { data: coverLetters = [], isLoading: cLoading } = useCoverLettersQuery(
    { enabled: !!profileId },
    { profileId },
  );

  const anyLoading = pLoading || rLoading || aLoading || cLoading;

  const interviews = useMemo(
    () => applications.filter((a) => a.status === "INTERVIEW").length,
    [applications],
  );

  const timeSeries = useMemo(
    () => buildTimeSeries(applications),
    [applications],
  );

  const displayName = profile
    ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim()
    : undefined;

  // Rough "resume views" — from analytics if available, else stub
  // (wire to your useAnalyticsQuery when ready)
  // const resumeViews = 0;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 space-y-6">
      {/* ── Greeting ── */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {anyLoading ? (
              <Skeleton className="h-8 w-56 inline-block" />
            ) : (
              greeting(displayName) + " 👋"
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {format(new Date(), "EEEE, MMMM d")} · here's your career snapshot
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="shrink-0 hidden sm:flex gap-1.5"
          asChild
        >
          <Link to="/dashboard/applications">
            <Plus size={13} /> Add application
          </Link>
        </Button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Resumes"
          value={resumes.length}
          icon={<FileText size={14} />}
          color="oklch(0.59 0.245 292)"
          seed={1}
          trend={resumes.length > 0 ? 12 : null}
          href="/dashboard/resumes"
          loading={rLoading}
        />
        <StatCard
          label="Applications"
          value={applications.length}
          icon={<Briefcase size={14} />}
          color="oklch(0.78 0.164 170)"
          seed={2}
          trend={applications.length > 0 ? 8 : null}
          href="/dashboard/applications"
          loading={aLoading}
        />
        <StatCard
          label="Interviews"
          value={interviews}
          icon={<Mic2 size={14} />}
          color="oklch(0.71 0.19 48)"
          seed={3}
          trend={interviews > 0 ? 5 : null}
          href="/dashboard/applications"
          loading={aLoading}
        />
        <StatCard
          label="Cover letters"
          value={coverLetters.length}
          icon={<Mail size={14} />}
          color="oklch(0.64 0.21 25)"
          seed={4}
          trend={coverLetters.length > 0 ? 3 : null}
          href="/dashboard/cover-letters"
          loading={cLoading}
        />
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
        <ApplicationsChart data={timeSeries} loading={aLoading} />
        <ApplicationFunnel applications={applications} loading={aLoading} />
      </div>

      {/* ── Recent applications ── */}
      <RecentApplications applications={applications} loading={aLoading} />

      {/* ── Bottom row: resumes + quick actions ── */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-4">
        <RecentResumes resumes={resumes} loading={rLoading} />
        <QuickActions />
      </div>
    </div>
  );
}
