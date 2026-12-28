
export type BugStatus = "pending" | "analyzing" | "analyzed" | "resolved" | "failed";

export type BugSeverity = "low" | "medium" | "high" | "critical";

export interface BugReport {
  id: string;
  title: string;
  description: string;
  errorLog: string;
  status: BugStatus;
  severity?: BugSeverity;
  createdAt: string;
}

export interface AnalysisResult {
  summary: string;
  rootCause: string;
  suggestedFixes: string[];
  relatedDefects: string[];
  confidence: number;
}
