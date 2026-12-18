---
name: tst-static-analysis-lint-rules
description: >-
  Use when: The same class of bug (floating promises, unsafe `any`, banned APIs, cross-layer imports) keeps reappearing in code reviews. Prevents recurring bug classes and architectural violations at edit/CI time by enabling strict TypeScript/mypy/pyright checks and custom ESLint or Ruff lint rules. Produces: Updated lint/typecheck configuration enforcing the target invariants. | Kích hoạt khi cần: Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh - Ngăn chặn các nhóm lỗi lặp lại và vi phạm kiến trúc ngay lúc viết code hoặc CI bằng TypeScript/mypy/pyright nghiêm ngặt kết hợp luật ESLint và Ruff tùy chỉnh..
---

# Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks (Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-static-analysis-lint-rules`
> **VI Summary:** Ngăn chặn các nhóm lỗi lặp lại và vi phạm kiến trúc ngay lúc viết code hoặc CI bằng TypeScript/mypy/pyright nghiêm ngặt kết hợp luật ESLint và Ruff tùy chỉnh.

## 1. When to Use / Khi nào kích hoạt
- The same class of bug (floating promises, unsafe `any`, banned APIs, cross-layer imports) keeps reappearing in code reviews.
- Hardening a codebase with strict TypeScript (`strict: true`, `noUncheckedIndexedAccess`) or Python (`mypy --strict`, `ruff`).
- Enforcing architectural boundaries (e.g., UI cannot import DB layer directly) automatically.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Automate every recurring review comment into a compiler check or lint rule so humans never have to repeat it.
- Enable high-signal correctness rules (floating promises, unreachable code, unused vars, banned unsafe APIs) as errors, not ignored warnings.
- Scope strict migrations incrementally (per-directory or baseline ratchet) so adoption does not stall feature work.
- Write unit tests for any custom ESLint AST rule to verify both valid and invalid code patterns.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Language & Toolchain** | TypeScript/ESLint/Biome, Python/Ruff/mypy/pyright, Go/golangci-lint, or Rust/Clippy. |
| **Target Invariant** | Specific bug pattern, banned function, or import boundary to enforce. |
| **Current Config** | Existing `eslint.config.*`, `tsconfig.json`, `ruff.toml`, or `pyproject.toml`. |
| **Rollout Strategy** | Fix all existing violations now vs ratchet/suppress legacy files. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Identify High-Signal Rules or Architectural Boundaries
  - Audit recent bugs and review comments to pinpoint patterns detectable statically (e.g., `no-floating-promises`, `no-restricted-imports`, `B006` mutable defaults).
  - Check if a built-in rule already exists before writing a custom AST rule.

### Step 2: Configure or Author the Rule
  - Enable the rule in `eslint.config.*` / `ruff.toml` / `tsconfig.json` with a clear error message explaining *why* and what to use instead.
  - If writing a custom ESLint rule, test both valid and invalid cases using `RuleTester`.

### Step 3: Audit Existing Codebase Violations
  - Run the linter/typechecker across the repo to measure current violations.
  - Fix genuine bugs immediately; for large legacy backlogs, apply targeted per-file overrides with a cleanup ticket rather than disabling globally.

### Step 4: Enforce in Pre-Commit and CI Gates
  - Ensure CI runs lint and typecheck with `--max-warnings=0` or strict exit-on-error.
  - Verify IDE integration picks up the updated config automatically.

### Step 5: Verify Rule Triggers on Sample Violations
  - Test a temporary intentional violation locally to prove the new lint or typecheck gate catches it and prints the expected guidance.
  - Revert the test violation and confirm the full lint and typecheck suite passes cleanly.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Zero-Warning Drift: CI should fail on new lint warnings (`--max-warnings=0`) so rules do not silently decay.
- Actionable Message Rule: Every custom or restricted-import rule must state the approved alternative in its message.
- Test-Your-Rule Law: Custom AST rules require `RuleTester` positive and negative test cases.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Turning on dozens of noisy formatting rules that conflict with Prettier/Ruff-format and frustrate developers.
- [!] Using `// eslint-disable-next-line` without a comment explaining why the exception is safe.
- [!] Enabling `strict` flags in `tsconfig.json` without verifying how CI builds and tests are affected.

### Verification Checklist
- [ ] Updated lint/typecheck configuration enforcing the target invariants.
- [ ] Custom rule tests (if a custom AST rule was written).
- [ ] Clean lint and typecheck pass across the codebase or scoped migration.
- [ ] CI step verified to fail on violations.
