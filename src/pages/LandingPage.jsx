import { BarChart3, Code2, Video } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    title: "Practice Problems",
    description: "Solve role-based coding and aptitude questions daily.",
    icon: Code2
  },
  {
    title: "Mock Interviews",
    description: "Simulate technical and HR rounds with timed sessions.",
    icon: Video
  },
  {
    title: "Track Progress",
    description: "Monitor growth trends and identify skill gaps early.",
    icon: BarChart3
  }
];

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-20">
        <section className="mb-16 rounded-2xl border border-indigo-100 bg-white px-8 py-16 shadow-sm md:px-16">
          <h1 className="mb-6 max-w-3xl text-4xl font-bold leading-tight text-slate-900 md:text-6xl">
            Ace Your Placement
          </h1>
          <p className="mb-10 max-w-2xl text-lg text-slate-600">
            Practice, assess, and prepare for your dream job
          </p>
          <Link
            to="/app/dashboard"
            className="inline-flex items-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Get Started
          </Link>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <article key={title} className="rounded-xl border border-indigo-100 bg-white p-6 shadow-sm">
              <div className="mb-4 inline-flex rounded-lg bg-indigo-50 p-3 text-primary">
                <Icon size={20} />
              </div>
              <h2 className="mb-2 text-xl font-semibold text-slate-900">{title}</h2>
              <p className="text-sm text-slate-600">{description}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-indigo-100 bg-white py-5 text-center text-sm text-slate-500">
        (c) {new Date().getFullYear()} Placement Readiness Platform. All rights reserved.
      </footer>
    </div>
  );
}

export default LandingPage;
