
import {
  FileSearch,
  CheckCircle2,
  AlertTriangle,
  Code2,
  FileCode2,
  Terminal,
  ArrowRight,
  Activity,
  Info,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useDiagnosis } from "../../context/DiagnosisContext";

function ParserAgent() {
  const { result } = useDiagnosis();
  const navigate = useNavigate();

  const parser = result?.parser_findings;

  if (!parser) {
    return (
      <div className="space-y-6 text-white">
        <div>
          <div className="flex items-center gap-3">
            <FileSearch className="text-violet-400" size={28} />
            <h1 className="text-2xl font-bold">Parser Agent</h1>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Extracts structured information from raw error logs and stack traces.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-10 text-center">
          <FileSearch size={42} className="mx-auto mb-4 text-gray-500" />

          <h2 className="text-lg font-semibold">
            No diagnosis available
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">
            Submit an error log from the Bug Analysis page to view
            the Parser Agent results here.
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

  const details = [
    {
      label: "Programming Language",
      value: parser.language || "Unknown",
    },
    {
      label: "Error Type",
      value: parser.error_type || "Not detected",
    },
    {
      label: "Category",
      value: parser.category || "Not detected",
    },
    {
      label: "File Name",
      value: parser.file_name || "Not detected",
    },
    {
      label: "Line Number",
      value: parser.line_number?.toString() || "Not detected",
    },
    {
      label: "Parser Used",
      value: parser.parser_name || "Unknown",
    },
  ];

  const warnings = parser.warnings || [];

  return (
    <div className="space-y-6 text-white">

      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <FileSearch className="text-violet-400" size={28} />

          <h1 className="text-2xl font-bold">
            Parser Agent
          </h1>
        </div>

        <p className="mt-2 text-sm text-gray-400">
          Structured error extraction and stack trace analysis.
        </p>
      </div>

      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111827] p-5">
        <div className="flex items-center gap-3">
          {parser.detected ? (
            <CheckCircle2 className="text-green-400" size={25} />
          ) : (
            <AlertTriangle className="text-yellow-400" size={25} />
          )}

          <div>
            <h2 className="font-semibold">
              Parsing Status
            </h2>

            <p className="text-sm text-gray-400">
              {parser.detected
                ? "Error successfully detected"
                : "No recognized error detected"}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300">
          {parser.parser_name || "Parser Agent"}
        </span>
      </div>

      {/* Error Message */}
      <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <Terminal size={18} className="text-violet-400" />
          Detected Error Message
        </h2>

        <div className="break-words rounded-lg bg-black/30 p-4 font-mono text-sm leading-6 text-red-300">
          {parser.message || "No error message extracted"}
        </div>
      </div>

      {/* Extracted Details */}
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Activity size={19} className="text-violet-400" />

          <h2 className="font-semibold">
            Extracted Error Details
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {details.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-[#111827] p-5 transition hover:border-violet-500/30"
            >
              <p className="text-sm text-gray-400">
                {item.label}
              </p>

              <p className="mt-2 break-words font-semibold text-white">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Stack Trace */}
      {parser.stack_trace && (
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <Code2 size={18} className="text-violet-400" />
            Stack Trace
          </h2>

          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-black/40 p-4 font-mono text-sm leading-6 text-gray-300">
            {parser.stack_trace}
          </pre>
        </div>
      )}

      {/* Raw Log */}
      {parser.raw_log && (
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <FileCode2 size={18} className="text-violet-400" />
            Original Error Log
          </h2>

          <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-black/40 p-4 font-mono text-sm leading-6 text-gray-300">
            {parser.raw_log}
          </pre>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-yellow-300">
            <AlertTriangle size={18} />
            Parser Warnings
          </h2>

          <ul className="space-y-3">
            {warnings.map((warning, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-sm leading-6 text-gray-300"
              >
                <Info
                  size={16}
                  className="mt-1 shrink-0 text-yellow-400"
                />

                {warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111827] p-4">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <CheckCircle2 size={16} className="text-emerald-400" />
          Parser analysis results
        </div>

        <span className="text-xs text-gray-500">
          FaultLens AI
        </span>
      </div>
    </div>
  );
}

export default ParserAgent;
