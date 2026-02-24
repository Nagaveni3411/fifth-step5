import { useEffect, useMemo, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";

function DashboardPage() {
  const [animateProgress, setAnimateProgress] = useState(false);
  const readinessScore = 72;
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = useMemo(
    () => circumference - (readinessScore / 100) * circumference,
    [circumference, readinessScore]
  );

  const skillData = [
    { skill: "DSA", value: 75 },
    { skill: "System Design", value: 60 },
    { skill: "Communication", value: 80 },
    { skill: "Resume", value: 85 },
    { skill: "Aptitude", value: 70 }
  ];

  const practiceCompleted = 3;
  const practiceTotal = 10;
  const practiceProgress = (practiceCompleted / practiceTotal) * 100;

  const weeklySolved = 12;
  const weeklyTarget = 20;
  const weeklyProgress = (weeklySolved / weeklyTarget) * 100;
  const activeDays = [true, true, false, true, true, false, true];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const assessments = [
    { title: "DSA Mock Test", time: "Tomorrow, 10:00 AM" },
    { title: "System Design Review", time: "Wed, 2:00 PM" },
    { title: "HR Interview Prep", time: "Friday, 11:00 AM" }
  ];

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimateProgress(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Overall Readiness</CardTitle>
          <CardDescription>Current placement readiness score</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <div className="relative h-56 w-56">
            <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
              <circle cx="110" cy="110" r={radius} strokeWidth="18" className="fill-none stroke-indigo-100" />
              <circle
                cx="110"
                cy="110"
                r={radius}
                strokeWidth="18"
                strokeLinecap="round"
                className="fill-none stroke-primary transition-all duration-700 ease-in-out"
                strokeDasharray={circumference}
                strokeDashoffset={animateProgress ? dashOffset : circumference}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-4xl font-bold text-slate-900">{readinessScore}/100</p>
              <p className="mt-2 text-sm text-slate-600">Readiness Score</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skill Breakdown</CardTitle>
          <CardDescription>Performance across core placement areas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillData}>
                <PolarGrid stroke="#c7d2fe" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#334155", fontSize: 12 }} />
                <Radar
                  dataKey="value"
                  stroke="hsl(245 58% 51%)"
                  fill="hsl(245 58% 51%)"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Continue Practice</CardTitle>
          <CardDescription>Pick up your latest session</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-sm text-slate-600">Last Topic</p>
            <p className="text-xl font-semibold text-slate-900">Dynamic Programming</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>{practiceCompleted}/{practiceTotal} completed</span>
              <span>{Math.round(practiceProgress)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-indigo-100">
              <div
                className="h-2.5 rounded-full bg-primary transition-all duration-500 ease-in-out"
                style={{ width: `${practiceProgress}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Continue
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Goals</CardTitle>
          <CardDescription>Problems Solved: {weeklySolved}/{weeklyTarget} this week</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-indigo-100">
              <div
                className="h-2.5 rounded-full bg-primary transition-all duration-500 ease-in-out"
                style={{ width: `${weeklyProgress}%` }}
              />
            </div>
            <p className="text-sm text-slate-600">{Math.round(weeklyProgress)}% of weekly target completed</p>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day, index) => (
              <div key={day} className="flex flex-col items-center gap-2">
                <span
                  className={`h-7 w-7 rounded-full border ${
                    activeDays[index] ? "border-primary bg-primary" : "border-indigo-200 bg-indigo-50"
                  }`}
                />
                <span className="text-xs text-slate-500">{day}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Upcoming Assessments</CardTitle>
          <CardDescription>Your scheduled prep events</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {assessments.map((assessment) => (
              <li
                key={assessment.title}
                className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50/40 px-4 py-3"
              >
                <p className="font-medium text-slate-900">{assessment.title}</p>
                <p className="text-sm text-slate-600">{assessment.time}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}

export default DashboardPage;
