#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="118"
SKILL_SLUG="tst-static-analysis-lint-rules"
REPO_URL="https://github.com/vbc-official/tst-static-analysis-lint-rules.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Language & Toolchain" "TypeScript/ESLint/Biome, Python/Ruff/mypy/pyright, Go/golangci-lint, or Rust/Clippy."
  printf '  - %s: %s\n' "Target Invariant" "Specific bug pattern, banned function, or import boundary to enforce."
  printf '  - %s: %s\n' "Current Config" "Existing `eslint.config.*`, `tsconfig.json`, `ruff.toml`, or `pyproject.toml`."
  printf '  - %s: %s\n' "Rollout Strategy" "Fix all existing violations now vs ratchet/suppress legacy files."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Updated lint/typecheck configuration enforcing the target invariants."
  printf '%s\n' "2. [ ] Custom rule tests (if a custom AST rule was written)."
  printf '%s\n' "3. [ ] Clean lint and typecheck pass across the codebase or scoped migration."
  printf '%s\n' "4. [ ] CI step verified to fail on violations."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
