
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Bug,
  Clock3,
  ArrowUpRight,
  Download,
  AlertTriangle,
  CheckCircle2,
  Activity,
  CircleDot,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  X,
  CalendarDays,
  Tag,
  Code2,
  Eye,
  SlidersHorizontal,
  RefreshCw,
  FileText,
} from "lucide-react";

import {
  getBugReports,
  type BugReportResponse,
  type NormalizedError,
} from "../services/api";
import {
  getDiagnosesForReport,
  type DiagnosisResponse,
} from "../services/diagnosisApi";

type Status = "Received" | "Analyzed" | "In review" | "Pending" | "Resolved";
type Severity = "Critical" | "High" | "Medium" | "Low";

interface BugRecord {
  id: string;
  title: string;
  description: string;
  type: string;
  status: Status;
  severity: Severity;
  date: string;
  timestamp: number;
  source: string;
  assignee: string;
  errorLogs: string | null;
  analysis: NormalizedError | null;
}

const statusStyles: Record<Status, string> = {
  Received: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Analyzed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "In review": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Pending: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  Resolved: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

const severityStyles: Record<Severity, string> = {
  Critical: "bg-red-500/10 text-red-400 border-red-500/20",
  High: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Low: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
};

function normalizeStatus(value: string): Status {
  const normalized = value?.toLowerCase();

  if (normalized === "analyzed") return "Analyzed";
  if (normalized === "in review") return "In review";
  if (normalized === "pending") return "Pending";
  if (normalized === "resolved") return "Resolved";

  return "Received";
}

function normalizeSeverity(value: string): Severity {
  const normalized = value?.toLowerCase();

  if (normalized === "critical") return "Critical";
  if (normalized === "high") return "High";
  if (normalized === "low") return "Low";

  return "Medium";
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function History() {
  const [records, setRecords] = useState<BugRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [severity, setSeverity] = useState("All");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const [view, setView] = useState<"table" | "list">("table");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<BugRecord | null>(null);
  const [selectedDiagnosis, setSelectedDiagnosis] =
    useState<DiagnosisResponse | null>(null);
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const pageSize = 5;

  // Fetch real reports from the backend
  const loadReports = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const reports: BugReportResponse[] = await getBugReports();

      const mappedRecords: BugRecord[] = reports.map((report) => {
        const timestamp = new Date(report.created_at).getTime();

        return {
          id: report.report_id,
          title: report.title,
          description: report.description,
          type: report.programming_language || "Unknown",
          status: normalizeStatus(report.status),
          severity: normalizeSeverity(report.severity),
          date: formatDate(report.created_at),
          timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
          source: report.programming_language || "Unknown",
          assignee: "Not assigned",
          errorLogs: report.error_logs ?? null,
          analysis: report.analysis ?? null,
        };
      });

      setRecords(mappedRecords);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load bug reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  // Open a report and retrieve its saved AI diagnosis (no AI rerun).
  const openReport = async (item: BugRecord) => {
    setSelected(item);
    setSelectedDiagnosis(null);
    setDiagnosisError("");
    setDiagnosisLoading(true);

    try {
      const history = await getDiagnosesForReport(item.id);
      if (history.length > 0) {
        setSelectedDiagnosis(history[0].result);
      }
    } catch (error) {
      setDiagnosisError(
        error instanceof Error
          ? error.message
          : "Unable to retrieve the saved AI diagnosis."
      );
    } finally {
      setDiagnosisLoading(false);
    }
  };

  // Search, filtering and sorting
  const filtered = useMemo(() => {
    let result = records.filter((item) => {
      const searchMatch = [
        item.id,
        item.title,
        item.type,
        item.source,
        item.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());

      const statusMatch = status === "All" || item.status === status;
      const severityMatch =
        severity === "All" || item.severity === severity;
      const categoryMatch =
        category === "All" || item.type === category;

      return (
        searchMatch &&
        statusMatch &&
        severityMatch &&
        categoryMatch
      );
    });

    if (sort === "Newest") {
      result = [...result].sort(
        (a, b) => b.timestamp - a.timestamp
      );
    } else if (sort === "Oldest") {
      result = [...result].sort(
        (a, b) => a.timestamp - b.timestamp
      );
    } else if (sort === "Severity") {
      const priority: Record<Severity, number> = {
        Critical: 4,
        High: 3,
        Medium: 2,
        Low: 1,
      };

      result = [...result].sort(
        (a, b) => priority[b.severity] - priority[a.severity]
      );
    }

    return result;
  }, [records, query, status, severity, category, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const counts = {
    total: records.length,
    analyzed: records.filter(
      (r) => r.status === "Analyzed"
    ).length,
    pending: records.filter(
      (r) => r.status === "Received" || r.status === "Pending"
    ).length,
    critical: records.filter(
      (r) => r.severity === "Critical"
    ).length,
  };

  const resetFilters = () => {
    setQuery("");
    setStatus("All");
    setSeverity("All");
    setCategory("All");
    setSort("Newest");
    setPage(1);
  };

  // Export actual database records
  const exportCSV = () => {
    const headers = [
      "Report ID",
      "Title",
      "Description",
      "Programming Language",
      "Status",
      "Severity",
      "Date",
    ];

    const rows = filtered.map((item) =>
      [
        item.id,
        item.title,
        item.description,
        item.type,
        item.status,
        item.severity,
        item.date,
      ]
        .map(
          (value) =>
            `"${String(value).replace(/"/g, '""')}"`
        )
        .join(",")
    );

    const csv = [
      headers.join(","),
      ...rows,
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "faultlens-bug-history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const StatCard = ({
    label,
    value,
    icon: Icon,
    color,
    background,
    subtitle,
  }: {
    label: string;
    value: number;
    icon: typeof Bug;
    color: string;
    background: string;
    subtitle: string;
  }) => (
    <div className="panel p-5 transition hover:-translate-y-1 hover:border-[#394664]">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${background} ${color}`}>
          <Icon size={20} />
        </div>
        <ArrowUpRight size={16} className="text-slate-600" />
      </div>

      <p className="mt-5 text-sm text-slate-400">{label}</p>

      <h3 className="mt-1 font-display text-3xl font-bold text-white">
        {value}
      </h3>

      <p className="mt-2 text-[11px] text-slate-500">
        {subtitle}
      </p>
    </div>
  );

  const renderBadges = (item: BugRecord) => (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${severityStyles[item.severity]}`}
      >
        {item.severity}
      </span>

      <span
        className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[item.status]}`}
      >
        {item.status}
      </span>
    </div>
  );

  return (
    <div className="page-content space-y-7 pb-12">
      {/* HEADER */}
      <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[2px] text-violet-400">
            <Activity size={14} />
            Workspace / Reports
          </div>

          <h1 className="font-display text-3xl font-bold text-white md:text-4xl">
            Analysis History
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
            Track submitted bug reports, review diagnosis progress and
            manage historical defect records from your database.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={resetFilters}
            className="flex items-center gap-2 rounded-xl border border-[#29334a] bg-[#111827] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-[#1a2335]"
          >
            <RefreshCw size={15} />
            Reset filters
          </button>

          <button
            onClick={loadReports}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#29334a] bg-[#111827] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-[#1a2335] disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </section>

      {/* ANALYTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total reports"
          value={counts.total}
          icon={Bug}
          color="text-violet-400"
          background="bg-violet-500/10"
          subtitle="All submitted records"
        />

        <StatCard
          label="Analyzed"
          value={counts.analyzed}
          icon={CheckCircle2}
          color="text-emerald-400"
          background="bg-emerald-500/10"
          subtitle="Diagnosis completed"
        />

        <StatCard
          label="Pending"
          value={counts.pending}
          icon={Clock3}
          color="text-amber-400"
          background="bg-amber-500/10"
          subtitle="Received or awaiting investigation"
        />

        <StatCard
          label="Critical issues"
          value={counts.critical}
          icon={AlertTriangle}
          color="text-red-400"
          background="bg-red-500/10"
          subtitle="Requires attention"
        />
      </section>

      {/* LOADING AND ERROR */}
      {loading && (
        <div className="panel py-16 text-center text-sm text-slate-400">
          <RefreshCw
            className="mx-auto mb-3 animate-spin"
            size={22}
          />
          Loading bug reports from the database...
        </div>
      )}

      {!loading && loadError && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <AlertTriangle
            className="mx-auto mb-3 text-red-400"
            size={24}
          />
          <p className="text-sm text-red-300">{loadError}</p>

          <button
            onClick={loadReports}
            className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            Retry loading
          </button>
        </div>
      )}

      {/* FILTERS AND REPORTS */}
      {!loading && !loadError && (
        <section className="panel space-y-4 p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Bug reports
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Search and filter your actual database records.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  showFilters
                    ? "border-violet-500/30 bg-violet-500/10 text-violet-300"
                    : "border-[#29334a] bg-[#0b1220] text-slate-300"
                }`}
              >
                <SlidersHorizontal size={15} />
                Filters
              </button>

              <div className="flex rounded-xl border border-[#29334a] bg-[#0b1220] p-1">
                <button
                  onClick={() => setView("table")}
                  title="Table view"
                  className={`rounded-lg p-2 ${
                    view === "table"
                      ? "bg-violet-500/20 text-violet-300"
                      : "text-slate-500 hover:text-white"
                  }`}
                >
                  <List size={17} />
                </button>

                <button
                  onClick={() => setView("list")}
                  title="Card view"
                  className={`rounded-lg p-2 ${
                    view === "list"
                      ? "bg-violet-500/20 text-violet-300"
                      : "text-slate-500 hover:text-white"
                  }`}
                >
                  <LayoutGrid size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* SEARCH */}
          <div className="relative">
            <Search
              size={17}
              className="absolute left-4 top-3.5 text-slate-500"
            />

            <input
              className="input-field pl-11"
              placeholder="Search by report ID, title, language or description..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* FILTER OPTIONS */}
          {showFilters && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#202a3d] pt-5 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="input-field"
                >
                  {[
                    "All",
                    "Received",
                    "Analyzed",
                    "In review",
                    "Pending",
                    "Resolved",
                  ].map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#111827]"
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Severity
                </label>

                <select
                  value={severity}
                  onChange={(e) => {
                    setSeverity(e.target.value);
                    setPage(1);
                  }}
                  className="input-field"
                >
                  {["All", "Critical", "High", "Medium", "Low"].map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                        className="bg-[#111827]"
                      >
                        {item}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Programming language
                </label>

                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="input-field"
                >
                  {[
                    "All",
                    ...Array.from(
                      new Set(records.map((item) => item.type))
                    ),
                  ].map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#111827]"
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Sort by
                </label>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="input-field"
                >
                  {["Newest", "Oldest", "Severity"].map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#111827]"
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* TABLE VIEW */}
          {view === "table" && (
            <div className="overflow-x-auto rounded-xl border border-[#202a3d]">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#111827]">
                  <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Issue</th>
                    <th className="px-4 py-4">Language</th>
                    <th className="px-4 py-4">Severity</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Reported</th>
                    <th className="px-4 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#202a3d]">
                  {paginated.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
                            <Bug size={17} />
                          </div>

                          <div>
                            <p className="max-w-[260px] truncate text-sm font-semibold text-slate-200">
                              {item.title}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              {item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-lg border border-[#29334a] bg-[#0b1220] px-2.5 py-1.5 text-xs text-slate-400">
                          {item.type}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {renderBadgesSeverity(item.severity)}
                      </td>

                      <td className="px-4 py-4">
                        {renderBadgesStatus(item.status)}
                      </td>

                      <td className="px-4 py-4">
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                          <CalendarDays size={13} />
                          {item.date}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={() => openReport(item)}
                          className="rounded-lg border border-[#29334a] bg-[#111827] p-2 text-slate-400 transition hover:border-violet-500/30 hover:text-violet-300"
                          title="View report details"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CARD VIEW */}
          {view === "list" && (
            <div className="grid gap-4 lg:grid-cols-2">
              {paginated.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#29334a] bg-[#0b1220] p-5 transition hover:border-violet-500/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400">
                        <Bug size={18} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.id}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight size={16} className="text-slate-600" />
                  </div>

                  <p className="my-4 text-xs leading-6 text-slate-400">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {renderBadges(item)}
                    <span className="rounded-full border border-[#29334a] px-2.5 py-1 text-[10px] text-slate-400">
                      {item.type}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#29334a] pt-4">
                    <span className="text-[11px] text-slate-500">
                      {item.date}
                    </span>

                    <button
                      onClick={() => openReport(item)}
                      className="flex items-center gap-2 text-xs font-semibold text-violet-400 hover:text-violet-300"
                    >
                      View details <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* EMPTY STATE */}
          {filtered.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#39445d] p-12 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-500/10 text-slate-400">
                <Search size={24} />
              </div>

              <h3 className="font-display font-semibold text-white">
                No reports found
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                {records.length === 0
                  ? "No bug reports have been submitted yet."
                  : "Try changing your search or filters."}
              </p>

              <button
                onClick={resetFilters}
                className="mt-5 text-xs font-semibold text-violet-400 hover:text-violet-300"
              >
                Clear all filters
              </button>
            </div>
          )}

          {/* PAGINATION */}
          {filtered.length > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-[#202a3d] pt-5 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-300">
                  {(currentPage - 1) * pageSize + 1}–
                  {Math.min(currentPage * pageSize, filtered.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-300">
                  {filtered.length}
                </span>{" "}
                reports
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setPage((p) => Math.max(1, p - 1))
                  }
                  className="rounded-lg border border-[#29334a] p-2 text-slate-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="px-3 text-xs text-slate-400">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-lg border border-[#29334a] p-2 text-slate-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* REPORT DETAILS MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => { setSelected(null); setSelectedDiagnosis(null); }}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#303c53] bg-[#101827] p-6 shadow-2xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-violet-400">
                  REPORT {selected.id}
                </span>

                <h2 className="mt-2 font-display text-xl font-bold text-white">
                  {selected.title}
                </h2>
              </div>

              <button
                onClick={() => { setSelected(null); setSelectedDiagnosis(null); }}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {renderBadges(selected)}
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Description
                </p>
                <p className="text-sm leading-7 text-slate-300">
                  {selected.description}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
                  <Tag size={17} className="mb-3 text-violet-400" />
                  <p className="text-xs text-slate-500">
                    Programming language
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {selected.type}
                  </p>
                </div>

                <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
                  <Code2 size={17} className="mb-3 text-blue-400" />
                  <p className="text-xs text-slate-500">Technology</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {selected.source}
                  </p>
                </div>

                <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
                  <Clock3 size={17} className="mb-3 text-cyan-400" />
                  <p className="text-xs text-slate-500">Reported date</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {selected.date}
                  </p>
                </div>

                <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
                  <FileText size={17} className="mb-3 text-emerald-400" />
                  <p className="text-xs text-slate-500">Assignment</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    {selected.assignee}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-violet-300">
                    <CircleDot size={16} />
                    <p className="text-sm font-semibold">
                      Persisted error analysis
                    </p>
                  </div>

                  {selected.analysis ? (
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                        selected.analysis.detected
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                          : "border-amber-500/20 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {selected.analysis.detected
                        ? "Error detected"
                        : "Error not identified"}
                    </span>
                  ) : (
                    <span className="rounded-full border border-slate-500/20 bg-slate-500/10 px-2.5 py-1 text-[10px] font-semibold text-slate-400">
                      No analysis saved
                    </span>
                  )}
                </div>

                {selected.analysis ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] text-slate-500">
                          Detected language
                        </p>
                        <p className="mt-1 text-sm font-semibold capitalize text-white">
                          {selected.analysis.language || "Unknown"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500">
                          Error type
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {selected.analysis.error_type || "Not identified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500">
                          Error category
                        </p>
                        <p className="mt-1 text-sm font-semibold capitalize text-white">
                          {selected.analysis.category || "Unknown"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500">
                          Source file
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-white">
                          {selected.analysis.file_name || "Not identified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500">
                          Line number
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {selected.analysis.line_number ?? "Not identified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] text-slate-500">
                          Parser used
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-white">
                          {selected.analysis.parser_name || "Unknown"}
                        </p>
                      </div>
                    </div>

                    {selected.analysis.message && (
                      <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                        <p className="text-[11px] font-semibold text-amber-300">
                          Parsed error message
                        </p>
                        <p className="mt-2 break-words text-xs leading-6 text-slate-300">
                          {selected.analysis.message}
                        </p>
                      </div>
                    )}

                    {selected.analysis.warnings?.length > 0 && (
                      <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                        <p className="mb-2 text-[11px] font-semibold text-amber-300">
                          Analysis warnings
                        </p>
                        <ul className="list-inside list-disc space-y-1 text-xs leading-5 text-slate-400">
                          {selected.analysis.warnings.map((warning, index) => (
                            <li key={`${index}-${warning}`}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selected.analysis.stack_trace && (
                      <details className="mt-4 rounded-lg border border-[#29334a] bg-[#0b1220] p-3">
                        <summary className="cursor-pointer text-xs font-semibold text-slate-300">
                          View parsed stack trace
                        </summary>
                        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-emerald-300">
                          {selected.analysis.stack_trace}
                        </pre>
                      </details>
                    )}

                    {selected.errorLogs && (
                      <details className="mt-3 rounded-lg border border-[#29334a] bg-[#0b1220] p-3">
                        <summary className="cursor-pointer text-xs font-semibold text-slate-300">
                          View original submitted logs
                        </summary>
                        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-slate-300">
                          {selected.errorLogs}
                        </pre>
                      </details>
                    )}

                    <p className="mt-4 text-[10px] leading-5 text-slate-500">
                      These analysis details were returned with this report
                      from the FaultLens backend. No new analysis is run when
                      you open this record.
                    </p>
                  </>
                ) : (
                  <p className="text-xs leading-6 text-slate-400">
                    No normalized analysis is stored for this report. Reports
                    submitted without error logs may not have an analysis
                    record.
                  </p>
                )}
              </div>
            </div>

            {/* Persisted multi-agent AI diagnosis */}
            <section className="mt-6 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-cyan-300">
                  <Activity size={16} />
                  <h3 className="text-sm font-semibold">Saved AI Diagnosis</h3>
                </div>
                <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
                  PostgreSQL history
                </span>
              </div>

              {diagnosisLoading ? (
                <p className="text-xs text-slate-400">Loading saved diagnosis...</p>
              ) : diagnosisError ? (
                <p className="text-xs leading-6 text-amber-300">{diagnosisError}</p>
              ) : selectedDiagnosis ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase text-violet-300">
                      {selectedDiagnosis.triage?.severity || "Unclassified"}
                    </span>
                    <span className="rounded-full border border-slate-500/20 bg-slate-500/10 px-3 py-1 text-xs font-semibold text-slate-300">
                      {selectedDiagnosis.triage?.priority || "No priority"}
                    </span>
                  </div>

                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">AI summary</p>
                    <p className="text-sm leading-6 text-slate-200">
                      {selectedDiagnosis.summary?.summary || "No summary was returned."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#29334a] bg-[#0b1220] p-3">
                      <p className="text-[11px] text-slate-500">Predicted category</p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {selectedDiagnosis.ml_prediction?.predicted_category || selectedDiagnosis.parser_findings?.category || "Unknown"}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Model: {selectedDiagnosis.ml_prediction?.model_name || "Not available"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#29334a] bg-[#0b1220] p-3">
                      <p className="text-[11px] text-slate-500">Assessment confidence</p>
                      <p className="mt-1 text-sm font-semibold capitalize text-white">
                        {selectedDiagnosis.triage?.assessment_confidence || "Unknown"}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Summary confidence: {selectedDiagnosis.summary?.confidence || "Unknown"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Business impact</p>
                    <p className="text-xs leading-6 text-slate-300">
                      {selectedDiagnosis.triage?.impact || selectedDiagnosis.summary?.potential_impact || "Not provided."}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Triage reasoning</p>
                    <p className="text-xs leading-6 text-slate-300">
                      {selectedDiagnosis.triage?.reasoning || "Not provided."}
                    </p>
                  </div>

                  <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                    <p className="mb-1 text-[11px] font-semibold text-emerald-300">Recommended action</p>
                    <p className="text-xs leading-6 text-slate-200">
                      {selectedDiagnosis.triage?.recommended_action || "No recommendation was returned."}
                    </p>
                  </div>

                  {selectedDiagnosis.summary?.key_observations?.length > 0 && (
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Key observations</p>
                      <ul className="list-inside list-disc space-y-1 text-xs leading-5 text-slate-300">
                        {selectedDiagnosis.summary.key_observations.map((item, index) => (
                          <li key={`${index}-${item}`}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedDiagnosis.triage?.matched_signals?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedDiagnosis.triage.matched_signals.map((signal, index) => (
                        <span key={`${index}-${signal}`} className="rounded-md border border-cyan-500/20 bg-cyan-500/5 px-2 py-1 text-[10px] text-cyan-200">
                          {signal}
                        </span>
                      ))}
                    </div>
                  )}

                  <details className="rounded-lg border border-[#29334a] bg-[#0b1220] p-3">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-300">
                      View complete saved diagnosis JSON
                    </summary>
                    <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words text-[10px] leading-5 text-slate-300">
                      {JSON.stringify(selectedDiagnosis, null, 2)}
                    </pre>
                  </details>
                </div>
              ) : (
                <p className="text-xs leading-6 text-slate-400">
                  No AI diagnosis has been saved for this incident. New reports with error logs will save their full diagnosis automatically.
                </p>
              )}
            </section>

            <button
              onClick={() => { setSelected(null); setSelectedDiagnosis(null); }}
              className="mt-7 w-full rounded-xl border border-[#303c53] bg-[#1a2335] py-3 text-sm font-semibold text-slate-200 transition hover:bg-[#253149]"
            >
              Close report
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-[11px] text-slate-600">
        FaultLens AI · Historical defect management · Live database records
      </p>
    </div>
  );
}

function renderBadgesSeverity(severity: Severity) {
  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${severityStyles[severity]}`}
    >
      {severity}
    </span>
  );
}

function renderBadgesStatus(status: Status) {
  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
