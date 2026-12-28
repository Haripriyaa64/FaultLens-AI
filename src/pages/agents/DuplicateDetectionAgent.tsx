
import {
  CopyCheck,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileCode2,
  Database,
  Target,
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDiagnosis } from "../../context/DiagnosisContext";

function formatSimilarity(score: number) {
  return `${(score * 100).toFixed(1)}%`;
}

function getMatchStyle(matchType: string) {
  switch (matchType) {
    case "strong_candidate":
      return {
        label: "Strong Match",
        className: "border-red-500/20 bg-red-500/10 text-red-400",
        icon: AlertTriangle,
      };

    case "possible_match":
      return {
        label: "Possible Match",
        className: "border-amber-500/20 bg-amber-500/10 text-amber-400",
        icon: Info,
      };

    default:
      return {
        label: "Related Issue",
        className: "border-blue-500/20 bg-blue-500/10 text-blue-400",
        icon: CopyCheck,
      };
  }
}

export default function DuplicateDetectionAgent() {
  const { result } = useDiagnosis();
  const navigate = useNavigate();

  const [expandedBug, setExpandedBug] = useState<string | null>(null);

  const duplicateData = result?.duplicate_detection;
  const matches = duplicateData?.matches ?? [];
  const historicalDefects = result?.historical_defects ?? [];

  const hasDiagnosis = Boolean(result);
  const duplicatesFound = duplicateData?.duplicates_found ?? false;
  const totalMatches = duplicateData?.total_matches ?? matches.length;

  const strongMatches = matches.filter(
    (match) => match.match_type === "strong_candidate"
  ).length;

  const possibleMatches = matches.filter(
    (match) => match.match_type === "possible_match"
  ).length;

  const toggleExpanded = (bugKey: string) => {
    setExpandedBug((current) => current === bugKey ? null : bugKey);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-violet-400">
            <CopyCheck size={17} />
            <span>AI AGENT / DUPLICATE DETECTION</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Duplicate Detection Agent
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Discover similar historical defects using semantic similarity
            and retrieve their previous root causes and resolutions.
          </p>
        </div>

        <button
          onClick={() => navigate("/analysis")}
          className="flex items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20"
        >
          <RefreshCw size={16} />
          Analyze Another Bug
        </button>
      </div>

      {/* Empty State */}
      {!hasDiagnosis && (
        <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
            <Search size={30} className="text-violet-400" />
          </div>

          <h2 className="text-xl font-semibold text-white">
            No diagnosis available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            Submit an error log first. FaultLens will compare it against
            resolved historical defects and display matching issues here.
          </p>

          <button
            onClick={() => navigate("/analysis")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Start Bug Analysis
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Diagnosis Results */}
      {hasDiagnosis && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Total Matches</p>
                <Database size={19} className="text-violet-400" />
              </div>

              <p className="mt-4 text-3xl font-bold text-white">
                {totalMatches}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Historical defects retrieved
              </p>
            </div>

            <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Strong Matches</p>
                <AlertTriangle size={19} className="text-red-400" />
              </div>

              <p className="mt-4 text-3xl font-bold text-red-400">
                {strongMatches}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Similarity score ≥ 85%
              </p>
            </div>

            <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Possible Matches</p>
                <Target size={19} className="text-amber-400" />
              </div>

              <p className="mt-4 text-3xl font-bold text-amber-400">
                {possibleMatches}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Similarity score ≥ 60%
              </p>
            </div>

            <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">Detection Status</p>
                {duplicatesFound ? (
                  <AlertTriangle size={19} className="text-amber-400" />
                ) : (
                  <CheckCircle2 size={19} className="text-emerald-400" />
                )}
              </div>

              <p className={`mt-4 text-xl font-bold ${
                duplicatesFound ? "text-amber-400" : "text-emerald-400"
              }`}>
                {duplicatesFound ? "Matches Found" : "No Matches"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Based on retrieved records
              </p>
            </div>
          </div>

          {/* Detection Information */}
          <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-violet-500/10 p-2">
                <Search size={20} className="text-violet-400" />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Semantic Defect Analysis
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  The agent compares the current error against resolved
                  historical defects using vector similarity. Similarity
                  scores indicate semantic closeness, not the probability
                  that two bugs are identical.
                </p>

                {duplicateData?.search_status && (
                  <p className="mt-2 text-xs text-slate-500">
                    Search status: {duplicateData.search_status}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Matches */}
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Similar Historical Defects
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Retrieved matches and their previous resolutions
                </p>
              </div>

              <span className="rounded-lg border border-[#293449] bg-[#111a2b] px-3 py-1.5 text-xs text-slate-300">
                {matches.length} Results
              </span>
            </div>

            {matches.length === 0 && (
              <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-10 text-center">
                <CheckCircle2
                  size={32}
                  className="mx-auto text-emerald-400"
                />

                <h3 className="mt-4 font-semibold text-white">
                  No similar defects retrieved
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  The search did not return any matching historical defects.
                  This does not guarantee that the issue is unique.
                </p>
              </div>
            )}

            {matches.map((match) => {
              const style = getMatchStyle(match.match_type);
              const MatchIcon = style.icon;
              const isExpanded = expandedBug === match.bug_key;

              return (
                <div
                  key={match.bug_key}
                  className="overflow-hidden rounded-2xl border border-[#202a3d] bg-[#0d1422] transition hover:border-violet-500/30"
                >
                  <div className="p-5">

                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10">
                          <FileCode2
                            size={23}
                            className="text-violet-400"
                          />
                        </div>

                        <div>
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#1a263b] px-2 py-1 font-mono text-xs text-violet-300">
                              {match.bug_key}
                            </span>

                            <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium ${style.className}`}>
                              <MatchIcon size={13} />
                              {style.label}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-white">
                            {match.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                            <span>
                              Language: {match.programming_language || "Unknown"}
                            </span>

                            <span>
                              Error: {match.error_type || "Unknown"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="min-w-36 rounded-xl border border-[#293449] bg-[#111a2b] p-3">
                        <p className="text-xs text-slate-400">
                          Similarity Score
                        </p>

                        <p className="mt-1 text-2xl font-bold text-violet-300">
                          {formatSimilarity(match.similarity_score)}
                        </p>

                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-700">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, match.similarity_score * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Root Cause */}
                    {match.root_cause && (
                      <div className="mt-5 rounded-xl border border-[#293449] bg-[#111a2b] p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          <Target size={15} className="text-amber-400" />
                          Historical Root Cause
                        </div>

                        <p className="text-sm leading-6 text-slate-300">
                          {match.root_cause}
                        </p>
                      </div>
                    )}

                    {/* Resolution */}
                    {match.resolution_summary && (
                      <div className="mt-4 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                          <CheckCircle2 size={15} />
                          Previous Resolution
                        </div>

                        <p className="text-sm leading-6 text-slate-300">
                          {match.resolution_summary}
                        </p>
                      </div>
                    )}

                    {/* Expand Details */}
                    <button
                      onClick={() => toggleExpanded(match.bug_key)}
                      className="mt-5 flex w-full items-center justify-between border-t border-[#202a3d] pt-4 text-sm font-medium text-violet-300 transition hover:text-violet-200"
                    >
                      <span>
                        {isExpanded ? "Hide Details" : "View Resolution Details"}
                      </span>

                      {isExpanded ? (
                        <ChevronUp size={17} />
                      ) : (
                        <ChevronDown size={17} />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-4 space-y-4">

                        {match.resolution_steps?.length > 0 && (
                          <div>
                            <h4 className="mb-3 text-sm font-semibold text-white">
                              Resolution Steps
                            </h4>

                            <ol className="space-y-2">
                         {match.resolution_steps.map((step, index) => (
  <li
    key={index}
    className="flex gap-3 text-sm leading-6 text-slate-400"
  >
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs text-violet-300">
      {index + 1}
    </span>

    {typeof step === "string"
      ? step
      : JSON.stringify(step)}
  </li>
))}
                            </ol>
                          </div>
                        )}

                        {match.error_logs && (
                          <div>
                            <h4 className="mb-2 text-sm font-semibold text-white">
                              Historical Error Log
                            </h4>

                            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-[#293449] bg-[#080e19] p-4 text-xs leading-6 text-slate-400">
                              {match.error_logs}
                            </pre>
                          </div>
                        )}

                        {!match.resolution_steps?.length && !match.error_logs && (
                          <p className="text-sm text-slate-500">
                            No additional resolution steps or error logs
                            are available for this record.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Historical Knowledge Base */}
          {historicalDefects.length > 0 && (
            <div className="rounded-2xl border border-[#202a3d] bg-[#0d1422] p-5">
              <div className="mb-4 flex items-center gap-3">
                <Database size={20} className="text-blue-400" />

                <div>
                  <h2 className="font-semibold text-white">
                    Historical Knowledge Base
                  </h2>

                  <p className="text-xs text-slate-400">
                    Retrieved historical defect records
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {historicalDefects.map((defect) => (
                  <div
                    key={defect.bug_key}
                    className="rounded-xl border border-[#293449] bg-[#111a2b] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-violet-300">
                        {defect.bug_key}
                      </span>

                      <span className="text-xs text-slate-500">
                        {defect.error_type || "Historical Defect"}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-white">
                      {defect.title}
                    </h3>

                    {defect.resolution_summary && (
                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        {defect.resolution_summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#202a3d] pt-5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Clock size={14} />
              <span>
                Agent: {duplicateData?.agent_name || "Duplicate Detection Agent"}
              </span>
            </div>

            <span>FaultLens AI · Semantic Defect Intelligence</span>
          </div>
        </>
      )}
    </div>
  );
}
