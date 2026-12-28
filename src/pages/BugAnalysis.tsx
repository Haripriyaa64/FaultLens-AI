
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { DragEvent, FormEvent } from "react";
import {
  Bug,
  UploadCloud,
  FileText,
  Sparkles,
  Terminal,
  AlertCircle,
  CheckCircle2,
  Info,
  ClipboardList,
  Code2,
  ArrowRight,
  ShieldCheck,
  FileCode2,
  Lightbulb,
  CircleHelp,
  Trash2,
  Settings2,
} from "lucide-react";

import { createBugReport } from "../services/api";
import { useDiagnosis } from "../context/DiagnosisContext";

import type { NormalizedError } from "../services/api";
import type {
  DiagnosisRequest,
  MLPrediction,
} from "../services/diagnosisApi";

import Button from "../components/ui/Button";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TEXT_LENGTH = 50000;
const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_SOURCE_LENGTH = 50000;

const ALLOWED_EXTENSIONS =
  /\.(txt|log|md|json|py|java|js|ts|tsx|jsx|xml|csv)$/i;

type Environment =
  | "production"
  | "development"
  | "testing"
  | "staging";

type Criticality = "critical" | "high" | "medium" | "low";

function FieldLabel({
  children,
  htmlFor,
  optional = false,
}: {
  children: React.ReactNode;
  htmlFor: string;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-medium text-slate-200"
    >
      {children}
      {optional && (
        <span className="ml-2 text-xs font-normal text-slate-500">
          Optional
        </span>
      )}
    </label>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
  color = "violet",
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  color?: string;
}) {
  const colors: Record<string, string> = {
    violet: "bg-violet-500/10 text-violet-400",
    blue: "bg-blue-500/10 text-blue-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    cyan: "bg-cyan-500/10 text-cyan-400",
  };

  return (
    <div className="mb-7 flex items-start gap-4">
      <div className={`rounded-xl p-3 ${colors[color] || colors.violet}`}>
        <Icon size={22} />
      </div>

      <div>
        <h2 className="font-display text-lg font-semibold text-white">
          {title}
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function BugAnalysis() {
  const navigate = useNavigate();

  const {
    runDiagnosis,
    clearDiagnosis,
    loading: diagnosisLoading,
  } = useDiagnosis();

  const fileRef = useRef<HTMLInputElement>(null);

  // Bug report details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errorLog, setErrorLog] = useState("");
  const [sourceCode, setSourceCode] = useState("");

  // Technical information
  const [programmingLanguage, setProgrammingLanguage] =
    useState("Python");

  const [environment, setEnvironment] =
    useState<Environment>("development");

  const [criticality, setCriticality] =
    useState<Criticality>("medium");

  const [affectedUsers, setAffectedUsers] = useState("");

  const [workaroundAvailable, setWorkaroundAvailable] =
    useState("unknown");

  // File upload
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Submission state
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [reportId, setReportId] = useState("");

  // Initial parser and ML results
  const [analysisResult, setAnalysisResult] =
    useState<NormalizedError | null>(null);

  const [mlPrediction, setMlPrediction] =
    useState<MLPrediction | null>(null);

  const [showAdvanced, setShowAdvanced] = useState(true);

  const submitting = isSubmitting || diagnosisLoading;

  // ---------------------------------------------
  // Reset previous submission state
  // ---------------------------------------------

  const resetSubmission = () => {
    setMessage("");
    setIsSubmitted(false);
    setReportId("");
    setAnalysisResult(null);
    setMlPrediction(null);
  };

  // ---------------------------------------------
  // File handling
  // ---------------------------------------------

  const handleFile = (selected?: File) => {
    if (!selected) return;

    resetSubmission();

    if (selected.size > MAX_FILE_SIZE) {
      setMessage("File exceeds 5 MB. Please upload a smaller file.");
      return;
    }

    if (!ALLOWED_EXTENSIONS.test(selected.name)) {
      setMessage(
        "Unsupported file type. Please upload a supported text or source file."
      );
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const content = String(reader.result || "");

      if (content.length > MAX_TEXT_LENGTH) {
        setMessage("Error logs cannot exceed 50,000 characters.");
        setFile(null);
        setErrorLog("");

        if (fileRef.current) {
          fileRef.current.value = "";
        }

        return;
      }

      setFile(selected);
      setErrorLog(content);
      setMessage("");
    };

    reader.onerror = () => {
      setMessage("Unable to read this file. Please try another file.");
      setFile(null);
    };

    reader.readAsText(selected);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    handleFile(event.dataTransfer.files?.[0]);
  };

  const removeFile = () => {
    setFile(null);
    setErrorLog("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    resetSubmission();
  };

  // ---------------------------------------------
  // Diagnosis submission
  // ---------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) return;

    resetSubmission();

    // Validate title
    if (title.trim().length < 3) {
      setMessage("Please enter a title with at least 3 characters.");
      return;
    }

    // Require at least one source of problem information
    if (!description.trim() && !errorLog.trim()) {
      setMessage("Please provide a description or an error log.");
      return;
    }

    if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
      setMessage("Description cannot exceed 5,000 characters.");
      return;
    }

    if (errorLog.length > MAX_TEXT_LENGTH) {
      setMessage("Error logs cannot exceed 50,000 characters.");
      return;
    }

    if (sourceCode.length > MAX_SOURCE_LENGTH) {
      setMessage("Source code cannot exceed 50,000 characters.");
      return;
    }

    if (
      affectedUsers.trim() &&
      (!Number.isInteger(Number(affectedUsers)) ||
        Number(affectedUsers) < 0)
    ) {
      setMessage("Affected users must be a valid non-negative number.");
      return;
    }

    clearDiagnosis();
    setIsSubmitting(true);

    try {
      // 1. Save bug report
      const result = await createBugReport({
        title: title.trim(),

        description:
          description.trim() ||
          "No separate description provided. Please inspect the submitted error logs.",

        programming_language: programmingLanguage,

        error_logs: errorLog.trim() || null,

        severity: (criticality.charAt(0).toUpperCase() +
  criticality.slice(1)) as "Low" | "Medium" | "High" | "Critical",
      });

      setReportId(result.report_id);

      // 2. Save parser analysis
      setAnalysisResult(result.analysis ?? null);

      // 3. Save optional ML prediction
      const responseWithML = result as typeof result & {
        ml_prediction?: MLPrediction | null;
      };

      setMlPrediction(responseWithML.ml_prediction ?? null);

      // 4. Run multi-agent diagnosis
      if (errorLog.trim()) {
        const payload: DiagnosisRequest = {
          error_logs: errorLog.trim(),

          programming_language: programmingLanguage,

          source_code: sourceCode.trim() || null,

          environment,

          service_criticality: criticality,

          affected_users: affectedUsers.trim()
            ? Number(affectedUsers)
            : null,

          workaround_available:
            workaroundAvailable === "unknown"
              ? null
              : workaroundAvailable === "yes",
        };

        const success = await runDiagnosis(
          payload,
          result.report_id
        );

        if (success) {
          setIsSubmitted(true);

          setMessage(
            "Bug report saved and multi-agent diagnosis completed successfully."
          );

          navigate("/agents/parser");
          return;
        }

        // Bug report is saved even if diagnosis fails.
        setIsSubmitted(true);

        setMessage(
          "Bug report saved, but AI diagnosis could not be completed. Check the backend and try again."
        );

        return;
      }

      // 5. Description-only submission
      if (result.analysis?.detected) {
        setMessage(
          "Bug report and error analysis saved successfully."
        );
      } else if (result.analysis) {
        setMessage(
          "Bug report saved successfully, but the parser could not identify the error."
        );
      } else {
        setMessage(
          "Bug report saved successfully. No error logs were provided for analysis."
        );
      }

      setIsSubmitted(true);
    } catch (error) {
      setIsSubmitted(false);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your report."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------
  // UI
  // ---------------------------------------------

  return (
    <div className="page-content mx-auto max-w-6xl space-y-9 pb-12">

      {/* PAGE INTRODUCTION */}

      <section>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
          <Sparkles size={14} />
          FAULTLENS INTELLIGENCE
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
          Bug Diagnosis Workspace
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
          Submit your bug report, error logs and source code.
          FaultLens analyzes the issue, investigates its probable
          root cause, retrieves similar historical defects and
          recommends possible fixes.
        </p>
      </section>

      {/* PROCESS STEPS */}

      <section className="panel p-5 md:p-7">
        <div className="mb-6">
          <h2 className="font-display text-base font-semibold text-white">
            How it works
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Three steps to investigate your software defect.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Describe the issue",
              description:
                "Explain the problem and provide technical context.",
              icon: ClipboardList,
            },
            {
              number: "02",
              title: "Provide technical evidence",
              description:
                "Submit error logs and optionally your source code.",
              icon: Terminal,
            },
            {
              number: "03",
              title: "Run AI diagnosis",
              description:
                "Investigate root causes, duplicates and possible fixes.",
              icon: Sparkles,
            },
          ].map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                  <Icon size={20} />
                </div>

                <div>
                  <p className="mb-1 text-[10px] font-bold tracking-widest text-violet-400">
                    STEP {step.number}
                  </p>

                  <h3 className="text-sm font-semibold text-white">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* MAIN FORM */}

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* SECTION 1: BUG DETAILS */}

        <section className="panel p-6 md:p-8">
          <SectionHeading
            icon={Bug}
            title="1. Describe the problem"
            description="Provide the title and explain what happened in your application."
          />

          <div className="space-y-6">

            <div>
              <FieldLabel htmlFor="bug-title">
                Bug title
              </FieldLabel>

              <input
                id="bug-title"
                className="input-field"
                placeholder="Example: Application crashes during login"
                value={title}
                maxLength={200}
                onChange={(event) => {
                  setTitle(event.target.value);
                  resetSubmission();
                }}
              />

              <p className="mt-2 text-xs text-slate-500">
                {title.length}/200 characters
              </p>
            </div>

            <div>
              <FieldLabel htmlFor="bug-description" optional>
                Problem description
              </FieldLabel>

              <textarea
                id="bug-description"
                className="input-field min-h-36 resize-y leading-7"
                placeholder={`Describe what happened.

Example:
1. I opened my application.
2. I entered my login credentials.
3. I clicked the Login button.
4. The application crashed.

Expected result: Dashboard should open.
Actual result: Application displays an error.`}
                value={description}
                maxLength={MAX_DESCRIPTION_LENGTH}
                onChange={(event) => {
                  setDescription(event.target.value);
                  resetSubmission();
                }}
              />

              <p className="mt-2 text-xs text-slate-500">
                {description.length}/5,000 characters
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 2: ERROR LOGS */}

        <section className="panel p-6 md:p-8">
          <SectionHeading
            icon={Terminal}
            title="2. Provide error logs"
            description="Submit the stack trace or error message generated by your application."
            color="blue"
          />

          <div className="mb-6 flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <Info
              size={19}
              className="mt-0.5 shrink-0 text-blue-400"
            />

            <div>
              <p className="text-sm font-semibold text-blue-300">
                Where can I find error logs?
              </p>

              <p className="mt-2 text-xs leading-6 text-slate-400">
                Python: Terminal or command prompt.
                <br />
                Java: Console output or application logs.
                <br />
                JavaScript: Browser Developer Tools → Console.
                <br />
                Backend: Server application logs.
              </p>
            </div>
          </div>

          <FieldLabel htmlFor="error-logs" optional>
            Paste error message or stack trace
          </FieldLabel>

          <div className="overflow-hidden rounded-xl border border-[#29334a] bg-[#080d18]">
            <div className="flex items-center justify-between border-b border-[#29334a] bg-[#111827] px-4 py-3">
              <div className="flex items-center gap-2">
                <Terminal size={15} className="text-violet-400" />

                <span className="text-xs font-medium text-slate-300">
                  Error console
                </span>
              </div>

              <span className="text-[10px] text-slate-500">
                Plain text / Stack trace
              </span>
            </div>

            <textarea
              id="error-logs"
              className="min-h-52 w-full resize-y bg-transparent p-5 font-mono text-xs leading-7 text-emerald-300 outline-none placeholder:text-slate-600"
              placeholder={`Paste your error logs here...

Example:

Traceback (most recent call last):
  File "app.py", line 10, in calculate_salary
    salary = 50000 / employees
ZeroDivisionError: division by zero`}
              value={errorLog}
              onChange={(event) => {
                setErrorLog(event.target.value);
                resetSubmission();
              }}
            />
          </div>

          <p className="mt-2 text-right text-xs text-slate-500">
            {errorLog.length.toLocaleString()} / 50,000 characters
          </p>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#29334a]" />

            <span className="text-xs font-medium text-slate-500">
              OR UPLOAD A FILE
            </span>

            <div className="h-px flex-1 bg-[#29334a]" />
          </div>

          <input
            ref={fileRef}
            type="file"
            accept=".txt,.log,.md,.json,.py,.java,.js,.ts,.tsx,.jsx,.xml,.csv"
            className="hidden"
            onChange={(event) =>
              handleFile(event.target.files?.[0])
            }
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
              isDragging
                ? "border-violet-400 bg-violet-500/10"
                : "border-[#39445d] bg-[#0b1220] hover:border-violet-500/50"
            }`}
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
              <UploadCloud size={27} />
            </div>

            <h3 className="text-sm font-semibold text-white">
              Drag and drop your log file here
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Or browse files from your computer
            </p>

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-2.5 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/20"
            >
              Browse files
            </button>

            <p className="mt-4 text-[10px] text-slate-600">
              TXT, LOG, MD, JSON, PY, JAVA, JS, TS, TSX, JSX,
              XML, CSV · Maximum 5 MB
            </p>
          </div>

          {file && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                  <FileCode2 size={20} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-200">
                    {file.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {(file.size / 1024).toFixed(1)} KB · File selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={removeFile}
                aria-label="Remove uploaded file"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 size={17} />
              </button>
            </div>
          )}
        </section>

        {/* SECTION 3: SOURCE CODE */}

        <section className="panel p-6 md:p-8">
          <SectionHeading
            icon={Code2}
            title="3. Source code"
            description="Optionally provide the relevant source code so the remediation agent can investigate the implementation and suggest code-level changes."
            color="cyan"
          />

          <FieldLabel htmlFor="source-code" optional>
            Paste relevant source code
          </FieldLabel>

          <div className="overflow-hidden rounded-xl border border-[#29334a] bg-[#080d18]">
            <div className="flex items-center justify-between border-b border-[#29334a] bg-[#111827] px-4 py-3">
              <div className="flex items-center gap-2">
                <Code2 size={15} className="text-cyan-400" />

                <span className="text-xs font-medium text-slate-300">
                  Source code editor
                </span>
              </div>

              <span className="text-[10px] text-slate-500">
                Maximum 50,000 characters
              </span>
            </div>

            <textarea
              id="source-code"
              className="min-h-64 w-full resize-y bg-transparent p-5 font-mono text-xs leading-7 text-cyan-200 outline-none placeholder:text-slate-600"
              placeholder={`Paste the function or code related to the error.

