
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Target,
  Activity,
  BrainCircuit,
  ArrowUpRight,
  ClipboardCheck,
  Info,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useDiagnosis } from "../../context/DiagnosisContext";

function TriageAgent() {
  const { result } = useDiagnosis();
  const navigate = useNavigate();

  const triage = result?.triage;

  if (!triage) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <ShieldAlert className="text-violet-400" size={30} />

          <div>
            <h1 className="text-2xl font-bold text-white">
              Triage Agent
            </h1>

            <p className="mt-1 text-sm text-gray-400">
              Incident severity assessment and priority management
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-12 text-center">
          <AlertTriangle
            size={45}
            className="mx-auto mb-4 text-gray-500"
          />

          <h2 className="text-lg font-semibold text-white">
            No incident assessment available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">
            Submit error logs through Bug Analysis to generate
            an incident assessment.
          </p>

          <button
            onClick={() => navigate("/analysis")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            Start Bug Analysis
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const severity = (triage.severity || "unknown").toLowerCase();

  const severityStyles: Record<string, string> = {
    critical: "border-red-500/30 bg-red-500/10 text-red-400",
    high: "border-orange-500/30 bg-orange-500/10 text-orange-400",
    medium: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400",
    low: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  };

  const severityStyle =
    severityStyles[severity] ??
    "border-gray-500/30 bg-gray-500/10 text-gray-300";

  const priority = triage.priority || "Unknown";

  const priorityStyles: Record<string, string> = {
    P1: "bg-red-500/10 text-red-400 border-red-500/30",
    P2: "bg-orange-500/10 text-orange-400 border-orange-500/30",
    P3: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    P4: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  };

  const priorityStyle =
    priorityStyles[priority] ??
    "bg-gray-500/10 text-gray-300 border-gray-500/30";

  const matchedSignals = triage.matched_signals ?? [];
  const missingContext = triage.missing_context ?? [];

  const parser = result?.parser_findings;
  const summary = result?.summary;

  const observations = [
    {
      label: "Error Type",
      value: parser?.error_type || "Unknown",
    },
    {
      label: "Error Category",
      value: parser?.category || "Unknown",
    },
    {
      label: "Source File",
      value: parser?.file_name || "Unknown",
    },
    {
      label: "Failure Location",
      value: summary?.failure_location || "Unknown",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-12">

      {/* HEADER */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-violet-400">
            <ShieldAlert size={22} />

            <span className="text-xs font-bold tracking-widest">
              FAULTLENS INTELLIGENCE
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white">
            Incident Triage Center
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Analyze incident severity, business impact and
            response priority.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
          <CheckCircle2 size={17} className="text-emerald-400" />

          <span className="text-sm text-emerald-300">
            Assessment generated
          </span>
        </div>
      </section>

      {/* SEVERITY AND PRIORITY */}
      <section className="grid gap-5 lg:grid-cols-3">

        <div
          className={`rounded-2xl border p-6 lg:col-span-2 ${severityStyle}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} />

              <span className="text-xs font-bold tracking-widest">
                INCIDENT SEVERITY
              </span>
            </div>

            <Activity size={22} />
          </div>

          <h2 className="mt-5 text-4xl font-black uppercase tracking-wide">
            {triage.severity || "Unknown"}
          </h2>

          <p className="mt-2 text-sm opacity-80">
            Current severity classification
          </p>
        </div>

        <div className={`rounded-2xl border p-6 ${priorityStyle}`}>
          <div className="flex items-center gap-2">
            <Target size={20} />

            <span className="text-xs font-bold tracking-widest">
              RESPONSE PRIORITY
            </span>
          </div>

          <h2 className="mt-5 text-5xl font-black">
            {priority}
          </h2>

          <p className="mt-2 text-sm opacity-80">
            Incident response priority
          </p>
        </div>
      </section>

      {/* KEY METRICS */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Assessment Confidence
            </span>

            <BrainCircuit className="text-violet-400" size={20} />
          </div>

          <p className="mt-4 text-2xl font-bold capitalize text-white">
            {triage.assessment_confidence || "Unknown"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Confidence reported by triage rules
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Urgency
            </span>

            <Clock className="text-orange-400" size={20} />
          </div>

          <p className="mt-4 text-lg font-semibold text-white">
            {triage.urgency || "Not specified"}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              Additional Context
            </span>

            <Info className="text-blue-400" size={20} />
          </div>

          <p className="mt-4 text-2xl font-bold text-white">
            {triage.needs_more_context ? "Required" : "Sufficient"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Context completeness assessment
          </p>
        </div>
      </section>

      {/* IMPACT AND REASONING */}
      <section className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-4 flex items-center gap-3">
            <Activity className="text-orange-400" size={21} />

            <h2 className="font-semibold text-white">
              Business Impact
            </h2>
          </div>

          <p className="text-sm leading-7 text-gray-300">
            {triage.impact || "No business impact information available."}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
          <div className="mb-4 flex items-center gap-3">
            <BrainCircuit className="text-violet-400" size={21} />

            <h2 className="font-semibold text-white">
              Triage Reasoning
            </h2>
          </div>

          <p className="text-sm leading-7 text-gray-300">
            {triage.reasoning || "No triage reasoning available."}
          </p>
        </div>
      </section>

      {/* RECOMMENDED ACTION */}
      <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#211b43] to-[#111827] p-6">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="text-violet-300" size={23} />

          <h2 className="text-lg font-bold text-white">
            Recommended Response
          </h2>
        </div>

        <p className="mt-4 text-sm leading-7 text-gray-200">
          {triage.recommended_action || "No recommended action available."}
        </p>

        <div className="mt-5 flex items-center gap-2 text-xs text-violet-300">
          <ArrowUpRight size={16} />

          Suggested action from the Triage Agent
        </div>
      </section>

      {/* MATCHED SIGNALS */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <Target className="text-cyan-400" size={21} />

          <h2 className="font-semibold text-white">
            Matched Incident Signals
          </h2>
        </div>

        {matchedSignals.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {matchedSignals.map((signal, index) => (
              <span
                key={`${signal}-${index}`}
                className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 px-4 py-2 text-sm text-cyan-300"
              >
                {signal}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No incident signals were matched.
          </p>
        )}
      </section>

      {/* ERROR DETAILS */}
      <section className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <Info className="text-blue-400" size={21} />

          <h2 className="font-semibold text-white">
            Related Error Information
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {observations.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/5 bg-black/20 p-4"
            >
              <p className="text-xs text-gray-500">
                {item.label}
              </p>

              <p className="mt-2 break-words text-sm font-semibold text-gray-200">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MISSING CONTEXT */}
      {missingContext.length > 0 && (
        <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-6">
          <div className="mb-4 flex items-center gap-3">
            <AlertTriangle className="text-yellow-400" size={21} />

            <h2 className="font-semibold text-yellow-300">
              Missing Incident Context
            </h2>
          </div>

          <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
            {missingContext.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
        <div>
          <p className="text-sm font-semibold text-gray-300">
            {triage.agent_name || "Triage Agent"}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            FaultLens AI · Incident assessment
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

export default TriageAgent;
