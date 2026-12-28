import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

import {
  diagnoseError,
  diagnoseErrorForReport,
} from "../services/diagnosisApi";
import type {
  DiagnosisRequest,
  DiagnosisResponse,
} from "../services/diagnosisApi";

interface DiagnosisContextType {
  result: DiagnosisResponse | null;
  loading: boolean;
  error: string;
  runDiagnosis: (
    payload: DiagnosisRequest,
    reportId?: string
  ) => Promise<boolean>;
  clearDiagnosis: () => void;
}

const DiagnosisContext = createContext<DiagnosisContextType | undefined>(
  undefined
);

export function DiagnosisProvider({ children }: { children: ReactNode }) {
  const [result, setResult] = useState<DiagnosisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runDiagnosis = async (
    payload: DiagnosisRequest,
    reportId?: string
  ): Promise<boolean> => {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = reportId
        ? await diagnoseErrorForReport(reportId, payload)
        : await diagnoseError(payload);

      setResult(response);
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete diagnosis."
      );
      console.error("FaultLens diagnosis failed:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const clearDiagnosis = () => {
    setResult(null);
    setError("");
  };

  return (
    <DiagnosisContext.Provider
      value={{ result, loading, error, runDiagnosis, clearDiagnosis }}
    >
      {children}
    </DiagnosisContext.Provider>
  );
}

export function useDiagnosis() {
  const context = useContext(DiagnosisContext);

  if (!context) {
    throw new Error("useDiagnosis must be used inside DiagnosisProvider.");
  }

  return context;
}
