# Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks (Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-static-analysis-lint-rules` | **License:** MIT

- **EN:** Prevents recurring bug classes and architectural violations at edit/CI time by enabling strict TypeScript/mypy/pyright checks and custom ESLint or Ruff lint rules.
- **VI:** **Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh** - Ngăn chặn các nhóm lỗi lặp lại và vi phạm kiến trúc ngay lúc viết code hoặc CI bằng TypeScript/mypy/pyright nghiêm ngặt kết hợp luật ESLint và Ruff tùy chỉnh.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks** (**Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- The same class of bug (floating promises, unsafe `any`, banned APIs, cross-layer imports) keeps reappearing in code reviews.
- Hardening a codebase with strict TypeScript (`strict: true`, `noUncheckedIndexedAccess`) or Python (`mypy --strict`, `ruff`).
- Enforcing architectural boundaries (e.g., UI cannot import DB layer directly) automatically.

**Sample Prompts (EN / VI):**
- *"Use `tst-static-analysis-lint-rules` to execute Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks for my current project."*
- *"Áp dụng skill `tst-static-analysis-lint-rules` (Thực thi quy tắc nhóm với ESLint, Ruff và kiểm tra kiểu tĩnh) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Automate every recurring review comment into a compiler check or lint rule so humans never have to repeat it.
- Enable high-signal correctness rules (floating promises, unreachable code, unused vars, banned unsafe APIs) as errors, not ignored warnings.
- Scope strict migrations incrementally (per-directory or baseline ratchet) so adoption does not stall feature work.
- Write unit tests for any custom ESLint AST rule to verify both valid and invalid code patterns.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Language & Toolchain** | TypeScript/ESLint/Biome, Python/Ruff/mypy/pyright, Go/golangci-lint, or Rust/Clippy. |
| **Target Invariant** | Specific bug pattern, banned function, or import boundary to enforce. |
| **Current Config** | Existing `eslint.config.*`, `tsconfig.json`, `ruff.toml`, or `pyproject.toml`. |
| **Rollout Strategy** | Fix all existing violations now vs ratchet/suppress legacy files. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Language & Toolchain": "<TypeScript/ESLint/Biome, Python/Ruff/mypy/pyrigh>",
  "Target Invariant": "<Specific bug pattern, banned function, or import>",
  "Current Config": "<Existing `eslint.config.*`, `tsconfig.json`, `ru>",
  "Rollout Strategy": "<Fix all existing violations now vs ratchet/suppr>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Zero-Warning Drift: CI should fail on new lint warnings (`--max-warnings=0`) so rules do not silently decay.
- Actionable Message Rule: Every custom or restricted-import rule must state the approved alternative in its message.
- Test-Your-Rule Law: Custom AST rules require `RuleTester` positive and negative test cases.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Turning on dozens of noisy formatting rules that conflict with Prettier/Ruff-format and frustrate developers.
- [!] Using `// eslint-disable-next-line` without a comment explaining why the exception is safe.
- [!] Enabling `strict` flags in `tsconfig.json` without verifying how CI builds and tests are affected.

### Verification Checklist
- [ ] Updated lint/typecheck configuration enforcing the target invariants.
- [ ] Custom rule tests (if a custom AST rule was written).
- [ ] Clean lint and typecheck pass across the codebase or scoped migration.
- [ ] CI step verified to fail on violations.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-static-analysis-lint-rules.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-static-analysis-lint-rules` (Windows) or `~/.gemini/config/plugins/tst-static-analysis-lint-rules` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-static-analysis-lint-rules/` into `.agents/skills/tst-static-analysis-lint-rules` or `.claude/skills/tst-static-analysis-lint-rules`.

### Repository Layout / Cấu trúc tệp
```text
tst-static-analysis-lint-rules/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-static-analysis-lint-rules/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
