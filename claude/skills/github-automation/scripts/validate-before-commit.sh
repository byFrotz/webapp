#!/bin/bash
# Pre-commit validation script
# Usage: ./validate-before-commit.sh

set -e

echo "🔍 Pre-Commit Validation Started..."
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# 1. Check for secrets
echo "📋 Checking for secrets..."
if grep -r "password\|token\|secret\|API_KEY\|PRIVATE_KEY" . \
  --include="*.ts" \
  --include="*.tsx" \
  --include="*.js" \
  --exclude-dir=node_modules \
  --exclude-dir=.git \
  --exclude-dir=dist \
  --exclude=".env*" \
  2>/dev/null | grep -v "// secret\|secretKey\|SECRET:" > /dev/null; then
  echo -e "${RED}✗ Secrets found in code files${NC}"
  ERRORS=$((ERRORS+1))
else
  echo -e "${GREEN}✓ No secrets detected${NC}"
fi

# 2. Check for .env files
echo ""
echo "📋 Checking for environment files..."
if git status --porcelain | grep -E "\.env[^.]" > /dev/null 2>&1; then
  echo -e "${RED}✗ .env file would be committed${NC}"
  ERRORS=$((ERRORS+1))
else
  echo -e "${GREEN}✓ No .env files in staging${NC}"
fi

# 3. TypeScript compilation
echo ""
echo "📋 Checking TypeScript compilation..."
if pnpm typecheck > /tmp/typecheck.log 2>&1; then
  echo -e "${GREEN}✓ TypeScript compilation passes${NC}"
else
  echo -e "${RED}✗ TypeScript errors found:${NC}"
  tail -20 /tmp/typecheck.log
  ERRORS=$((ERRORS+1))
fi

# 4. Check for large files
echo ""
echo "📋 Checking for large files..."
LARGE_FILES=$(git diff --cached --name-only | while read file; do
  if [ -f "$file" ]; then
    SIZE=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null)
    if [ "$SIZE" -gt 5242880 ]; then # 5MB
      echo "$file"
    fi
  fi
done)

if [ -z "$LARGE_FILES" ]; then
  echo -e "${GREEN}✓ No large files${NC}"
else
  echo -e "${YELLOW}⚠ Large files detected:${NC}"
  echo "$LARGE_FILES"
  WARNINGS=$((WARNINGS+1))
fi

# 5. Check for TODO/FIXME comments
echo ""
echo "📋 Checking for unresolved TODOs..."
TODO_COUNT=$(grep -r "TODO\|FIXME" . \
  --include="*.ts" \
  --include="*.tsx" \
  --exclude-dir=node_modules \
  --exclude-dir=.git \
  2>/dev/null | wc -l)

if [ "$TODO_COUNT" -gt 0 ]; then
  echo -e "${YELLOW}⚠ Found $TODO_COUNT TODO/FIXME comments${NC}"
  WARNINGS=$((WARNINGS+1))
else
  echo -e "${GREEN}✓ No unresolved TODOs${NC}"
fi

# 6. Staged changes summary
echo ""
echo "📊 Staged Changes Summary:"
git diff --cached --stat

echo ""
echo "---"
echo ""

# Summary
if [ $ERRORS -eq 0 ]; then
  echo -e "${GREEN}✅ Pre-commit validation PASSED${NC}"
  echo "   Warnings: $WARNINGS"
  exit 0
else
  echo -e "${RED}❌ Pre-commit validation FAILED${NC}"
  echo "   Errors: $ERRORS"
  echo "   Warnings: $WARNINGS"
  exit 1
fi
