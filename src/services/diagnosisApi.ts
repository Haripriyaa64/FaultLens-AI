
export interface DiagnosisRequest {
  error_logs: string;
  programming_language?: string | null;
  source_code?: string | null;

  environment?:
    | "production"
    | "development"
    | "testing"
    | "staging"
    | null;

  service_criticality?:
    | "critical"
    | "high"
    | "medium"
    | "low"
    | null;

  affected_users?: number | null;
  workaround_available?: boolean | null;
}

// ---------------------------------------------
// Parser Agent
// ---------------------------------------------

export interface ParserResult {
  detected: boolean;
  language: string;
  error_type: string | null;
  category: string;
  message: string | null;
  file_name: string | null;
  line_number: number | null;
  stack_trace: string | null;
  raw_log: string | null;
  parser_name: string;
  warnings: string[];
}

// ---------------------------------------------
// ML Classification
// ---------------------------------------------

export interface MLPrediction {
  predicted_category: string;
  model_score: number;
  model_name: string;
}

// ---------------------------------------------
// Summarization Agent
// ---------------------------------------------

export interface SummaryResult {
  summary: string;
  language: string;
  error_type: string | null;
  error_category: string;
  failure_location: string | null;
  key_observations: string[];
  potential_impact: string;
  missing_information: string[];
  confidence: "low" | "medium" | "high";
  model_name: string;
}

// ---------------------------------------------
// Triage Agent
// ---------------------------------------------

export interface TriageResult {
  severity: "critical" | "high" | "medium" | "low";
  priority: "P1" | "P2" | "P3" | "P4";
  impact: string;
  urgency: string;
  reasoning: string;
  recommended_action: string;
  matched_signals: string[];
  assessment_confidence: "low" | "medium" | "high";
  needs_more_context: boolean;
  missing_context: string[];
  agent_name: string;
}

// ---------------------------------------------
// Root Cause Analysis Agent
// ---------------------------------------------

export interface RootCauseResult {
  root_cause: string;
  explanation: string;
  affected_component: string | null;
  triggering_condition: string;
  supporting_evidence: string[];
  confidence: "low" | "medium" | "high";
  alternative_causes: string[];
  missing_information: string[];
  historical_references: string[];
  agent_name: string;
}

// ---------------------------------------------
// Duplicate Detection Agent
// ---------------------------------------------

export type DuplicateMatchType =
  | "strong_candidate"
  | "possible_match"
  | "related_issue";

export interface DuplicateMatch {
  bug_key: string;
  title: string;
  programming_language: string | null;
  error_type: string | null;
  similarity_score: number;
  match_type: DuplicateMatchType;
  root_cause: string | null;
  resolution_summary: string | null;
  resolution_steps: unknown[];
  error_logs: string | null;
}

export interface DuplicateDetectionResult {
  duplicates_found: boolean;
  total_matches: number;
  matches: DuplicateMatch[];

  search_status:
    | "matches_found"
    | "no_matches_found"
    | "unavailable";

  agent_name: string;
  error_message?: string;
}

// ---------------------------------------------
// Historical Defect Knowledge
// ---------------------------------------------

export interface HistoricalDefect {
  bug_key: string;
  title: string;
  programming_language: string | null;
  error_type: string | null;
  error_logs: string | null;
  root_cause: string | null;
  resolution_summary: string | null;
  resolution_steps: unknown[];
  similarity_score: number;
}

// ---------------------------------------------
// Fix Recommendation / Remediation Agent
// ---------------------------------------------

export interface FixRecommendationResult {
  fix_summary: string;
  recommended_fix: string;
  code_patch: string | null;
  patch_language: string | null;
  explanation: string;
  validation_steps: string[];
  test_cases: string[];
  risks: string[];
  rollback_strategy: string;
  requires_source_code: boolean;
  missing_information: string[];
  confidence: "low" | "medium" | "high";
  agent_name: string;
}

// ---------------------------------------------
// Complete Diagnosis Response
// ---------------------------------------------

export interface DiagnosisResponse {
  status: string;

  parser_findings: ParserResult;
  ml_prediction: MLPrediction;
  summary: SummaryResult;
  triage: TriageResult;

  duplicate_detection: DuplicateDetectionResult;
  historical_defects: HistoricalDefect[];

  root_cause_analysis: RootCauseResult;
  fix_recommendation: FixRecommendationResult;
}

// ---------------------------------------------
// Diagnosis History
// ---------------------------------------------

export interface DiagnosisHistoryRecord {
  diagnosis_id: string;
  report_id: string;
  result: DiagnosisResponse;
  created_at: string | null;
}

// ---------------------------------------------
// API Configuration
// ---------------------------------------------

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8001";

// ---------------------------------------------
// API Error Handler
// ---------------------------------------------

async function readError(
  response: Response
): Promise<never> {
  const data = await response.json().catch(() => null);
  const detail = data?.detail;

  const message = Array.isArray(detail)
    ? detail
        .map(
          (item: { msg?: string }) =>
            item.msg || "Invalid input"
        )
        .join(", ")
    : typeof detail === "string"
      ? detail
      : `Request failed with status ${response.status}`;

  throw new Error(message);
}

// ---------------------------------------------
// Common Diagnosis API
// ---------------------------------------------

async function postDiagnosis(
  url: string,
  payload: DiagnosisRequest
): Promise<DiagnosisResponse> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Cannot connect to FaultLens backend. Check whether FastAPI is running on port 8001."
    );
  }

  if (!response.ok) {
    await readError(response);
  }

  return response.json() as Promise<DiagnosisResponse>;
}

// ---------------------------------------------
// Standalone Diagnosis
// ---------------------------------------------

export async function diagnoseError(
  payload: DiagnosisRequest
): Promise<DiagnosisResponse> {
  return postDiagnosis(
    `${API_BASE_URL}/api/v1/diagnose`,
    payload
  );
}

// ---------------------------------------------
// Diagnose and Save Against Bug Report
// ---------------------------------------------

export async function diagnoseErrorForReport(
  reportId: string,
  payload: DiagnosisRequest
): Promise<DiagnosisResponse> {
  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/v1/bug-reports/${encodeURIComponent(
        reportId
      )}/diagnoses`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
  } catch {
    throw new Error(
      "Cannot connect to FaultLens backend. Check whether FastAPI is running on port 8001."
    );
  }

  if (!response.ok) {
    await readError(response);
  }

  const saved = (await response.json()) as {
    result: DiagnosisResponse;
  };

  return saved.result;
}

// ---------------------------------------------
// Retrieve Diagnosis History
// ---------------------------------------------

export async function getDiagnosesForReport(
  reportId: string
): Promise<DiagnosisHistoryRecord[]> {
  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/v1/bug-reports/${encodeURIComponent(
        reportId
      )}/diagnoses`
    );
  } catch {
    throw new Error(
      "Cannot connect to the FaultLens diagnosis history service."
    );
  }

  if (!response.ok) {
    await readError(response);
  }

  return response.json() as Promise<
    DiagnosisHistoryRecord[]
  >;
}
