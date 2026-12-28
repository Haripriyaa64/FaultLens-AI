
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bug,
  CheckCircle2,
  Clock3,
  Database,
  FileSearch,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Terminal,
} from "lucide-react";

import {
  getBugReports,
  type BugReportResponse,
} from "../services/api";

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "resolved":
      return "bg-emerald-500/10 text-emerald-300";

    case "analyzed":
      return "bg-blue-500/10 text-blue-300";

    case "analyzing":
      return "bg-violet-500/10 text-violet-300";

    case "failed":
      return "bg-red-500/10 text-red-300";

    case "pending":
      return "bg-amber-500/10 text-amber-300";

    default:
      return "bg-slate-500/10 text-slate-300";
  }
}

function getSeverityStyle(severity: string) {
  switch (severity.toLowerCase()) {
    case "critical":
      return "text-red-400";

    case "high":
      return "text-orange-400";

    case "medium":
      return "text-amber-400";

    case "low":
      return "text-emerald-400";

    default:
      return "text-slate-400";
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRelativeTime(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

function Dashboard() {
  const [reports, setReports] = useState<BugReportResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadReports = useCallback(async (initialLoad = false) => {
    if (initialLoad) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const data = await getBugReports();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected response received from the backend.");
      }

      setReports(data);
      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve bug reports."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load and automatic refresh every 30 seconds.
  useEffect(() => {
    void loadReports(true);

    const interval = window.setInterval(() => {
      void loadReports(false);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [loadReports]);

  // Calculate real metrics from API response.
  const stats = useMemo(() => {
    const total = reports.length;

    const analyzed = reports.filter(
      (report) => report.analysis !== null && report.analysis !== undefined
    ).length;

    const resolved = reports.filter(
      (report) => report.status.toLowerCase() === "resolved"
    ).length;

    const pending = reports.filter((report) =>
      ["pending", "analyzing"].includes(report.status.toLowerCase())
    ).length;

    const failed = reports.filter(
      (report) => report.status.toLowerCase() === "failed"
    ).length;

    return {
      total,
      analyzed,
      resolved,
      pending,
      failed,
    };
  }, [reports]);

  // Actual severity distribution.
  const severityData = useMemo(() => {
    const levels = ["Critical", "High", "Medium", "Low"];

    return levels.map((level) => ({
      label: level,
      count: reports.filter(
        (report) => report.severity.toLowerCase() === level.toLowerCase()
      ).length,
      color: getSeverityStyle(level),
    }));
  }, [reports]);

  // Actual activity from the last seven days.
  const weeklyActivity = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));

      return {
        date,
        label: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        count: 0,
      };
    });

    reports.forEach((report) => {
      const created = new Date(report.created_at);

      if (Number.isNaN(created.getTime())) return;

      created.setHours(0, 0, 0, 0);

      const day = days.find(
        (item) => item.date.getTime() === created.getTime()
      );

      if (day) day.count += 1;
    });

    return days;
  }, [reports]);

  const maximumActivity = Math.max(
    1,
    ...weeklyActivity.map((day) => day.count)
  );

  // Latest reports first.
  const recentReports = useMemo(() => {
    return [...reports]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )
      .slice(0, 6);
  }, [reports]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();

    reports.forEach((report) => {
      const category = report.analysis?.category || "Not classified";

      counts.set(category, (counts.get(category) || 0) + 1);
    });

    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [reports]);

  const categoryMaximum = Math.max(
    1,
    ...categories.map((item) => item.count)
  );

  return (
    <div className="page-content space-y-9 pb-10">

      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl border border-[#30304d] bg-gradient-to-br from-[#211d3b] via-[#171d32] to-[#111827] px-6 py-8 md:px-10 md:py-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.08] px-3.5 py-2 text-xs font-medium text-violet-200">
            <Activity size={14} />
            Intelligent defect diagnosis

            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

            Live workspace data
          </div>

          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
            Debug with clarity.
            <br />
            <span className="text-violet-300">
              Fix with confidence.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
            Monitor your actual bug reports, analyze incident severity,
            track diagnosis activity and investigate historical defects
            from one intelligent debugging workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/analysis"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-400"
            >
              <Plus size={18} />
              Analyze a bug
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/history"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
            >
              View bug history
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-10 hidden text-violet-200/[0.10] lg:block">
          <Terminal size={170} strokeWidth={0.8} />
        </div>
      </section>

      {/* Live data status */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#293449] bg-[#111827] p-4">
        <div className="flex items-center gap-3">
          {error ? (
            <AlertCircle size={19} className="text-red-400" />
          ) : (
            <CheckCircle2 size={19} className="text-emerald-400" />
          )}

          <div>
            <p className="text-sm font-semibold text-white">
              {error ? "Backend connection issue" : "Backend data connection"}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {error
                ? error
                : lastUpdated
                  ? `Last updated: ${lastUpdated.toLocaleTimeString("en-IN")}`
                  : "Waiting for backend data..."}
            </p>
          </div>
        </div>

        <button
          onClick={() => void loadReports(false)}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-[#343e55] px-4 py-2.5 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </section>

      {/* Error state */}
      {error && (
        <section className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 text-red-400" size={20} />

            <div>
              <h3 className="font-semibold text-red-300">
                Unable to load live dashboard data
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {error}
              </p>

              <button
                onClick={() => void loadReports(false)}
                className="mt-4 text-sm font-semibold text-violet-300 hover:text-violet-200"
              >
                Try again →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Metrics */}
      <section>
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-300">
            Workspace overview
          </p>

          <h2 className="mt-2 font-display text-2xl font-semibold text-slate-100 md:text-3xl">
            Actual bug report statistics
          </h2>

          <p className="mt-1.5 text-sm text-slate-400">
            Calculated directly from saved bug reports.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total bug reports",
              value: stats.total,
              icon: Bug,
              color: "text-violet-300",
              bg: "bg-violet-400/10",
            },
            {
              label: "Reports with analysis",
              value: stats.analyzed,
              icon: Search,
              color: "text-blue-300",
              bg: "bg-blue-400/10",
            },
            {
              label: "Resolved reports",
              value: stats.resolved,
              icon: CheckCircle2,
              color: "text-emerald-300",
              bg: "bg-emerald-400/10",
            },
            {
              label: "Pending reports",
              value: stats.pending,
              icon: Clock3,
              color: "text-amber-300",
              bg: "bg-amber-400/10",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="panel rounded-2xl p-5 transition hover:border-[#46516b] md:p-6"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${color}`}>
                  <Icon size={21} />
                </div>

                <ArrowUpRight size={17} className="text-slate-600" />
              </div>

              <p className="mt-6 text-sm font-medium text-slate-400">
                {label}
              </p>

              <h3 className="mt-1 font-display text-3xl font-semibold text-white md:text-4xl">
                {loading ? "..." : value.toLocaleString("en-IN")}
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                {loading ? "Loading reports" : "From backend records"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Additional status metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-red-400" size={21} />

            <div>
              <p className="text-sm text-slate-400">
                Failed reports
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {loading ? "..." : stats.failed}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center gap-3">
            <Database className="text-cyan-400" size={21} />

            <div>
              <p className="text-sm text-slate-400">
                Reports without parsed analysis
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {loading ? "..." : stats.total - stats.analyzed}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        {/* Weekly activity */}
        <div className="panel rounded-2xl p-6 xl:col-span-3 md:p-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
              Actual report activity
            </p>

            <h2 className="mt-2 text-xl font-semibold text-white">
              Bug submissions
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Reports created during the last seven days.
            </p>
          </div>

          <div className="mt-9">
            <div className="flex h-48 items-end gap-3 border-b border-[#303a50] pb-3">
              {weeklyActivity.map(({ label, count }) => (
                <div
                  key={label}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-3"
                >
                  <div className="relative flex h-full w-full items-end">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-violet-700/80 to-violet-300 transition-all group-hover:from-violet-500"
                      style={{
                        height: `${count === 0 ? 2 : (count / maximumActivity) * 100}%`,
                        minHeight: "3px",
                      }}
                      title={`${count} reports`}
                    />
                  </div>

                  <span className="text-xs text-slate-500">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Each bar represents the number of reports created on that day.
          </p>
        </div>

        {/* Severity distribution */}
        <div className="panel rounded-2xl p-6 xl:col-span-2 md:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
            Incident classification
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Severity distribution
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Actual severity values from saved reports.
          </p>

          <div className="mt-8 space-y-5">
            {severityData.map(({ label, count, color }) => {
              const percentage =
                stats.total > 0 ? (count / stats.total) * 100 : 0;

              return (
                <div key={label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`text-sm font-medium ${color}`}>
                      {label}
                    </span>

                    <span className="text-sm font-semibold text-white">
                      {loading ? "..." : count}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${color.replace("text-", "bg-")}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Error categories */}
      <section className="panel rounded-2xl p-6 md:p-7">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
            Parser classification
          </p>

          <h2 className="mt-2 text-xl font-semibold text-white">
            Error category breakdown
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Categories extracted from available parsed error information.
          </p>
        </div>

        {categories.length > 0 ? (
          <div className="space-y-4">
            {categories.map(({ label, count }) => (
              <div key={label}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="text-sm text-slate-300">
                    {label}
                  </span>

                  <span className="text-sm font-semibold text-white">
                    {count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-600 to-blue-400"
                    style={{
                      width: `${(count / categoryMaximum) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No parsed categories are available yet.
          </p>
        )}
      </section>

      {/* Recent reports */}
      <section className="panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#293449] px-6 py-6 md:px-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-300">
              Workspace activity
            </p>

            <h2 className="mt-2 text-xl font-semibold text-white">
              Recent bug reports
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Latest reports retrieved from your backend.
            </p>
          </div>

          <Link
            to="/history"
            className="inline-flex items-center gap-2 rounded-lg border border-[#343e55] px-3.5 py-2.5 text-xs font-semibold text-violet-300 transition hover:bg-violet-400/5"
          >
            View all reports
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">
            Loading recent reports...
          </div>
        ) : recentReports.length > 0 ? (
          <div className="divide-y divide-[#293449]">
            {recentReports.map((report) => (
              <div
                key={report.report_id}
                className="flex flex-col gap-4 px-6 py-5 transition hover:bg-white/[0.025] md:flex-row md:items-center md:justify-between md:px-7"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-400/[0.07] text-violet-300">
                    <FileSearch size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-100 md:text-base">
                      {report.title}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-violet-300">
                        {report.report_id}
                      </span>

                      <span>·</span>

                      <span>
                        {report.programming_language || "Unknown language"}
                      </span>

                      <span>·</span>

                      <span className={getSeverityStyle(report.severity)}>
                        {report.severity || "Unknown severity"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {report.analysis?.category || "Not classified"}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 pl-[60px] md:pl-0">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(report.status)}`}
                  >
                    {report.status}
                  </span>

                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock3 size={13} />
                    {getRelativeTime(report.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <Bug size={38} className="mx-auto mb-4 text-slate-600" />

            <h3 className="font-semibold text-white">
              No bug reports yet
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Your real bug reports will appear here after submission.
            </p>

            <Link
              to="/analysis"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Create your first report
              <ArrowRight size={15} />
            </Link>
          </div>
        )}

        <div className="border-t border-[#293449] px-6 py-4 md:px-7">
          <Link
            to="/history"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-violet-300"
          >
            Explore complete bug history
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Quick action */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#303a50] bg-[#171f30]/70 p-6 md:flex-row md:items-center md:justify-between md:p-7">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
            <Terminal size={21} />
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-100 md:text-lg">
              Found a new error?
            </h3>

            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-400">
              Submit the error message or stack trace to start a new investigation.
            </p>
          </div>
        </div>

        <Link
          to="/analysis"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
        >
          Create bug report
          <ArrowRight size={16} />
        </Link>
      </section>

      <p className="text-center text-xs leading-5 text-slate-600">
        FaultLens AI · Dashboard metrics are calculated from backend bug reports.
        Refresh interval: 30 seconds.
      </p>
    </div>
  );
}

export default Dashboard;
