# Git Automation Guide

**How to keep your GitHub repository synchronized with CAZAMAIS development phases**

---

## Quick Start

After completing a development phase:

```
/sync-github --phase="phase-name"
```

The `git-automation-specialist` agent will:
1. ✅ Validate all changes
2. ✅ Generate commit message
3. ✅ Commit to git
4. ✅ Push to GitHub
5. ✅ Report completion

---

## Available Phases

### Completed ✅
- `setup-project` - Monorepo + Database setup
- `database-schema` - 15 tables with Drizzle ORM
- `web-app-scaffold` - React + Vite structure
- `git-automation` - GitHub automation setup

### In Progress 🔄
- `auth-integration` - Auth.js with Google OAuth
- `api-routes` - Backend API endpoints
- `member-dashboard` - User dashboard interface

### Planned 📋
- `reservation-engine` - Booking system
- `asaas-integration` - Billing integration
- `backoffice` - Admin panel

---

## How It Works

### 1. Manual Sync (Recommended)

After completing a feature:

```bash
# In Claude Code, execute:
/sync-github --phase="auth-integration"

# Agent will:
# 1. Check for uncommitted changes
# 2. Run pre-commit validation
# 3. Generate commit message
# 4. Create commit
# 5. Push to GitHub
# 6. Report status
```

**Response Example**:
```
✅ Phase Sync Complete

📊 Summary
- Phase: auth-integration
- Commit: a1b2c3d (auth-integration: Add Auth.js with Google OAuth)
- Files Changed: 8
- Lines Added: +1250
- Lines Removed: -50

🔗 Links
- Commit: https://github.com/byFrotz/webapp/commit/a1b2c3d
```

### 2. Automatic Sync (After Workflow Completion)

When major workflows complete, the agent automatically:
1. Detects completion
2. Analyzes changes
3. Creates appropriate commits
4. Pushes to GitHub

Workflows with auto-sync:
- `/build-member-area`
- `/implement-reservations`
- `/integrate-asaas`

### 3. Multi-Commit Phases

For complex phases with multiple components:

```
Phase: member-dashboard

Creates automatically:
1. Commit: "feat: create dashboard layout"
2. Commit: "feat: add calendar component"
3. Commit: "feat: implement reservation form"
4. Commit: "feat: add user profile section"

All pushed in sequence with proper ordering
```

---

## Pre-Commit Validation

Before any commit, the system validates:

### Code Quality ✅
- TypeScript compilation passes
- No syntax errors
- Type safety strict mode

### Security ✅
- No secrets in code (passwords, tokens, keys)
- No `.env` files committed
- No private credentials

### Files ✅
- No large binary files (>5MB)
- All files have proper encoding
- Necessary files not accidentally deleted

### Best Practices ✅
- No debug console.log statements
- No commented-out code blocks
- Following project conventions

**If validation fails**:
```
❌ Validation Failed

Issues:
- TypeScript error in src/components/Dashboard.tsx:45
  Property 'userId' does not exist

❌ Commit BLOCKED until fixed

Next steps:
1. Fix the TypeScript error
2. Run /sync-github again
```

---

## Commit Message Format

All commits follow this format:

```
<phase>: <short-description>

## What Changed
- List of specific changes
- Organized by component
- Clear and actionable

## Files Modified
- path/to/file1.ts (purpose)
- path/to/file2.tsx (purpose)

## Testing Status
✅ TypeScript: All types valid
✅ Linting: All rules pass
[✅ Tests: All passing]

## Phase Context
Phase: <phase-name>
Next Phase: <upcoming>

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

**Example**:
```
auth-integration: Implement Auth.js with Google OAuth

## What Changed
- Set up Auth.js v5 beta configuration
- Added Google OAuth provider
- Created login/logout pages
- Added session middleware
- Implemented RBAC middleware

## Files Modified
- apps/web/src/lib/auth.ts (Auth.js config)
- apps/web/src/routes/auth/signin.tsx (Login page)
- apps/web/src/server/middleware/rbac.ts (Auth middleware)
- apps/web/.env.example (Added AUTH_* vars)

## Testing Status
✅ TypeScript: All types valid
✅ Linting: All rules pass
✅ Manual testing: Login flow works

