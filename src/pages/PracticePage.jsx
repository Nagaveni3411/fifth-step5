import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { createAnalysisEntry, saveToHistory } from "../lib/analysis";

function PracticePage() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");

  function handleAnalyze(event) {
    event.preventDefault();
    if (!jdText.trim()) {
      setError("Paste job description text to run analysis.");
      return;
    }

    const entry = createAnalysisEntry({ company, role, jdText });
    saveToHistory(entry);
    setError("");
    navigate(`/results?id=${entry.id}`);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>JD Analyzer</CardTitle>
          <CardDescription>
            Paste the job description to generate skill extraction, readiness score, prep checklist, and interview
            questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Company</span>
                <input
                  type="text"
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  className="w-full rounded-lg border border-indigo-100 bg-white px-4 py-2.5 text-sm outline-none ring-primary transition focus:ring-2"
                  placeholder="e.g., KodNest"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Role</span>
                <input
                  type="text"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-lg border border-indigo-100 bg-white px-4 py-2.5 text-sm outline-none ring-primary transition focus:ring-2"
                  placeholder="e.g., Software Engineer Intern"
                />
              </label>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-700">Job Description</span>
              <textarea
                rows={14}
                value={jdText}
                onChange={(event) => setJdText(event.target.value)}
                className="w-full rounded-lg border border-indigo-100 bg-white px-4 py-3 text-sm outline-none ring-primary transition focus:ring-2"
                placeholder="Paste full JD text here..."
              />
            </label>

            {error ? <p className="text-sm font-medium text-rose-600">{error}</p> : null}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Analyze JD
              </button>
              <button
                type="button"
                onClick={() => navigate("/history")}
                className="inline-flex rounded-lg border border-indigo-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
              >
                View History
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default PracticePage;
