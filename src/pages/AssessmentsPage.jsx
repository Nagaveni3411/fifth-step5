import { useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getAnalysisById, getLatestAnalysis, getSelectedAnalysisId, setSelectedAnalysisId } from "../lib/analysis";

function AssessmentsPage() {
  const location = useLocation();
  const queryId = useMemo(() => new URLSearchParams(location.search).get("id"), [location.search]);
  const effectiveId = queryId || getSelectedAnalysisId();
  const analysis = effectiveId ? getAnalysisById(effectiveId) || getLatestAnalysis() : getLatestAnalysis();

  useEffect(() => {
    if (queryId) {
      setSelectedAnalysisId(queryId);
    }
  }, [queryId]);

  if (!analysis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No analysis found</CardTitle>
          <CardDescription>Run an analysis from Practice to generate results.</CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            to="/app/practice"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Go to Practice
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analysis Summary</CardTitle>
          <CardDescription>
            {(analysis.company || "Target Company") + " - " + (analysis.role || "Target Role")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3">
            <span className="text-sm font-medium text-slate-700">Readiness Score</span>
            <span className="text-2xl font-bold text-primary">{analysis.readinessScore}/100</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
          <CardDescription>Detected from JD text using local heuristic analysis.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(analysis.extractedSkills).map(([category, skills]) => (
            <div key={category} className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{category}</p>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={`${category}-${skill}`}
                    className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Round-wise Preparation Checklist</CardTitle>
          <CardDescription>Template checklist adapted to detected stack.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(analysis.checklist).map(([round, items]) => (
            <div key={round} className="space-y-3">
              <p className="text-sm font-semibold text-slate-800">{round}</p>
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-Day Plan</CardTitle>
          <CardDescription>Preparation plan adapted to current skill requirements.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {analysis.plan.map((block) => (
            <div key={block.day} className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {block.day}: {block.focus}
              </p>
              <ul className="mt-3 space-y-2">
                {block.tasks.map((task) => (
                  <li key={task} className="text-sm text-slate-700">
                    - {task}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>10 Likely Interview Questions</CardTitle>
          <CardDescription>Generated from detected tech stack and role context.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2 text-sm text-slate-700">
            {analysis.questions.map((question, index) => (
              <li key={question}>
                {index + 1}. {question}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </section>
  );
}

export default AssessmentsPage;