## Phase Context
Phase: auth-integration
Next Phase: api-routes

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

---

## Repository Structure

```
webapp/
├── claude/
│   ├── agents/
│   │   └── git-automation-specialist.md
│   ├── skills/
│   │   └── github-automation/
│   │       ├── SKILL.md
│   │       └── scripts/
│   │           ├── validate-before-commit.sh
│   │           ├── analyze-changes.sh
│   │           └── generate-changelog.sh
│   └── workflows/
│       └── sync-github.md
├── docs/
│   ├── git-automation-guide.md (this file)
│   └── CHANGELOG.md (auto-generated)
└── .git/
    └── hooks/
        └── pre-commit (optional)
```

---

## GitHub Repository Status

**Repository**: https://github.com/byFrotz/webapp

**Branch**: `main`

**Protection Rules**:
- Require pull request reviews: ⏳ (Recommended for team)
- Require status checks: ✅ (TypeScript, tests)
- Require branches up to date: ✅

**Recent Commits**:
```
a1b2c3d - Initial commit: CAZAMAIS project setup complete
```

---

## Tips & Best Practices

### ✅ DO

1. **Run validation before syncing**
   ```
   /sync-github --validate
   ```

2. **Create focused commits**
   - One logical change per commit
   - Small, reviewable changes
   - Clear purpose

3. **Use meaningful phase names**
   - `auth-integration` ✅ Good
   - `updates` ❌ Too vague

4. **Test before syncing**
   - TypeScript compiles
   - Tests pass (if applicable)
   - Manual testing done

5. **Sync regularly**
   - After each completed phase
   - Multiple times per day
   - Before major milestones

### ❌ DON'T

1. **Force push to main**
   ```bash
   git push -f  # NEVER do this
   ```

2. **Commit secrets**
   - API keys
   - Passwords
   - Private credentials

3. **Skip validation**
   - Always validate first
   - Fix errors before committing
   - Don't bypass checks

4. **Make huge commits**
   - Multiple unrelated features
   - Mixing bug fixes and features
   - Impossible to review

5. **Forget to test**
   - Always compile TypeScript
   - Run tests if applicable
   - Manual smoke test

---

## Troubleshooting

### "Push Failed - Branch Behind"
```
Error: Branch 'main' is behind 'origin/main'

Solution:
1. git fetch origin
2. git rebase origin/main
3. /sync-github --phase="phase-name"
```

### "TypeScript Compilation Error"
```
Error: Type checking failed

Solution:
1. Fix all TypeScript errors
2. Run: pnpm typecheck
3. Verify no errors remain
4. /sync-github --phase="phase-name"
```

### "Secrets Detected"
```
Error: Secrets found in code files

Solution:
1. Remove sensitive data
2. Use .env for secrets
3. Add to .gitignore if needed
4. /sync-github --phase="phase-name"
```

---

## Integration with CI/CD

When code is pushed:

1. ✅ GitHub receives commit
2. ✅ Webhook triggers CI/CD
3. ✅ Automated tests run
4. ✅ Deployment prepared
5. ✅ Status badge updates

**CI/CD Status Badge**:
```markdown
[![Build Status](https://github.com/byFrotz/webapp/workflows/CI/badge.svg)](https://github.com/byFrotz/webapp/actions)
```

---

## Future Enhancements

Planned features for Git Automation:

- [ ] Auto-generate CHANGELOG.md
- [ ] Create GitHub releases on version tags
- [ ] Semantic versioning automation
- [ ] Auto-link to GitHub issues
- [ ] Integration with project boards
- [ ] Commit signing with GPG
- [ ] Pull request creation for features
- [ ] Automated code review checks

---

## Support

**Questions about Git Automation?**

Ask the `git-automation-specialist` agent:

```
I have a question about: <topic>
```

**Related Documentation**:
- [git-automation-specialist agent](../claude/agents/git-automation-specialist.md)
- [github-automation skill](../claude/skills/github-automation/SKILL.md)
- [sync-github workflow](../claude/workflows/sync-github.md)

---

**Last Updated**: 2025-02-04
**Agent Version**: 1.0
**Skill Version**: 1.0
