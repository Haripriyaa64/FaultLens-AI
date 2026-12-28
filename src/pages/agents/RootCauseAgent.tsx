
import {
  BrainCircuit,
  AlertTriangle,
  CheckCircle2,
  Target,
  FileSearch,
  Lightbulb,
  Info,
  ShieldCheck,
  Activity,
  RefreshCw,
  History,
  ArrowRight,
  Code2,
  Search,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useDiagnosis } from "../../context/DiagnosisContext";

function RootCauseAgent() {
  const navigate = useNavigate();
  const { result } = useDiagnosis();

  const analysis = result?.root_cause_analysis;
  const displayAnalysis = analysis ?? ({} as NonNullable<typeof analysis>);

  const confidence = displayAnalysis.confidence?.toLowerCase() || "n/a";

  const confidenceStyles: Record<string, string> = {
    high: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
    low: "border-red-500/30 bg-red-500/10 text-red-400",
  };

  const confidenceStyle =
    confidenceStyles[confidence] ??
    "border-gray-500/30 bg-gray-500/10 text-gray-300";

  const evidence = displayAnalysis.supporting_evidence ?? [];
  const alternatives = displayAnalysis.alternative_causes ?? [];
  const missingInformation = displayAnalysis.missing_information ?? [];
  const historicalReferences = displayAnalysis.historical_references ?? [];

  const hasSummary = Boolean(result?.summary);

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-12">

      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-violet-400">
            <BrainCircuit size={22} />
            <span className="text-xs font-bold tracking-widest">
              FAULTLENS INTELLIGENCE
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white">
            Root Cause Investigation
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Identify failure causes, investigate evidence and understand
            triggering conditions.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 ${
            analysis
              ? "border-emerald-500/20 bg-emerald-500/5"
              : "border-amber-500/20 bg-amber-500/5"
          }`}
        >
          {analysis ? (
            <CheckCircle2 size={17} className="text-emerald-400" />
          ) : (
            <AlertTriangle size={17} className="text-amber-400" />
          )}

          <span
            className={`text-sm ${
              analysis ? "text-emerald-300" : "text-amber-300"
            }`}
          >
            {analysis ? "Analysis generated" : "Analysis unavailable"}
          </span>
        </div>
      </section>

      {!result && (
        <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <p className="text-sm leading-6 text-amber-300">
            No diagnosis is currently loaded. Submit a bug report and run
            the diagnosis pipeline to display its results here.
          </p>

          <button
            type="button"
            onClick={() => navigate("/analysis")}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200"
          >
            Start Bug Analysis
            <ArrowRight size={16} />
          </button>
        </section>
      )}

      {/* IDENTIFIED ROOT CAUSE */}
      <section className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-[#211b43] to-[#111827] p-7">
        <div className="flex items-center gap-3">
          <Target className="text-violet-300" size={23} />

          <span className="text-xs font-bold tracking-widest text-violet-300">
            IDENTIFIED ROOT CAUSE
          </span>
        </div>

        <h2 className="mt-5 break-words text-2xl font-bold leading-relaxed text-white">
          {displayAnalysis.root_cause || "N/A"}
        </h2>

        <p className="mt-4 text-sm leading-7 text-gray-300">
          {displayAnalysis.explanation || "N/A"}
        </p>
      </section>

      {/* CONFIDENCE AND COMPONENT */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Analysis Confidence
            </span>

            <ShieldCheck className="text-violet-400" size={21} />
          </div>

          <div className="mt-4">
            <span
              className={`inline-flex rounded-lg border px-4 py-2 text-sm font-bold uppercase ${confidenceStyle}`}
            >
              {confidence}
            </span>
          </div>

          <p className="mt-3 text-xs leading-5 text-gray-500">
            Confidence reported by the Root Cause Analysis Agent. It is
            an assessment, not a statistically calibrated probability.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Affected Component
            </span>

            <Activity className="text-cyan-400" size={21} />
          </div>

          <p className="mt-4 break-words text-lg font-semibold text-white">
            {displayAnalysis.affected_component || "N/A"}
          </p>

          <p className="mt-2 text-xs text-gray-500">
            Component identified from the available diagnostic information.
          </p>
        </div>
      </section>

      {/* TRIGGERING CONDITION */}
      <section className="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-6">
        <div className="mb-4 flex items-center gap-3">
          <AlertTriangle className="text-orange-400" size={21} />

          <h2 className="font-semibold text-white">
            Triggering Condition
          </h2>
        </div>

        <p className="text-sm leading-7 text-gray-300">
          {displayAnalysis.triggering_condition || "N/A"}
        </p>
      </section>

      {/* SUPPORTING EVIDENCE */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <FileSearch className="text-cyan-400" size={21} />

          <h2 className="font-semibold text-white">
            Supporting Evidence
          </h2>
        </div>

        {evidence.length > 0 ? (
          <div className="space-y-3">
            {evidence.map((item, index) => (
              <div
                key={`${item}-${index}`}
                className="flex gap-3 rounded-xl border border-white/5 bg-black/20 p-4"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-400"
                />

                <p className="break-words text-sm leading-6 text-gray-300">
                  {item}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">N/A</p>
        )}
      </section>

      {/* HISTORICAL REFERENCES */}
      <section className="rounded-2xl border border-blue-500/20 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <History className="text-blue-400" size={21} />

          <div>
            <h2 className="font-semibold text-white">
              Historical Defect References
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Previously resolved defects used as historical evidence.
            </p>
          </div>
        </div>

        {historicalReferences.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {historicalReferences.map((bugKey) => (
              <div
                key={bugKey}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3"
              >
                <CheckCircle2
                  size={16}
                  className="text-blue-400"
                />

                <span className="font-mono text-sm font-semibold text-blue-300">
                  {bugKey}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">N/A</p>
        )}
      </section>

      {/* ALTERNATIVE CAUSES */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <Lightbulb className="text-yellow-400" size={21} />

          <h2 className="font-semibold text-white">
            Alternative Possible Causes
          </h2>
        </div>

        {alternatives.length > 0 ? (
          <ul className="space-y-3">
            {alternatives.map((item, index) => (
              <li
                key={`${item}-${index}`}
                className="flex gap-3 text-sm leading-6 text-gray-300"
              >
                <span className="text-yellow-400">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">N/A</p>
        )}
      </section>

      {/* MISSING INFORMATION */}
      <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-6">
        <div className="mb-4 flex items-center gap-3">
          <Info className="text-yellow-400" size={21} />

          <h2 className="font-semibold text-yellow-300">
            Missing Information
          </h2>
        </div>

        {missingInformation.length > 0 ? (
          <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
            {missingInformation.map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-400">N/A</p>
        )}
      </section>

      {/* ORIGINAL DIAGNOSIS SUMMARY */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-4 flex items-center gap-3">
          <Code2 className="text-violet-400" size={21} />

          <h2 className="font-semibold text-white">
            Original Error Summary
          </h2>
        </div>

        <p className="text-sm leading-7 text-gray-300">
          {result?.summary?.summary || "N/A"}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
            {result?.summary?.error_type || "N/A"}
          </span>

          <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300">
            {result?.summary?.failure_location || "N/A"}
          </span>
        </div>
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <div>
          <p className="text-sm font-semibold text-gray-300">
            {displayAnalysis.agent_name || "RootCauseAnalysisAgent"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            FaultLens AI · Root cause investigation
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <RefreshCw size={14} />
          Results from current diagnosis
        </div>
      </div>

    </div>
  );
}

export default RootCauseAgent;
