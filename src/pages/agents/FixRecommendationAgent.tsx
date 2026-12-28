
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  Lightbulb,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Wrench,
  XCircle,
  ClipboardCheck,
} from "lucide-react";

import { useState } from "react";
import type { ElementType, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useDiagnosis } from "../../context/DiagnosisContext";

// Safely convert backend values into displayable text.
function toText(value: unknown, fallback = "N/A"): string {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  if (typeof value === "string") {
    return value.trim() || fallback;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    const converted = value.map((item) => toText(item, "")).filter(Boolean);
    return converted.length ? converted.join(", ") : fallback;
  }

  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${key}: ${toText(item, "N/A")}`)
      .join("\n");
  }

  return fallback;
}

// Handles arrays of strings, arrays of objects, and single string values.
function toList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => toText(item, ""))
      .filter((item) => item.length > 0);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(
      ([key, item]) => `${key}: ${toText(item)}`
    );
  }

  return [];
}

type ConfidenceLevel = "high" | "medium" | "low";

function FixRecommendationAgent() {
  const { result } = useDiagnosis();
  const navigate = useNavigate();
  const [copied, setCopied] = useState("");

  const fix = result?.fix_recommendation;

  const copyText = async (text: string, label: string) => {
    if (!text || text === "N/A") return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(""), 2000);
    } catch (error) {
      console.error("Unable to copy text:", error);
    }
  };

  const confidenceLevel = toText(fix?.confidence, "low").toLowerCase();

  const confidenceColor: Record<ConfidenceLevel, string> = {
    high: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    low: "text-red-400 bg-red-500/10 border-red-500/20",
  };

  const confidence = confidenceColor[
    confidenceLevel as ConfidenceLevel
  ] || "text-gray-400 bg-gray-500/10 border-gray-500/20";

  const codePatch =
    typeof fix?.code_patch === "string" ? fix.code_patch : "";

  const hasPatch = Boolean(codePatch.trim());

  const Card = ({
    title,
    icon: Icon,
    children,
  }: {
    title: string;
    icon: ElementType;
    children: ReactNode;
  }) => (
    <section className="rounded-2xl border border-white/10 bg-[#11111b] p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-lg bg-violet-500/10 p-2">
          <Icon className="h-5 w-5 text-violet-400" />
        </div>
        <h2 className="font-semibold text-white">{title}</h2>
      </div>
      {children}
    </section>
  );

  const List = ({
    items,
    color = "violet",
  }: {
    items: unknown;
    color?: "violet" | "green" | "red" | "amber";
  }) => {
    const colors = {
      violet: "bg-violet-400",
      green: "bg-emerald-400",
      red: "bg-red-400",
      amber: "bg-amber-400",
    };

    const safeItems = toList(items);

    if (!safeItems.length) {
      return <p className="text-sm text-gray-500">N/A</p>;
    }

    return (
      <ul className="space-y-3">
        {safeItems.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 text-sm leading-6 text-gray-300"
          >
            <span
              className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${colors[color]}`}
            />
            <span className="whitespace-pre-wrap">{item}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090f] p-4 text-white md:p-7">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3">
              <Wrench className="h-7 w-7 text-violet-400" />
            </div>

            <div>
              <h1 className="text-2xl font-bold">
                Fix Recommendation Agent
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                Intelligent solutions powered by AI
              </p>
            </div>
          </div>

          <span
            className={`rounded-full border px-4 py-2 text-xs font-medium ${
              fix
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-amber-500/20 bg-amber-500/10 text-amber-300"
            }`}
          >
            {fix ? (
              <CheckCircle2 className="mr-2 inline h-4 w-4" />
            ) : (
              <AlertTriangle className="mr-2 inline h-4 w-4" />
            )}
            {fix ? "Analysis returned" : "Analysis unavailable"}
          </span>
        </div>

        {!result && (
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
            <p className="text-sm leading-6 text-amber-300">
              No diagnosis is currently loaded. Submit a bug report and run
              the diagnosis pipeline to display its results here.
            </p>

            <button
              type="button"
              onClick={() => navigate("/analysis")}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200"
            >
              Start Bug Analysis
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* MAIN FIX SUMMARY */}
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-[#11111b] p-6">
          <div className="mb-4 flex items-center gap-2 text-violet-300">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm font-semibold">
              AI RECOMMENDED SOLUTION
            </span>
          </div>

          <h2 className="mb-3 text-2xl font-bold">
            {toText(fix?.fix_summary)}
          </h2>

          <p className="max-w-4xl whitespace-pre-wrap text-sm leading-7 text-gray-300">
            {toText(fix?.recommended_fix)}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <span
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${confidence}`}
            >
              {toText(fix?.confidence, "N/A")} confidence
            </span>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300">
              {toText(fix?.agent_name, "Fix Recommendation Agent")}
            </span>
          </div>
        </div>

        {/* EXPLANATION */}
        <Card title="Why this fix is recommended" icon={Lightbulb}>
          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-300">
            {toText(fix?.explanation)}
          </p>
        </Card>

        {/* SOURCE CODE PATCH */}
        <Card title="Suggested Code Patch" icon={FileCode2}>
          {hasPatch ? (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#09090f]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Code2 className="h-4 w-4" />
                  {toText(fix?.patch_language)}
                </div>

                <button
                  type="button"
                  onClick={() => copyText(codePatch, "patch")}
                  className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-300 hover:bg-white/10"
                >
                  {copied === "patch" ? (
                    <ClipboardCheck className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied === "patch" ? "Copied!" : "Copy patch"}
                </button>
              </div>

              <pre className="overflow-x-auto whitespace-pre-wrap p-5 text-sm leading-7 text-emerald-300">
                <code>{codePatch}</code>
              </pre>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />

                <div>
                  <h3 className="font-semibold text-amber-300">
                    Code patch unavailable
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-gray-400">
                    {fix?.requires_source_code
                      ? "The agent indicates that source code is required to generate a code-level patch."
                      : "The agent did not return a code patch. Review the recommendation and apply changes manually if appropriate."}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Patch language: {toText(fix?.patch_language)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* VALIDATION AND TEST CASES */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Validation Steps" icon={ShieldCheck}>
            <List items={fix?.validation_steps} color="green" />
          </Card>

          <Card title="Recommended Test Cases" icon={TestTube2}>
            <List items={fix?.test_cases} color="violet" />
          </Card>
        </div>

        {/* RISKS */}
        <Card title="Potential Risks" icon={AlertTriangle}>
          <List items={fix?.risks} color="amber" />
        </Card>

        {/* ROLLBACK */}
        <Card title="Rollback Strategy" icon={RefreshCcw}>
          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-300">
            {toText(fix?.rollback_strategy)}
          </p>
        </Card>

        {/* MISSING INFORMATION */}
        <Card title="Additional Information Required" icon={XCircle}>
          <List items={fix?.missing_information} color="red" />
        </Card>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#11111b] p-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            Review and test recommendations before applying.
          </div>

          <button
            type="button"
            disabled={!fix?.recommended_fix}
            onClick={() =>
              copyText(toText(fix?.recommended_fix, ""), "recommendation")
            }
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied === "recommendation"
              ? "Copied!"
              : "Copy recommendation"}

            {copied === "recommendation" ? (
              <ClipboardCheck className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FixRecommendationAgent;
