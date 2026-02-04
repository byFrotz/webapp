# GitHub Automation Skill

**Purpose**: Automate Git operations, commit management, and GitHub synchronization for CAZAMAIS project.

**Domain**: Version Control & CI/CD Integration

**Owned by**: `git-automation-specialist` agent

---

## Core Functions

### 1. Git Status Analysis
**Purpose**: Understand current state of the repository

**Command**:
```bash
git status
git diff --stat
git log --oneline -10
```

**Output**:
- Untracked files
- Staged changes
- Unstaged changes
- Recent commit history

### 2. Commit Generation
**Purpose**: Create comprehensive commit messages with context

**Template**:
```
<phase>: <short-description>

## Changes Made
- Change 1
- Change 2
- Change 3

## Files Modified
- path/to/file1 (description)
- path/to/file2 (description)

## Testing Status
- ✅ Unit tests pass
- ✅ TypeScript compilation passes
- ✅ Database schema valid

## Related Phase
Closes #<phase-id>

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

### 3. Pre-Commit Validation
**Purpose**: Ensure code quality before committing

**Checks**:
- ✅ No secrets in code (`.env`, `keys`, `tokens`)
- ✅ TypeScript compilation succeeds
- ✅ Tests pass (if applicable)
- ✅ Code follows project conventions
- ✅ No large binary files

**Script**: `scripts/pre-commit-validation.sh`

### 4. Smart Commit Management
**Purpose**: Intelligently stage and commit changes

**Behavior**:
1. Analyze changed files by category
2. Group related changes together
3. Create focused commits (not monolithic)
4. Track phase association
5. Maintain commit linearity

**Categories**:
- `database/*` → Database schema/migrations
- `apps/web/*` → Frontend changes
- `packages/db/*` → Backend/ORM changes
- `docs/*` → Documentation
- `claude/*` → Agent/skill definitions

### 5. GitHub Push & Sync
**Purpose**: Push commits and keep remote synchronized

**Process**:
1. Verify branch is up-to-date with remote
2. Check for conflicts
3. Push to origin
4. Update GitHub project board (if configured)
5. Create deployment if needed

**Safety Checks**:
- No force push to `main`
- Require branch protection rules
- Verify CI/CD passes

---

## Phase-Based Commits

### Phase Completion Template

When a development phase is completed:

```bash
/sync-github --phase="Phase Name" --description="What was accomplished"
```

**Example Phases**:
1. `setup-project` - Initial monorepo and database setup
2. `database-schema` - Schema creation and migrations
3. `web-app-scaffold` - Frontend app structure
4. `auth-integration` - Authentication implementation
5. `api-routes` - Backend API endpoints
6. `member-dashboard` - Member-facing interface
7. `reservation-engine` - Reservation system
8. `asaas-integration` - Billing system
9. `deployment` - Production setup

---

## Scripts Available

### `git-status.sh`
```bash
#!/bin/bash
git status --porcelain
git diff --stat
echo "---"
git log --oneline -5
```

### `pre-commit-validation.sh`
```bash
#!/bin/bash
# Check for secrets
grep -r "password\|token\|secret\|key" . --include="*.ts" --include="*.tsx" && exit 1

# TypeScript check
pnpm typecheck || exit 1

# Lint check
pnpm lint || exit 1

# Test check (if exists)
[ -f "pnpm test" ] && pnpm test || true

exit 0
```

### `auto-commit.sh`
```bash
#!/bin/bash
# Usage: ./auto-commit.sh "Phase: description"

COMMIT_MSG="$1"

git add .
git commit -m "$COMMIT_MSG"
git push -u origin $(git rev-parse --abbrev-ref HEAD)
```

---

## Integration with Workflows

### `/sync-github` Command

Manually trigger GitHub sync:

```
User: /sync-github
Agent activates: git-automation-specialist
Flow:
1. Analyze uncommitted changes
2. Suggest phase name
3. Generate commit message
4. Stage and commit
5. Push to GitHub
6. Report status
```

### Auto-Sync on Phase Completion

When workflows complete (`/build-member-area`, `/integrate-asaas`, etc.):

```
Workflow: completes successfully
Trigger: git-automation-specialist
Action:
1. Validate phase completion
2. Auto-commit with phase metadata
3. Push changes
4. Update CHANGELOG.md
5. Report in thread
```

---

## Best Practices

### DO ✅
- Create one commit per logical change
- Use meaningful commit messages
- Reference phase numbers in commits
- Test before committing
- Keep commits focused and small

### DON'T ❌
- Force push to main
- Commit secrets or .env files
- Make unrelated changes in one commit
- Skip pre-commit validation
- Commit with generic messages ("fix", "update")

---

## Related Resources

- [Git Workflow Documentation](../../../docs/git-workflow.md)
- [Agent: git-automation-specialist](../agents/git-automation-specialist.md)
- [Workflow: sync-github](../workflows/sync-github.md)

---

## Future Enhancements

- [ ] Auto-generate CHANGELOG.md
- [ ] Create GitHub releases on version tags
- [ ] Integrate with project boards/issues
- [ ] Automated PR creation for features
- [ ] Commit signing with GPG
- [ ] Integration with CI/CD pipeline status
