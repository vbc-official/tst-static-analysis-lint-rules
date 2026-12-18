#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "118",
  "slug": "tst-static-analysis-lint-rules",
  "title": "Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks",
  "description": "Prevents recurring bug classes and architectural violations at edit/CI time by enabling strict TypeScript/mypy/pyright checks and custom ESLint or Ruff lint rules.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Language & Toolchain",
      "detail": "TypeScript/ESLint/Biome, Python/Ruff/mypy/pyright, Go/golangci-lint, or Rust/Clippy."
    },
    {
      "field": "Target Invariant",
      "detail": "Specific bug pattern, banned function, or import boundary to enforce."
    },
    {
      "field": "Current Config",
      "detail": "Existing `eslint.config.*`, `tsconfig.json`, `ruff.toml`, or `pyproject.toml`."
    },
    {
      "field": "Rollout Strategy",
      "detail": "Fix all existing violations now vs ratchet/suppress legacy files."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Identify High-Signal Rules or Architectural Boundaries",
      "actions": [
        "Audit recent bugs and review comments to pinpoint patterns detectable statically (e.g., `no-floating-promises`, `no-restricted-imports`, `B006` mutable defaults).",
        "Check if a built-in rule already exists before writing a custom AST rule."
      ]
    },
    {
      "stepTitle": "Configure or Author the Rule",
      "actions": [
        "Enable the rule in `eslint.config.*` / `ruff.toml` / `tsconfig.json` with a clear error message explaining *why* and what to use instead.",
        "If writing a custom ESLint rule, test both valid and invalid cases using `RuleTester`."
      ]
    },
    {
      "stepTitle": "Audit Existing Codebase Violations",
      "actions": [
        "Run the linter/typechecker across the repo to measure current violations.",
        "Fix genuine bugs immediately; for large legacy backlogs, apply targeted per-file overrides with a cleanup ticket rather than disabling globally."
      ]
    },
    {
      "stepTitle": "Enforce in Pre-Commit and CI Gates",
      "actions": [
        "Ensure CI runs lint and typecheck with `--max-warnings=0` or strict exit-on-error.",
        "Verify IDE integration picks up the updated config automatically."
      ]
    },
    {
      "stepTitle": "Verify Rule Triggers on Sample Violations",
      "actions": [
        "Test a temporary intentional violation locally to prove the new lint or typecheck gate catches it and prints the expected guidance.",
        "Revert the test violation and confirm the full lint and typecheck suite passes cleanly."
      ]
    }
  ],
  "rules": [
    "Zero-Warning Drift: CI should fail on new lint warnings (`--max-warnings=0`) so rules do not silently decay.",
    "Actionable Message Rule: Every custom or restricted-import rule must state the approved alternative in its message.",
    "Test-Your-Rule Law: Custom AST rules require `RuleTester` positive and negative test cases."
  ],
  "pitfalls": [
    "Turning on dozens of noisy formatting rules that conflict with Prettier/Ruff-format and frustrate developers.",
    "Using `// eslint-disable-next-line` without a comment explaining why the exception is safe.",
    "Enabling `strict` flags in `tsconfig.json` without verifying how CI builds and tests are affected."
  ],
  "checklist": [
    "Updated lint/typecheck configuration enforcing the target invariants.",
    "Custom rule tests (if a custom AST rule was written).",
    "Clean lint and typecheck pass across the codebase or scoped migration.",
    "CI step verified to fail on violations."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function renderFullPlaybook(payload) {
  const val = validateInput(payload || {});
  const out = [
    `# Playbook: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `Ready: ${val.ready} (${val.readinessPercent}%)`,
    "",
    "## Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((s, i) => {
    out.push(`${i + 1}. ${s.stepTitle}`);
    s.actions.forEach((a) => out.push(`   - ${a}`));
  });
  out.push("", "## Rules");
  SKILL_SPEC.rules.forEach((r) => out.push(`- ${r}`));
  return out.join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
