
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

import ParserAgent from "./pages/agents/ParserAgent";
import TriageAgent from "./pages/agents/TriageAgent";
import RootCauseAgent from "./pages/agents/RootCauseAgent";
import FixRecommendationAgent from "./pages/agents/FixRecommendationAgent";
import DuplicateDetectionAgent from "./pages/agents/DuplicateDetectionAgent";

import Dashboard from "./pages/Dashboard";
import BugAnalysis from "./pages/BugAnalysis";
import History from "./pages/History";
import Settings from "./pages/Settings";

import { DiagnosisProvider } from "./context/DiagnosisContext";

function App() {
  return (
    <DiagnosisProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#080B14] text-white">
          <Sidebar />

          <div className="ml-64 min-h-screen">
            <Header />

            <main className="p-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/analysis" element={<BugAnalysis />} />

                <Route path="/agents/parser" element={<ParserAgent />} />
                <Route path="/agents/triage" element={<TriageAgent />} />

                <Route
                  path="/agents/root-cause"
                  element={<RootCauseAgent />}
                />

                <Route
                  path="/agents/duplicates"
                  element={<DuplicateDetectionAgent />}
                />

                <Route
                  path="/agents/fix-recommendation"
                  element={<FixRecommendationAgent />}
                />

                <Route path="/history" element={<History />} />
                <Route path="/settings" element={<Settings />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </DiagnosisProvider>
  );
}

export default App;
