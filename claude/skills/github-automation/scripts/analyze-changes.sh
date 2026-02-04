#!/bin/bash
# Analyze uncommitted changes and suggest commit grouping
# Usage: ./analyze-changes.sh

echo "📊 Analyzing Uncommitted Changes..."
echo ""

# Get list of changed files
CHANGED_FILES=$(git status --porcelain | cut -c4-)

if [ -z "$CHANGED_FILES" ]; then
  echo "No changes to commit"
  exit 0
fi

echo "📋 Files Changed:"
echo "$CHANGED_FILES" | nl
echo ""

# Categorize by directory
echo "🏷️  Organized by Category:"
echo ""

echo "Database Changes:"
echo "$CHANGED_FILES" | grep "^packages/db" || echo "  (none)"
echo ""

echo "Web App Changes:"
echo "$CHANGED_FILES" | grep "^apps/web" || echo "  (none)"
echo ""

echo "Documentation:"
echo "$CHANGED_FILES" | grep "^docs\|^claude" || echo "  (none)"
echo ""

echo "Configuration:"
echo "$CHANGED_FILES" | grep "^\..*\|^package\.json\|^tsconfig" || echo "  (none)"
echo ""

# Statistics
echo "📈 Statistics:"
TOTAL_FILES=$(echo "$CHANGED_FILES" | wc -l)
ADDED=$(git diff --cached --name-only --diff-filter=A | wc -l)
MODIFIED=$(git diff --cached --name-only --diff-filter=M | wc -l)
DELETED=$(git diff --cached --name-only --diff-filter=D | wc -l)

echo "  Total files: $TOTAL_FILES"
echo "  Added: $ADDED"
echo "  Modified: $MODIFIED"
echo "  Deleted: $DELETED"
echo ""

# Diff stats
echo "📊 Diff Summary:"
git diff --cached --stat
echo ""

# Line changes
LINES_ADDED=$(git diff --cached --numstat | awk '{s+=$1} END {print s}')
LINES_REMOVED=$(git diff --cached --numstat | awk '{s+=$2} END {print s}')

echo "  Lines added: +$LINES_ADDED"
echo "  Lines removed: -$LINES_REMOVED"
echo ""
