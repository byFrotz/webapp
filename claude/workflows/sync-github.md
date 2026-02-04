# Workflow: /sync-github

**Purpose**: Sync completed development phases to GitHub with comprehensive documentation

**Triggered by**:
- Manual invocation: `/sync-github`
- Completion of development phases
- Before version releases

**Agent Responsible**: `git-automation-specialist`

**Skill Dependencies**: `github-automation`

---

## Workflow Steps

### Step 1: Phase Analysis
**What**: Identify what phase/feature was completed
**Input**: User provides phase name or agent detects from recent changes
**Output**: Phase classification and scope

**Example Phases**:
- ✅ `setup-project` - Monorepo setup with database
- ✅ `database-schema` - 15 tables with migrations
- ✅ `web-app-scaffold` - React + Vite setup
- ⏳ `auth-integration` - Auth.js integration
- ⏳ `api-routes` - Backend API endpoints
- ⏳ `member-dashboard` - User dashboard
- ⏳ `reservation-engine` - Booking system
- ⏳ `asaas-integration` - Billing integration

### Step 2: Change Validation
**What**: Verify all changes are good to commit
**Checks**:
```
✅ No .env files or secrets
✅ TypeScript compilation passes (pnpm typecheck)
✅ No build errors
✅ Code follows project conventions
✅ All tests pass (if applicable)
```

**If validation fails**:
1. Report errors to user
2. Request fixes
3. Retry validation
4. Do NOT proceed to commit

### Step 3: Commit Message Generation
**What**: Create comprehensive commit message
**Format**:
```
<phase>: <short-description>

## What Changed
- Bullet list of changes
- Organized by component
- Clear and descriptive

## Files Modified
path/to/file1.ts - description
path/to/file2.tsx - description

## Testing
✅ TypeScript: All types check pass
✅ Linting: All rules pass
[✅ Tests: All tests pass] (if applicable)

## Phase Context
Completes: <phase-name>
Related Workflow: /path-to-workflow
Next Phase: <upcoming-phase>

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

**Example**:
```
setup-project: Initial CAZAMAIS monorepo and database setup

## What Changed
- Created pnpm workspace structure
- Set up TypeScript root configuration
- Initialized Neon PostgreSQL with Drizzle ORM
- Created 15-table database schema
- Implemented React + Vite web app
- Configured environment setup

## Files Modified
package.json - Root workspace config
pnpm-workspace.yaml - Workspace definition
packages/db/src/schema/*.ts - Database tables
apps/web/* - React app structure

## Testing
✅ TypeScript: All types check pass
✅ Database: Migrations applied successfully
✅ Seed: Demo data populated

## Phase Context
Completes: setup-project
Next Phase: auth-integration

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

### Step 4: Git Operations
**What**: Perform Git commit and push

**Commands**:
```bash
# 1. Add all changes
git add .

# 2. Commit with message
git commit -m "$(cat <<'EOF'
<commit-message-from-step-3>
EOF
)"

# 3. Verify commit
git log -1 --oneline

# 4. Push to origin
git push -u origin main

# 5. Get commit info
git log -1 --pretty=format:"%h %s %an"
```

**Safety Checks**:
- ❌ Never force push (`git push -f`) to main
- ❌ Never amend public commits
- ✅ Always verify branch before pushing
- ✅ Always verify tests before pushing

### Step 5: Post-Push Actions
**What**: Update project metadata and report

**Actions**:
1. ✅ Generate git log entry
2. ✅ Extract commit hash
3. ✅ Update CHANGELOG.md (optional)
4. ✅ Create GitHub release (if version bump)
5. ✅ Report completion to user

### Step 6: Status Report
**What**: Provide comprehensive status update

**Report Format**:
```
✅ Phase Sync Complete

📊 Summary
- Phase: <phase-name>
- Commit: <hash> (<short-message>)
- Branch: main
- Files Changed: N
- Lines Added: +N
- Lines Removed: -N

🔗 Links
- Commit: https://github.com/byFrotz/webapp/commit/<hash>
- Repository: https://github.com/byFrotz/webapp

📝 Next Steps
- Phase: <upcoming-phase>
- Estimated Time: <duration>
- Dependencies: <listed>
```

---

## Usage Examples

### Example 1: After Phase Completion
```
User: I've completed the database setup phase. Can you sync to GitHub?

/sync-github --phase="database-schema"

Agent Response:
✅ Phase Sync Complete
- Commit: a1b2c3d (database-schema: Create 15 tables with Drizzle ORM)
- Files: 12 changed, +1500 insertions
- Link: https://github.com/byFrotz/webapp/commit/a1b2c3d
```

### Example 2: Auto-Sync After Workflow
```
Workflow /build-member-area completes successfully

Agent automatically:
1. Analyzes changes
2. Generates commit: "feat: implement member dashboard"
3. Pushes to GitHub
4. Reports: ✅ Member dashboard phase complete

User sees:
✅ Phase Sync Complete
- Commit: x9y8z7w (feat: implement member dashboard)
- Files: 8 changed, +2500 insertions
```

### Example 3: Multiple Changes (Auto-Grouping)
```
User completed: database schema + seed + API routes

Agent detects and creates:
1. Commit 1: "database-schema: Create 15-table schema"
2. Commit 2: "database-seed: Add demo data"
3. Commit 3: "api-routes: Implement core endpoints"

All pushed in correct order
```

---

## Conditional Flows

### If Validation Fails
```
Validation Error Detected
↓
Report Specific Issues
↓
Request Fixes
↓
Retry Validation
↓
Proceed (if passes) or Stop (if fails)
```

### If Push Fails
```
Push Error (e.g., branch behind)
↓
Attempt auto-rebase
↓
If successful: Retry push
↓
If failed: Report to user + request manual intervention
```

### If Tests Fail
```
Tests Failing
↓
Report failing tests
↓
Ask user to fix
↓
Do NOT commit or push
```

---

## Related Documentation

- **Agent**: [git-automation-specialist](../agents/git-automation-specialist.md)
- **Skill**: [github-automation](../skills/github-automation/SKILL.md)
- **Config**: [CLAUDE.md](../../CLAUDE.md)

---

## Phase Checklist

Before running `/sync-github`, verify:

- [ ] Feature/phase is complete
- [ ] Code compiles (TypeScript)
- [ ] Tests pass (if applicable)
- [ ] No secrets in code
- [ ] Changes are meaningful
- [ ] Commit message will be clear
- [ ] Ready for public GitHub

---

## Limitations & Future Work

**Current**:
- Basic git operations
- Manual phase tracking
- Single commit per sync

**Future**:
- [ ] Multi-commit support (one per file group)
- [ ] Automatic CHANGELOG generation
- [ ] GitHub release creation
- [ ] Semantic versioning automation
- [ ] Integration with CI/CD status
- [ ] Commit signing (GPG)
- [ ] PR/Issue linking
