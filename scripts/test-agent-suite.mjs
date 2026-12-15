import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

function testProjectDeepKnowledge() {
  const projects = JSON.parse(
    fs.readFileSync(path.join(root, "src/data/projects.json"), "utf8")
  );
  assert.ok(Array.isArray(projects) && projects.length >= 11, "Expected >= 11 projects");

  for (const p of projects) {
    assert.ok(p.slug, `Missing slug on ${p.title}`);
    assert.ok(p.problem, `Missing problem on ${p.slug}`);
    assert.ok(p.solution, `Missing solution on ${p.slug}`);
    assert.ok(p.status, `Missing status on ${p.slug}`);
    assert.ok(p.architecture?.description, `Missing architecture on ${p.slug}`);
    assert.ok(Array.isArray(p.myContribution) && p.myContribution.length > 0, `Missing myContribution on ${p.slug}`);
  }
  console.log("PASS: Deep project knowledge fields");
}

function testMongoMappingPreservesFields() {
  const src = fs.readFileSync(path.join(root, "src/lib/portfolioData.ts"), "utf8");
  for (const field of [
    "problem",
    "solution",
    "status",
    "architecture",
    "technicalChallenges",
    "myContribution",
    "learningOutcomes",
    "highlights",
    "techDetails",
  ]) {
    assert.ok(src.includes(field), `portfolioData.ts missing ${field} mapping`);
  }
  console.log("PASS: MongoDB project mapping preserves all fields");
}

function testProfileSyncWithSeed() {
  const seed = fs.readFileSync(path.join(root, "scripts/seed-portfolio.mjs"), "utf8");
  for (const field of ["professionalSummary", "developmentInterests", "careerInterests"]) {
    assert.ok(seed.includes(field), `seed-portfolio.mjs missing ${field}`);
  }
  console.log("PASS: Profile synchronization in seed script");
}

function testHistoryDeduplication() {
  const ui = fs.readFileSync(path.join(root, "src/components/ui/PersonalAgent.tsx"), "utf8");
  assert.ok(ui.includes("history: baseMessages.slice(-6)"), "PersonalAgent should send prior messages only");

  const route = fs.readFileSync(path.join(root, "src/app/api/agent/route.ts"), "utf8");
  assert.ok(route.includes("lastHistory.content.trim() === message"), "route.ts should deduplicate trailing user message");
  console.log("PASS: Conversation history deduplication");
}

function testSharedContactService() {
  const contactRoute = fs.readFileSync(path.join(root, "src/app/api/contact/route.ts"), "utf8");
  const agentRoute = fs.readFileSync(path.join(root, "src/app/api/agent/route.ts"), "utf8");
  assert.ok(contactRoute.includes("saveContactSubmission"), "/api/contact should use shared contactService");
  assert.ok(agentRoute.includes("saveContactSubmission"), "agent saveContactMessage should use shared contactService");
  assert.ok(agentRoute.includes("confirmed"), "saveContactMessage should require explicit confirmation");
  console.log("PASS: Shared contact validation & confirmation");
}

function testNoHardcodedSkillsInFallback() {
  const agentRoute = fs.readFileSync(path.join(root, "src/app/api/agent/route.ts"), "utf8");
  assert.ok(!agentRoute.includes("BUILT_IN_SKILLS"), "route.ts should not duplicate BUILT_IN_SKILLS");
  assert.ok(agentRoute.includes("Engineering Technologies"), "Fallback should separate engineering technologies");
  assert.ok(agentRoute.includes("AI-Assisted Tools"), "Fallback should separate AI-assisted tools");
  console.log("PASS: Dynamic technology classification in fallback");
}

testProjectDeepKnowledge();
testMongoMappingPreservesFields();
testProfileSyncWithSeed();
testHistoryDeduplication();
testSharedContactService();
testNoHardcodedSkillsInFallback();
console.log("\nAll 6 agent audit tests passed!");
