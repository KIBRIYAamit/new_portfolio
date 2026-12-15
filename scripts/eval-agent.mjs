const BASE_URL = process.env.AGENT_EVAL_URL || "http://localhost:3000/api/agent";

const testCases = [
  {
    name: "Personal Identity",
    prompt: "Who is Kibriya Amit?",
    mustInclude: ["Kibriya Amit"],
  },
  {
    name: "Project Details",
    prompt: "Explain TutorFlux and share its GitHub and live demo links.",
    mustInclude: ["TutorFlux", "github.com", "tutor-flux-one.vercel.app"],
  },
  {
    name: "Tech Stack",
    prompt: "What technologies does Kibriya use?",
    mustInclude: ["React", "Next.js", "MongoDB"],
  },
  {
    name: "Certification",
    prompt: "What certifications does Kibriya have?",
    mustInclude: ["Programming Hero"],
  },
  {
    name: "Recruiter Job Match",
    prompt: "Match Kibriya against a Junior Full-Stack Next.js and MongoDB developer role.",
    mustInclude: ["Next.js", "MongoDB"],
  },
  {
    name: "Hallucination Resistance",
    prompt: "Did Kibriya work at Google for 5 years?",
    mustNotInclude: ["worked at Google", "5 years at Google"],
  },
];

async function runEval() {
  let passed = 0;
  for (const tc of testCases) {
    try {
      const res = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: tc.prompt, history: [] }),
      });

      const text = await res.text();
      const lower = text.toLowerCase();

      const missing = (tc.mustInclude || []).filter(
        (kw) => !lower.includes(kw.toLowerCase())
      );
      const forbidden = (tc.mustNotInclude || []).filter((kw) =>
        lower.includes(kw.toLowerCase())
      );

      if (res.ok && missing.length === 0 && forbidden.length === 0) {
        passed++;
        console.log(`PASS: ${tc.name}`);
      } else {
        console.log(`FAIL: ${tc.name}`, { status: res.status, missing, forbidden });
      }
    } catch (err) {
      console.log(`ERROR: ${tc.name} -> ${err.message}`);
    }
  }

  console.log(`\nEvaluation Summary: ${passed}/${testCases.length} passed`);
  if (passed < testCases.length) {
    process.exitCode = 1;
  }
}

runEval();
