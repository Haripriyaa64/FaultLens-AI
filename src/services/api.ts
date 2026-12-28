const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001";

export interface BugReportPayload {
  title: string;
  description: string;
  programming_language: string;
  error_logs: string | null;
  severity: "Low" | "Medium" | "High" | "Critical";
}

export interface BugReportResponse {
  report_id: string;
  title: string;
  description: string;
  programming_language: string;
  error_logs: string | null;
  severity: string;
  status: string;
  created_at: string;
  analysis: NormalizedError | null;
  ml_prediction?: {
    predicted_category?: string;
    model_score?: number;
    model_name?: string;
    status?: string;
    message?: string;
  } | null;
  message: string;
}

export interface ErrorAnalysisRequest {
  error_logs: string;
  programming_language?: string | null;
}

export interface NormalizedError {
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

async function handleApiError(response: Response): Promise<never> {
  const errorData = await response.json().catch(() => null);
  const detail = errorData?.detail;

  const errorMessage = Array.isArray(detail)
    ? detail
        .map((item: { msg?: string }) => item.msg || "Invalid input")
        .join(", ")
    : typeof detail === "string"
      ? detail
      : `Request failed with status ${response.status}`;

  throw new Error(errorMessage);
}

export async function createBugReport(
  payload: BugReportPayload
): Promise<BugReportResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/v1/bug-reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Cannot connect to FaultLens backend. Check whether FastAPI is running on port 8001."
    );
  }

  if (!response.ok) await handleApiError(response);
  return response.json() as Promise<BugReportResponse>;
}

export async function analyzeError(
  payload: ErrorAnalysisRequest
): Promise<NormalizedError> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/v1/analyze-error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Cannot connect to the FaultLens error analysis service.");
  }

  if (!response.ok) await handleApiError(response);
  return response.json() as Promise<NormalizedError>;
}

export async function getBugReports(): Promise<BugReportResponse[]> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/v1/bug-reports`);
  } catch {
    throw new Error(
      "Cannot connect to FaultLens backend. Check whether FastAPI is running on port 8001."
    );
  }

  if (!response.ok) await handleApiError(response);
  return response.json() as Promise<BugReportResponse[]>;
}