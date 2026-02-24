const STORAGE_KEY = "placement_analysis_history_v1";
const SELECTED_KEY = "placement_selected_analysis_id_v1";

const SKILL_CATEGORIES = {
  "Core CS": ["DSA", "OOP", "DBMS", "OS", "Networks"],
  Languages: ["Java", "Python", "JavaScript", "TypeScript", "C", "C++", "C#", "Go"],
  Web: ["React", "Next.js", "Node.js", "Express", "REST", "GraphQL"],
  Data: ["SQL", "MongoDB", "PostgreSQL", "MySQL", "Redis"],
  "Cloud/DevOps": ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Linux"],
  Testing: ["Selenium", "Cypress", "Playwright", "JUnit", "PyTest"]
};

const SKILL_PATTERNS = {
  DSA: /\bdsa\b|\bdata structures?\b|\balgorithms?\b/i,
  OOP: /\boop\b|\bobject[- ]oriented\b/i,
  DBMS: /\bdbms\b|\bdatabase management\b/i,
  OS: /\bos\b|\boperating systems?\b/i,
  Networks: /\bnetworks?\b|\bnetworking\b/i,
  Java: /\bjava\b/i,
  Python: /\bpython\b/i,
  JavaScript: /\bjavascript\b|\bjs\b/i,
  TypeScript: /\btypescript\b|\bts\b/i,
  C: /\bc\b(?!\+\+|#)/i,
  "C++": /\bc\+\+\b/i,
  "C#": /\bc#\b|\bcsharp\b/i,
  Go: /\bgo(lang)?\b/i,
  React: /\breact\b/i,
  "Next.js": /\bnext\.?js\b/i,
  "Node.js": /\bnode\.?js\b/i,
  Express: /\bexpress\b/i,
  REST: /\brest\b|\brestful\b/i,
  GraphQL: /\bgraphql\b/i,
  SQL: /\bsql\b/i,
  MongoDB: /\bmongodb\b|\bmongo\b/i,
  PostgreSQL: /\bpostgresql\b|\bpostgres\b/i,
  MySQL: /\bmysql\b/i,
  Redis: /\bredis\b/i,
  AWS: /\baws\b|\bamazon web services\b/i,
  Azure: /\bazure\b/i,
  GCP: /\bgcp\b|\bgoogle cloud\b/i,
  Docker: /\bdocker\b/i,
  Kubernetes: /\bkubernetes\b|\bk8s\b/i,
  "CI/CD": /\bci\/cd\b|\bcontinuous integration\b|\bcontinuous delivery\b/i,
  Linux: /\blinux\b/i,
  Selenium: /\bselenium\b/i,
  Cypress: /\bcypress\b/i,
  Playwright: /\bplaywright\b/i,
  JUnit: /\bjunit\b/i,
  PyTest: /\bpytest\b/i
};

const QUESTION_BANK = {
  SQL: "Explain indexing in SQL and when it improves query performance.",
  React: "Compare state management options in React and when you would choose each.",
  DSA: "How would you optimize search operations in sorted data?",
  "Node.js": "How does Node.js handle concurrency with the event loop?",
  "System Design":
    "Design a scalable notification service and explain tradeoffs for reliability and latency.",
  Docker: "How do you reduce Docker image size while keeping builds reproducible?",
  Kubernetes: "How do readiness and liveness probes differ in Kubernetes?",
  REST: "How do you design idempotent REST endpoints for retry-safe operations?",
  GraphQL: "What are the tradeoffs between GraphQL and REST for frontend-heavy products?",
  AWS: "How would you design a fault-tolerant backend on AWS for high traffic spikes?",
  Python: "How do Python generators help in memory-efficient data processing?",
  Java: "How does JVM memory management influence performance tuning decisions?",
  OOP: "How do abstraction and polymorphism improve maintainability in large codebases?",
  DBMS: "What is normalization and when would you intentionally denormalize data?",
  OS: "How do context switching and scheduling affect system performance?",
  Networks: "What happens during TLS handshake and why does it matter in APIs?",
  TypeScript: "How do discriminated unions improve type safety in complex UI states?",
  MongoDB: "When would you choose MongoDB over a relational database for product features?",
  PostgreSQL: "How do transactions and isolation levels help avoid data anomalies?",
  MySQL: "How would you diagnose and fix slow MySQL queries in production?",
  Redis: "When should Redis be used as cache versus primary data store?",
  Linux: "Which Linux commands do you rely on to debug backend issues quickly?",
  Selenium: "What testing scenarios are best automated with Selenium?",
  Cypress: "How do you structure Cypress tests to avoid flaky end-to-end suites?",
  Playwright: "What advantages does Playwright offer for cross-browser testing?",
  JUnit: "How do you design maintainable JUnit tests for service-layer logic?",
  PyTest: "How do fixtures in PyTest improve test readability and reuse?",
  "Next.js": "How do SSR and SSG in Next.js impact performance and SEO?",
  Express: "How do you structure middleware in Express for auth and error handling?",
  Go: "How do goroutines and channels help build concurrent services in Go?"
};

const ENTERPRISE_COMPANIES = [
  "amazon",
  "infosys",
  "tcs",
  "tata consultancy services",
  "wipro",
  "accenture",
  "cognizant",
  "ibm",
  "google",
  "microsoft",
  "meta",
  "oracle"
];

const MID_SIZE_COMPANIES = ["zoho", "razorpay", "freshworks", "postman", "atlassian", "swiggy", "zomato"];

function uniq(items) {
  return [...new Set(items)];
}

export function extractSkills(jdText = "") {
  const extracted = {};
  const normalized = jdText.toLowerCase();

  Object.entries(SKILL_CATEGORIES).forEach(([category, skills]) => {
    const matched = skills.filter((skill) => {
      const pattern = SKILL_PATTERNS[skill];
      if (pattern) {
        return pattern.test(normalized);
      }
      return normalized.includes(skill.toLowerCase());
    });
    if (matched.length > 0) {
      extracted[category] = matched;
    }
  });

  if (Object.keys(extracted).length === 0) {
    extracted.General = ["General fresher stack"];
  }

  return extracted;
}

function flattenSkills(extractedSkills) {
  return uniq(Object.values(extractedSkills).flat());
}

export function getAllExtractedSkills(extractedSkills) {
  return flattenSkills(extractedSkills);
}

export function buildDefaultConfidenceMap(extractedSkills) {
  return flattenSkills(extractedSkills).reduce((acc, skill) => {
    acc[skill] = "practice";
    return acc;
  }, {});
}

export function calculateAdjustedReadinessScore(baseReadinessScore, skillConfidenceMap) {
  const base = Number.isFinite(baseReadinessScore) ? baseReadinessScore : 0;
  const delta = Object.values(skillConfidenceMap || {}).reduce((sum, value) => {
    if (value === "know") return sum + 2;
    return sum - 2;
  }, 0);
  return Math.max(0, Math.min(100, base + delta));
}

export function generateCompanyIntel(company, jdText = "", extractedSkills = {}) {
  const companyName = (company || "").trim();
  const normalizedCompany = companyName.toLowerCase();
  const jd = (jdText || "").toLowerCase();
  const allSkills = flattenSkills(extractedSkills);

  const industry = (() => {
    if (/\b(fintech|bank|payments|insurance)\b/i.test(jd) || /pay|bank|finance/.test(normalizedCompany)) {
      return "Financial Technology";
    }
    if (/\b(healthcare|hospital|medical|pharma)\b/i.test(jd) || /health|med|pharma/.test(normalizedCompany)) {
      return "Healthcare Technology";
    }
    if (/\b(e-?commerce|retail|marketplace)\b/i.test(jd) || /mart|shop|commerce/.test(normalizedCompany)) {
      return "E-commerce";
    }
    if (allSkills.some((skill) => ["AWS", "Azure", "GCP", "Docker", "Kubernetes"].includes(skill))) {
      return "Cloud and Platform Engineering";
    }
    return "Technology Services";
  })();

  const sizeCategory = (() => {
    if (!companyName) return "Startup (<200)";
    if (ENTERPRISE_COMPANIES.some((name) => normalizedCompany.includes(name))) return "Enterprise (2000+)";
    if (MID_SIZE_COMPANIES.some((name) => normalizedCompany.includes(name))) return "Mid-size (200-2000)";
    return "Startup (<200)";
  })();

  const typicalHiringFocus =
    sizeCategory === "Enterprise (2000+)"
      ? "Structured DSA rounds with strong emphasis on core CS fundamentals and consistency under timed evaluations."
      : "Practical problem solving, ownership mindset, and stack depth with project execution clarity.";

  return {
    companyName: companyName || "Unknown Company",
    industry,
    sizeCategory,
    typicalHiringFocus,
    demoNote: "Demo Mode: Company intel generated heuristically."
  };
}

export function generateRoundMapping(extractedSkills, companyIntel) {
  const skills = flattenSkills(extractedSkills);
  const has = (skill) => skills.includes(skill);
  const isEnterprise = (companyIntel?.sizeCategory || "").startsWith("Enterprise");

  if (isEnterprise && has("DSA")) {
    return [
      {
        round: "Round 1: Online Test (DSA + Aptitude)",
        whyThisMatters:
          "This screens speed, accuracy, and baseline reasoning before deeper interview investment."
      },
      {
        round: "Round 2: Technical (DSA + Core CS)",
        whyThisMatters:
          "Interviewers validate problem-solving depth and fundamentals needed for large-scale engineering teams."
      },
      {
        round: "Round 3: Tech + Projects",
        whyThisMatters:
          "Project discussions prove applied engineering judgment beyond textbook answers."
      },
      {
        round: "Round 4: HR",
        whyThisMatters:
          "Final alignment on communication, ownership, and long-term team fit."
      }
    ];
  }

  if (!isEnterprise && (has("React") || has("Node.js") || has("Next.js") || has("Express"))) {
    return [
      {
        round: "Round 1: Practical Coding",
        whyThisMatters: "Startups prioritize execution speed and ability to ship working solutions quickly."
      },
      {
        round: "Round 2: System Discussion",
        whyThisMatters: "This checks design tradeoffs, architecture thinking, and ownership in ambiguous scenarios."
      },
      {
        round: "Round 3: Culture Fit",
        whyThisMatters: "Small teams need strong collaboration and accountability from day one."
      }
    ];
  }

  return [
    {
      round: "Round 1: Aptitude + Coding Basics",
      whyThisMatters: "Builds confidence on fundamentals and shortlisting criteria."
    },
    {
      round: "Round 2: Technical Interview",
      whyThisMatters: "Evaluates your skill depth, debugging approach, and engineering clarity."
    },
    {
      round: "Round 3: Project and Behavioral",
      whyThisMatters: "Connects technical capability with real delivery experience and team fit."
    }
  ];
}

export function computeReadinessScore({ extractedSkills, company, role, jdText }) {
  const detectedCategoryCount = Object.keys(extractedSkills).filter((key) => key !== "General").length;
  let score = 35;
  score += Math.min(detectedCategoryCount * 5, 30);
  if ((company || "").trim()) score += 10;
  if ((role || "").trim()) score += 10;
  if ((jdText || "").length > 800) score += 10;
  return Math.min(score, 100);
}

export function generateChecklist(extractedSkills) {
  const skills = flattenSkills(extractedSkills);
  const has = (skill) => skills.includes(skill);

  const round1 = [
    "Revise percentages, ratios, probability, and data interpretation basics.",
    "Practice 25 timed aptitude questions with error analysis.",
    "Prepare concise self-introduction and role-fit statement.",
    "Review resume bullets and quantify impact for top 3 projects.",
    "Revise core syntax and complexity basics for your primary language."
  ];

  if (has("Python") || has("Java") || has("JavaScript")) {
    round1.push("Revise language-specific standard library patterns used in coding rounds.");
  }

  const round2 = [
    "Solve arrays, strings, hashing, and binary search questions under time limits.",
    "Practice recursion + dynamic programming with dry-run explanation.",
    "Revise OOP pillars with practical class design examples.",
    "Revise DBMS normalization, joins, indexing, and transactions.",
    "Review OS processes, threads, synchronization, and deadlocks."
  ];
  if (has("Networks")) round2.push("Revise HTTP, TCP/IP basics, and request lifecycle.");
  if (has("SQL")) round2.push("Practice SQL query writing for joins, group by, and subqueries.");

  const round3 = [
    "Prepare architecture walkthrough for one major project in 5 minutes.",
    "Explain tradeoffs and failures handled in your implementation.",
    "Map project tech stack decisions to business outcomes.",
    "Prepare two debugging stories with root-cause analysis.",
    "Prepare one scalability improvement you would implement next."
  ];
  if (has("React") || has("Next.js")) round3.push("Revise component state flow, rendering, and performance optimization.");
  if (has("Node.js") || has("Express")) round3.push("Revise API validation, auth middleware, and async error handling.");
  if (has("AWS") || has("Docker") || has("Kubernetes")) round3.push("Revise deployment pipeline and incident handling strategy.");

  const round4 = [
    "Prepare STAR-format answers for ownership, conflict, and deadlines.",
    "Prepare why-this-company and why-this-role responses.",
    "List 3 strengths and 1 growth area with real examples.",
    "Prepare compensation and relocation responses professionally.",
    "Prepare thoughtful questions for interviewer and hiring manager."
  ];
  if (has("General fresher stack")) {
    round4.push("Prepare learning roadmap to ramp up quickly in first 90 days.");
  }

  return {
    "Round 1: Aptitude / Basics": round1.slice(0, 8),
    "Round 2: DSA + Core CS": round2.slice(0, 8),
    "Round 3: Tech interview (projects + stack)": round3.slice(0, 8),
    "Round 4: Managerial / HR": round4.slice(0, 8)
  };
}

export function generatePlan(extractedSkills) {
  const skills = flattenSkills(extractedSkills);
  const has = (skill) => skills.includes(skill);

  return [
    {
      day: "Day 1-2",
      focus: "Basics + core CS",
      tasks: uniq([
        "Revise OOP, DBMS, OS, and networking fundamentals.",
        has("SQL") ? "Practice SQL joins, indexing, and query optimization." : "Revise DBMS with schema design exercises.",
        has("Linux") ? "Practice Linux navigation and process monitoring commands." : "Revise command-line fundamentals."
      ])
    },
    {
      day: "Day 3-4",
      focus: "DSA + coding practice",
      tasks: uniq([
        "Practice arrays, strings, linked lists, and binary search.",
        "Solve 4 timed medium-level coding questions each day.",
        has("DSA") ? "Revise complexity analysis and optimization patterns." : "Focus on problem-solving template drills."
      ])
    },
    {
      day: "Day 5",
      focus: "Project + resume alignment",
      tasks: uniq([
        "Align resume bullets to JD keywords and measurable outcomes.",
        has("React") ? "Revise React component architecture and state management." : null,
        has("Node.js") ? "Revise backend API architecture and error handling." : null,
        has("AWS") || has("Azure") || has("GCP") ? "Map project deployment flow and cloud choices." : null
      ].filter(Boolean))
    },
    {
      day: "Day 6",
      focus: "Mock interview questions",
      tasks: uniq([
        "Run one technical mock and one HR mock interview.",
        has("System Design") || has("Docker") || has("Kubernetes")
          ? "Practice system design answers with tradeoffs."
          : "Practice project deep-dive answers with architecture clarity.",
        has("Testing") || has("Selenium") || has("Cypress") || has("Playwright")
          ? "Prepare quality and testing strategy examples."
          : "Prepare debugging and incident response examples."
      ])
    },
    {
      day: "Day 7",
      focus: "Revision + weak areas",
      tasks: uniq([
        "Review mistakes from coding and aptitude sessions.",
        "Revise weakest two topics and solve targeted questions.",
        "Finalize interview notes and rapid revision sheet."
      ])
    }
  ];
}

export function generateQuestions(extractedSkills) {
  const skills = flattenSkills(extractedSkills);
  const picked = [];

  skills.forEach((skill) => {
    const q = QUESTION_BANK[skill];
    if (q) picked.push(q);
  });

  if (skills.includes("General fresher stack")) {
    picked.push("How would you structure a 30-day learning plan to become project-ready?");
    picked.push("How do you approach debugging when you cannot reproduce a bug consistently?");
  }

  const fallback = [
    "Describe one challenging bug you fixed and how you validated the fix.",
    "How do you prioritize tasks when deadlines overlap?",
    "Explain a project decision where you balanced speed vs quality.",
    "How would you improve your latest project for production reliability?",
    "What metrics would you track to measure software quality?"
  ];

  return uniq([...picked, ...fallback]).slice(0, 10);
}

export function createAnalysisEntry({ company, role, jdText }) {
  const extractedSkills = extractSkills(jdText);
  const checklist = generateChecklist(extractedSkills);
  const plan = generatePlan(extractedSkills);
  const questions = generateQuestions(extractedSkills);
  const readinessScore = computeReadinessScore({ extractedSkills, company, role, jdText });
  const companyIntel = generateCompanyIntel(company, jdText, extractedSkills);
  const roundMapping = generateRoundMapping(extractedSkills, companyIntel);

  return {
    id: `analysis_${Date.now()}`,
    createdAt: new Date().toISOString(),
    company: (company || "").trim(),
    role: (role || "").trim(),
    jdText,
    extractedSkills,
    plan,
    checklist,
    questions,
    companyIntel,
    roundMapping,
    readinessScore,
    baseReadinessScore: readinessScore,
    skillConfidenceMap: buildDefaultConfidenceMap(extractedSkills)
  };
}

export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToHistory(entry) {
  const existing = getHistory();
  const next = [entry, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  localStorage.setItem(SELECTED_KEY, entry.id);
  return next;
}

export function updateHistoryEntry(entryId, patch) {
  const existing = getHistory();
  const next = existing.map((item) => (item.id === entryId ? { ...item, ...patch } : item));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next.find((item) => item.id === entryId) || null;
}

export function setSelectedAnalysisId(id) {
  localStorage.setItem(SELECTED_KEY, id);
}

export function getSelectedAnalysisId() {
  return localStorage.getItem(SELECTED_KEY);
}

export function getAnalysisById(id) {
  if (!id) return null;
  const history = getHistory();
  return history.find((item) => item.id === id) || null;
}

export function getLatestAnalysis() {
  return getHistory()[0] || null;
}
