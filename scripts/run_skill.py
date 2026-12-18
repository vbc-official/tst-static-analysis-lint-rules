#!/usr/bin/env python3
"""Python runner and input validator for tst-static-analysis-lint-rules."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
