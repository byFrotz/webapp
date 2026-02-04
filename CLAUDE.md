# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Antigravity Kit** is an AI agent orchestration framework - a modular system for augmenting AI assistants with specialized agents, skills, and workflows. This is NOT a traditional software project; it's a configuration and knowledge base system using Markdown + Python.

- **20 Specialist Agents** - Role-based AI personas (frontend-specialist, backend-specialist, etc.)
- **36 Skills** - Domain-specific knowledge modules
- **11 Workflows** - Slash command procedures (/create, /orchestrate, /debug, etc.)

## Commands

### Validation During Development
```bash
python .agent/scripts/checklist.py .
```

### Full Verification Before Deployment
```bash
python .agent/scripts/verify_all.py . --url http://localhost:3000
```

### Individual Validation Scripts
Scripts are located at `.agent/skills/<skill-name>/scripts/`:

| Script | Purpose |
|--------|---------|
| `security_scan.py` | Vulnerability & secrets scanning |
| `lint_runner.py` | Code linting |
| `test_runner.py` | Unit/integration tests |
| `schema_validator.py` | Database schema validation |
| `ux_audit.py` | UX/Accessibility audits |
| `seo_checker.py` | SEO validation |
| `lighthouse_audit.py` | Core Web Vitals (requires URL) |
| `playwright_runner.py` | E2E testing (requires URL) |

Example: `python .agent/skills/vulnerability-scanner/scripts/security_scan.py .`

## Architecture

```
.agent/
├── ARCHITECTURE.md          # System overview & statistics
├── rules/GEMINI.md          # Master behavior rules (always_on trigger)
├── agents/                  # 20 specialist agent definitions
├── skills/                  # 36 domain-specific skills
│   └── <skill>/
│       ├── SKILL.md         # Skill metadata & instructions
│       ├── scripts/         # Python validation scripts
│       └── references/      # Templates, docs
├── workflows/               # 11 slash command procedures
└── scripts/                 # Master orchestration scripts
    ├── checklist.py         # Priority-based validation (P0-P6)
    └── verify_all.py        # Comprehensive verification suite
```

## Key Protocols

### Agent & Skill Loading
When implementing any code/design task:
1. Identify the correct agent for the domain
2. Read the agent's `.md` file in `.agent/agents/`
3. Load required skills from agent's `skills:` frontmatter field
4. Apply agent-specific rules

### Request Classification
| Type | Action |
|------|--------|
| QUESTION | Text response only |
| SURVEY/INTEL | Analysis, no file creation |
| SIMPLE CODE | Direct inline edit |
| COMPLEX CODE | Create `{task-slug}.md` plan first |
| DESIGN/UI | Create `{task-slug}.md` plan first |

### Validation Priority Order
1. **P0: Security** - vulnerabilities, secrets
2. **P1: Lint** - code quality
3. **P2: Schema** - database validation
4. **P3: Tests** - unit/integration
5. **P4: UX** - accessibility, psychology
6. **P5: SEO** - meta tags, structure
7. **P6: Performance** - Lighthouse (requires URL)

### Socratic Gate
For complex requests (build, create, implement), ask minimum 3 strategic questions before proceeding. Never assume requirements.

## Agent Quick Reference

| Domain | Agent | Key Skills |
|--------|-------|------------|
| Web UI/UX | `frontend-specialist` | nextjs-react-expert, frontend-design, tailwind-patterns |
| API/Backend | `backend-specialist` | api-patterns, nodejs-best-practices, database-design |
| Mobile | `mobile-developer` | mobile-design |
| Database | `database-architect` | database-design, prisma-expert |
| Security | `security-auditor` | vulnerability-scanner |
| Testing | `test-engineer` | testing-patterns, webapp-testing |
| Multi-agent | `orchestrator` | parallel-agents, behavioral-modes |
| Planning | `project-planner` | brainstorming, plan-writing |

## Important Rules

- **Clean Code Global**: All code follows `.agent/skills/clean-code/SKILL.md` rules (SRP, DRY, KISS, YAGNI)
- **Purple Ban**: No violet/purple colors in frontend designs (see frontend-specialist.md)
- **Mobile Routing**: Mobile projects use `mobile-developer`, NOT `frontend-specialist`
- **File Dependencies**: Check `CODEBASE.md` → File Dependencies before modifying files
- **Script Output**: After running validation scripts, summarize results and ask before fixing

## Workflows (Slash Commands)

| Command | Purpose |
|---------|---------|
| `/brainstorm` | Socratic discovery |
| `/create` | Create new features |
| `/debug` | Debug issues |
| `/deploy` | Deploy application |
| `/enhance` | Improve existing code |
| `/orchestrate` | Multi-agent coordination |
| `/plan` | Task breakdown |
| `/preview` | Preview changes |
| `/status` | Check project status |
| `/test` | Run tests |
| `/ui-ux-pro-max` | Design with 50 styles, 21 palettes, 50 fonts |
| `/sync-github` | Sync completed development phase to GitHub |

## GitHub Automation

**Agent**: `git-automation-specialist`

**Purpose**: Keep GitHub repository synchronized with development phases

**How to use**:
```
After completing a development phase, invoke:
/sync-github --phase="phase-name"

The agent will:
1. ✅ Validate all changes (no secrets, TypeScript passes)
2. 📝 Generate comprehensive commit message
3. 📌 Stage and commit changes
4. 🚀 Push to GitHub main branch
5. 📊 Report completion with stats
```

**Available Phases**:
- `setup-project` - Monorepo + Database setup ✅
- `database-schema` - 15 tables with Drizzle ORM ✅
- `web-app-scaffold` - React + Vite structure ✅
- `auth-integration` - Auth.js with Google OAuth 🔄
- `api-routes` - Backend API endpoints 📋
- `member-dashboard` - User dashboard interface 📋
- `reservation-engine` - Booking system 📋
- `asaas-integration` - Billing integration 📋

**Resources**:
- Guide: [docs/git-automation-guide.md](docs/git-automation-guide.md)
- Agent: [claude/agents/git-automation-specialist.md](claude/agents/git-automation-specialist.md)
- Skill: [claude/skills/github-automation/SKILL.md](claude/skills/github-automation/SKILL.md)
- Workflow: [claude/workflows/sync-github.md](claude/workflows/sync-github.md)

**Repository**: https://github.com/byFrotz/webapp
