import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getHistory, setSelectedAnalysisId } from "../lib/analysis";

function ResourcesPage() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  function openResult(id) {
    setSelectedAnalysisId(id);
    navigate(`/results?id=${id}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>History</CardTitle>
        <CardDescription>Saved analyses from localStorage. Click any entry to open results.</CardDescription>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4 text-sm text-slate-700">
            No history yet. Run a JD analysis from Practice.
          </div>
        ) : (
          <ul className="space-y-3">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-3 rounded-lg border border-indigo-100 bg-white px-4 py-3 md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {entry.company || "Unknown Company"} - {entry.role || "Unknown Role"}
                  </p>
                  <p className="text-xs text-slate-500">{new Date(entry.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-primary">{entry.readinessScore}/100</span>
                  <button
                    type="button"
                    onClick={() => openResult(entry.id)}
                    className="rounded-lg border border-indigo-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
                  >
                    Open /results
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default ResourcesPage;
