import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import {
  buildDefaultConfidenceMap,
  calculateAdjustedReadinessScore,
  getAllExtractedSkills,
  getAnalysisById,
  getLatestAnalysis,
  getSelectedAnalysisId,
  generateCompanyIntel,
  generateRoundMapping,
  setSelectedAnalysisId,
  updateHistoryEntry
} from "../lib/analysis";

function AssessmentsPage() {
  const location = useLocation();
  const queryId = useMemo(() => new URLSearchParams(location.search).get("id"), [location.search]);
  const [analysis, setAnalysis] = useState(null);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    const effectiveId = queryId || getSelectedAnalysisId();
    const loaded = effectiveId ? getAnalysisById(effectiveId) || getLatestAnalysis() : getLatestAnalysis();
    if (queryId) setSelectedAnalysisId(queryId);
    setAnalysis(loaded);
  }, [queryId]);

  useEffect(() => {
    if (!analysis) return;
    const defaultMap = buildDefaultConfidenceMap(analysis.extractedSkills || {});
    const mergedMap = { ...defaultMap, ...(analysis.skillConfidenceMap || {}) };
    const base = analysis.baseReadinessScore ?? analysis.readinessScore ?? 0;
    const companyIntel = analysis.companyIntel || generateCompanyIntel(analysis.company, analysis.jdText, analysis.extractedSkills);
    const roundMapping = analysis.roundMapping || generateRoundMapping(analysis.extractedSkills || {}, companyIntel);
    const isSameMap = JSON.stringify(mergedMap) === JSON.stringify(analysis.skillConfidenceMap || {});
    const hasIntel = Boolean(analysis.companyIntel);
    const hasRoundMapping = Boolean(analysis.roundMapping);
    if (isSameMap && hasIntel && hasRoundMapping && analysis.baseReadinessScore != null) return;

    const liveScore = calculateAdjustedReadinessScore(base, mergedMap);
    const patched = {
      ...analysis,
      baseReadinessScore: base,
      skillConfidenceMap: mergedMap,
      companyIntel,
      roundMapping,
      readinessScore: liveScore
    };
    setAnalysis(patched);
    updateHistoryEntry(analysis.id, {
      baseReadinessScore: base,
      skillConfidenceMap: mergedMap,
      companyIntel,
      roundMapping,
      readinessScore: liveScore
    });
  }, [analysis]);

  function handleConfidenceChange(skill, value) {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const nextMap = { ...(prev.skillConfidenceMap || {}), [skill]: value };
      const base = prev.baseReadinessScore ?? prev.readinessScore ?? 0;
      const nextScore = calculateAdjustedReadinessScore(base, nextMap);
      const next = { ...prev, skillConfidenceMap: nextMap, baseReadinessScore: base, readinessScore: nextScore };
      updateHistoryEntry(prev.id, {
        skillConfidenceMap: nextMap,
        baseReadinessScore: base,
        readinessScore: nextScore
      });
      return next;
    });
  }

  async function copyText(label, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(`${label} copied`);
      window.setTimeout(() => setCopyStatus(""), 1500);
    } catch {
      setCopyStatus("Copy failed");
      window.setTimeout(() => setCopyStatus(""), 1500);
    }
  }

  function downloadTxt(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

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

  const allSkills = getAllExtractedSkills(analysis.extractedSkills || {});
  const baseScore = analysis.baseReadinessScore ?? analysis.readinessScore ?? 0;
  const skillConfidenceMap = analysis.skillConfidenceMap || buildDefaultConfidenceMap(analysis.extractedSkills || {});
  const liveScore = calculateAdjustedReadinessScore(baseScore, skillConfidenceMap);
  const weakSkills = allSkills.filter((skill) => skillConfidenceMap[skill] !== "know").slice(0, 3);
  const companyIntel = analysis.companyIntel || generateCompanyIntel(analysis.company, analysis.jdText, analysis.extractedSkills);
  const roundMapping = analysis.roundMapping || generateRoundMapping(analysis.extractedSkills || {}, companyIntel);

  const planText = analysis.plan
    .map((day) => `${day.day} - ${day.focus}\n${day.tasks.map((task) => `- ${task}`).join("\n")}`)
    .join("\n\n");
  const checklistText = Object.entries(analysis.checklist)
    .map(([round, items]) => `${round}\n${items.map((item) => `- ${item}`).join("\n")}`)
    .join("\n\n");
  const questionsText = analysis.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  const combinedTxt = [
    `Company: ${analysis.company || "N/A"}`,
    `Role: ${analysis.role || "N/A"}`,
    `Base Readiness Score: ${baseScore}/100`,
    `Live Readiness Score: ${liveScore}/100`,
    "",
    "KEY SKILLS EXTRACTED",
    ...Object.entries(analysis.extractedSkills).map(([category, skills]) => `${category}: ${skills.join(", ")}`),
    "",
    "COMPANY INTEL",
    `Company: ${companyIntel.companyName}`,
    `Industry: ${companyIntel.industry}`,
    `Estimated size: ${companyIntel.sizeCategory}`,
    `Typical Hiring Focus: ${companyIntel.typicalHiringFocus}`,
    companyIntel.demoNote,
    "",
    "ROUND MAPPING",
    ...roundMapping.map((item) => `${item.round}\nWhy this round matters: ${item.whyThisMatters}`),
    "",
    "ROUND-WISE PREPARATION CHECKLIST",
    checklistText,
    "",
    "7-DAY PLAN",
    planText,
    "",
    "10 LIKELY INTERVIEW QUESTIONS",
    questionsText,
    "",
    `Action Next: ${weakSkills.length ? weakSkills.join(", ") : "No weak skills marked"}`
  ].join("\n");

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
            <div>
              <span className="text-sm font-medium text-slate-700">Readiness Score</span>
              <p className="text-xs text-slate-500">Base: {baseScore}/100 | live confidence-adjusted score</p>
            </div>
            <span className="text-2xl font-bold text-primary">{liveScore}/100</span>
          </div>
        </CardContent>
      </Card>

      {analysis.company ? (
        <Card>
          <CardHeader>
            <CardTitle>Company Intel</CardTitle>
            <CardDescription>Context generated from provided company name and JD keywords.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
              <p className="text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Company: </span>
                {companyIntel.companyName}
              </p>
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Industry: </span>
                {companyIntel.industry}
              </p>
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Estimated size: </span>
                {companyIntel.sizeCategory}
              </p>
              <div className="mt-3 rounded-md border border-indigo-100 bg-white p-3">
                <p className="text-sm font-semibold text-slate-900">Typical Hiring Focus</p>
                <p className="mt-1 text-sm text-slate-700">{companyIntel.typicalHiringFocus}</p>
              </div>
              <p className="mt-3 text-xs text-slate-500">{companyIntel.demoNote}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Round Mapping</CardTitle>
          <CardDescription>Dynamic interview flow based on company context and detected stack.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roundMapping.map((item, index) => (
              <div key={item.round} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="mt-1 h-3 w-3 rounded-full bg-primary" />
                  {index < roundMapping.length - 1 ? <span className="mt-1 h-full w-px bg-indigo-200" /> : null}
                </div>
                <div className="pb-3">
                  <p className="text-sm font-semibold text-slate-900">{item.round}</p>
                  <p className="mt-1 text-sm text-slate-700">Why this round matters: {item.whyThisMatters}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
          <CardDescription>Set confidence for each skill. Default is Need practice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(analysis.extractedSkills).map(([category, skills]) => (
            <div key={category} className="space-y-2">
              <p className="text-sm font-semibold text-slate-800">{category}</p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {skills.map((skill) => {
                  const confidence = skillConfidenceMap[skill] || "practice";
                  return (
                    <div
                      key={`${category}-${skill}`}
                      className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/40 px-3 py-2"
                    >
                      <span className="text-sm font-medium text-slate-800">{skill}</span>
                      <div className="inline-flex rounded-md border border-indigo-200 bg-white p-1">
                        <button
                          type="button"
                          onClick={() => handleConfidenceChange(skill, "know")}
                          className={`rounded px-2 py-1 text-xs font-semibold transition ${
                            confidence === "know" ? "bg-primary text-white" : "text-slate-600 hover:bg-indigo-50"
                          }`}
                        >
                          I know this
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfidenceChange(skill, "practice")}
                          className={`rounded px-2 py-1 text-xs font-semibold transition ${
                            confidence === "practice"
                              ? "bg-primary text-white"
                              : "text-slate-600 hover:bg-indigo-50"
                          }`}
                        >
                          Need practice
                        </button>
                      </div>
                    </div>
                  );
                })}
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

      <Card>
        <CardHeader>
          <CardTitle>Export Tools</CardTitle>
          <CardDescription>Copy or download your current analysis output.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => copyText("7-day plan", planText)}
              className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
            >
              Copy 7-day plan
            </button>
            <button
              type="button"
              onClick={() => copyText("Round checklist", checklistText)}
              className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
            >
              Copy round checklist
            </button>
            <button
              type="button"
              onClick={() => copyText("10 questions", questionsText)}
              className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
            >
              Copy 10 questions
            </button>
            <button
              type="button"
              onClick={() => downloadTxt(`analysis-${analysis.id}.txt`, combinedTxt)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Download as TXT
            </button>
          </div>
          {copyStatus ? <p className="text-sm text-emerald-700">{copyStatus}</p> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Action Next</CardTitle>
          <CardDescription>Prioritize weak skills before your next round.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Top weak skills: {weakSkills.length ? weakSkills.join(", ") : "No weak skills marked"}
            </p>
            <p className="mt-2 text-sm text-slate-700">Start Day 1 plan now.</p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default AssessmentsPage;
