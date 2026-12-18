import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
