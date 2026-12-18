<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-static-analysis-lint-rules.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-static-analysis-lint-rules'
)

$ErrorActionPreference = 'Stop'
$SkillId = '118'
$SkillSlug = 'tst-static-analysis-lint-rules'
$RepoUrl = 'https://github.com/vbc-official/tst-static-analysis-lint-rules.git'

$RequiredInputs = @(
    @{ Field = 'Language & Toolchain'; Detail = 'TypeScript/ESLint/Biome, Python/Ruff/mypy/pyright, Go/golangci-lint, or Rust/Clippy.' },
    @{ Field = 'Target Invariant'; Detail = 'Specific bug pattern, banned function, or import boundary to enforce.' },
    @{ Field = 'Current Config'; Detail = 'Existing `eslint.config.*`, `tsconfig.json`, `ruff.toml`, or `pyproject.toml`.' },
    @{ Field = 'Rollout Strategy'; Detail = 'Fix all existing violations now vs ratchet/suppress legacy files.' }
)
$Checklist = @(
    'Updated lint/typecheck configuration enforcing the target invariants.',
    'Custom rule tests (if a custom AST rule was written).',
    'Clean lint and typecheck pass across the codebase or scoped migration.',
    'CI step verified to fail on violations.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Enforcing Team Invariants with Custom ESLint, Ruff, and Type Checks'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