Example:

def calculate_salary(employees):
    salary = 50000 / employees
    return salary`}
              value={sourceCode}
              maxLength={MAX_SOURCE_LENGTH}
              onChange={(event) => {
                setSourceCode(event.target.value);
                resetSubmission();
              }}
            />
          </div>

          <p className="mt-2 text-right text-xs text-slate-500">
            {sourceCode.length.toLocaleString()} / 50,000 characters
          </p>

          <div className="mt-4 flex gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
            <Info
              size={17}
              className="mt-0.5 shrink-0 text-cyan-400"
            />

            <p className="text-xs leading-6 text-slate-400">
              Providing source code can help the remediation agent
              generate more specific recommendations. Remove API keys,
              passwords and confidential information before submitting.
            </p>
          </div>
        </section>

        {/* SECTION 4: TECHNICAL CONTEXT */}

        <section className="panel p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <SectionHeading
              icon={Settings2}
              title="4. Technical context"
              description="Provide additional information to help the triage agent assess the issue."
              color="emerald"
            />

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="shrink-0 rounded-lg border border-[#29334a] px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5"
            >
              {showAdvanced ? "Hide" : "Show"}
            </button>
          </div>

          {showAdvanced && (
            <div className="grid gap-6 md:grid-cols-2">

              <div>
                <FieldLabel htmlFor="language">
                  Programming language
                </FieldLabel>

                <select
                  id="language"
                  className="input-field"
                  value={programmingLanguage}
                  onChange={(event) => {
                    setProgrammingLanguage(event.target.value);
                    resetSubmission();
                  }}
                >
                  {[
                    "Python",
                    "Java",
                    "JavaScript",
                    "TypeScript",
                    "C",
                    "C++",
                    "C#",
                    "Go",
                    "PHP",
                    "Ruby",
                    "Other",
                    "Unknown",
                  ].map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="environment">
                  Environment
                </FieldLabel>

                <select
                  id="environment"
                  className="input-field"
                  value={environment}
                  onChange={(event) => {
                    setEnvironment(event.target.value as Environment);
                    resetSubmission();
                  }}
                >
                  <option value="development">Development</option>
                  <option value="testing">Testing</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="criticality">
                  Service criticality
                </FieldLabel>

                <select
                  id="criticality"
                  className="input-field"
                  value={criticality}
                  onChange={(event) => {
                    setCriticality(event.target.value as Criticality);
                    resetSubmission();
                  }}
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <FieldLabel htmlFor="affected-users" optional>
                  Number of affected users
                </FieldLabel>

                <input
                  id="affected-users"
                  type="number"
                  min="0"
                  step="1"
                  className="input-field"
                  placeholder="Example: 250"
                  value={affectedUsers}
                  onChange={(event) => {
                    setAffectedUsers(event.target.value);
                    resetSubmission();
                  }}
                />
              </div>

              <div className="md:col-span-2">
                <FieldLabel htmlFor="workaround">
                  Is a workaround available?
                </FieldLabel>

                <select
                  id="workaround"
                  className="input-field"
                  value={workaroundAvailable}
                  onChange={(event) => {
                    setWorkaroundAvailable(event.target.value);
                    resetSubmission();
                  }}
                >
                  <option value="unknown">Not sure</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>

            </div>
          )}
        </section>

        {/* SECTION 5: REVIEW */}

        <section className="panel p-6 md:p-8">
          <SectionHeading
            icon={ShieldCheck}
            title="5. Review your submission"
            description="Check the information before submitting your bug report."
            color="emerald"
          />

          <div className="space-y-4">

            {[
              {
                title: "Bug title",
                description: title.trim()
                  ? "Information provided"
                  : "Not provided",
                complete: Boolean(title.trim()),
              },
              {
                title: "Problem description",
                description: description.trim()
                  ? "Information provided"
                  : "Optional if error logs are provided",
                complete: Boolean(description.trim()),
              },
              {
                title: "Error logs",
                description: errorLog.trim()
                  ? "Log content available"
                  : "Not provided",
                complete: Boolean(errorLog.trim()),
              },
              {
                title: "Source code",
                description: sourceCode.trim()
                  ? "Source code provided"
                  : "Optional",
                complete: Boolean(sourceCode.trim()),
              },
              {
                title: "Programming language",
                description: programmingLanguage,
                complete: true,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between rounded-xl border border-[#29334a] bg-[#0b1220] p-4"
              >
                <div className="flex items-center gap-3">
                  <FileText size={18} className="text-violet-400" />

                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {item.title}
                    </p>

                    <p className="text-xs text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>

                {item.complete ? (
                  <CheckCircle2
                    size={19}
                    className="text-emerald-400"
                  />
                ) : (
                  <AlertCircle
                    size={19}
                    className="text-amber-400"
                  />
                )}
              </div>
            ))}

          </div>
        </section>

        {/* SUBMIT */}

        <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#211b43] via-[#151c35] to-[#101827] p-6 md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

            <div className="max-w-xl">
              <div className="mb-3 flex items-center gap-2 text-violet-300">
                <Sparkles size={19} />

                <span className="text-xs font-bold uppercase tracking-widest">
                  Ready to investigate?
                </span>
              </div>

              <h2 className="font-display text-xl font-bold text-white">
                Run FaultLens AI Diagnosis
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Your report will be saved and submitted to the
                multi-agent diagnosis pipeline.
              </p>
            </div>

            <Button
              type="submit"
              className="shrink-0 px-6 py-3"
              disabled={submitting || isSubmitted}
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Submit report
                  <ArrowRight size={16} />
                </>
              )}
            </Button>

          </div>
        </section>

        {/* FEEDBACK */}

        {message && (
          <div
            role="alert"
            className={`flex items-start gap-3 rounded-xl border p-5 text-sm leading-6 ${
              isSubmitted
                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-300"
                : "border-amber-500/20 bg-amber-500/5 text-amber-300"
            }`}
          >
            {isSubmitted ? (
              <CheckCircle2
                size={20}
                className="mt-0.5 shrink-0"
              />
            ) : (
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />
            )}

            <div>
              <p>{message}</p>

              {reportId && (
                <p className="mt-2 font-mono text-xs text-emerald-300">
                  Report ID: {reportId}
                </p>
              )}
            </div>
          </div>
        )}

      </form>

      {/* INITIAL PARSER RESULTS */}

      {analysisResult && (
        <section className="panel space-y-5 p-6 md:p-8">
          <div>
            <div className="mb-2 flex items-center gap-2 text-violet-400">
              <Sparkles size={19} />

              <span className="text-xs font-bold uppercase tracking-widest">
                FaultLens Analysis
              </span>
            </div>

            <h2 className="font-display text-xl font-bold text-white">
              Error Analysis Results
            </h2>
          </div>

          {analysisResult.detected ? (
            <div className="grid gap-4 sm:grid-cols-2">

              {[
                ["Programming Language", analysisResult.language],
                ["Error Type", analysisResult.error_type || "Not identified"],
                ["Error Category", analysisResult.category],
                ["Source File", analysisResult.file_name || "Not identified"],
                ["Line Number", analysisResult.line_number ?? "Not identified"],
                ["Parser Used", analysisResult.parser_name],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4"
                >
                  <p className="text-xs text-slate-500">
                    {label}
                  </p>

                  <p className="mt-2 font-semibold capitalize text-white">
                    {value}
                  </p>
                </div>
              ))}

            </div>
          ) : (
            <p className="text-sm text-amber-300">
              The parser could not identify this error.
            </p>
          )}

          {analysisResult.message && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <p className="text-xs font-semibold text-amber-300">
                Error Message
              </p>

              <p className="mt-2 text-sm text-slate-200">
                {analysisResult.message}
              </p>
            </div>
          )}

          {analysisResult.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 p-4">
              <p className="mb-2 text-xs font-semibold text-amber-300">
                Analysis Warnings
              </p>

              {analysisResult.warnings.map((warning, index) => (
                <p
                  key={index}
                  className="text-sm text-slate-400"
                >
                  {warning}
                </p>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ML RESULTS */}

      {mlPrediction && (
        <section className="panel space-y-5 p-6 md:p-8">
          <div>
            <div className="mb-2 flex items-center gap-2 text-cyan-400">
              <Sparkles size={19} />

              <span className="text-xs font-bold uppercase tracking-widest">
                Machine Learning
              </span>
            </div>

            <h2 className="font-display text-xl font-bold text-white">
              ML Classification Result
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This prediction is generated independently by the
              trained classification model. It does not replace
              the rule-based parser result.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <p className="text-xs text-slate-500">
                Predicted Category
              </p>

              <p className="mt-2 text-lg font-semibold capitalize text-cyan-300">
                {mlPrediction.predicted_category}
              </p>
            </div>

            <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
              <p className="text-xs text-slate-500">
                Model Score
              </p>

              <p className="mt-2 text-lg font-semibold text-white">
                {(mlPrediction.model_score * 100).toFixed(2)}%
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                Predicted class probability, not model accuracy.
              </p>
            </div>

          </div>

          <div className="rounded-xl border border-[#29334a] bg-[#0b1220] p-4">
            <p className="text-xs text-slate-500">
              Model Used
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-200">
              {mlPrediction.model_name}
            </p>
          </div>
        </section>
      )}

      {/* HELP FOOTER */}

      <section className="flex items-start gap-3 rounded-xl border border-[#202a3d] bg-[#0c1220] p-5">
        <Lightbulb
          size={19}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Helpful tip
          </h3>

          <p className="mt-1 text-xs leading-6 text-slate-500">
            Detailed descriptions, complete stack traces and
            relevant source code improve investigation quality.
            Never upload passwords, API keys, access tokens or
            confidential information.
          </p>
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 pb-2 text-[11px] text-slate-600">
        <CircleHelp size={13} />
        FaultLens AI · Intelligent defect diagnosis workspace
      </div>

    </div>
  );
}
