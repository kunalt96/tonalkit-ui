#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-packages/react/src}"

echo "==> Scanning $TARGET for common AI code smells..."

echo "--- Explicit 'any' types ---"
grep -rnE --include="*.ts" --include="*.tsx" ':\s*any\b|\bas\s+any\b|<any>' "$TARGET" || echo "None found."

echo "--- TODO / FIXME / console.log ---"
grep -rnE --include="*.ts" --include="*.tsx" 'TODO|FIXME|console\.log\(' "$TARGET" || echo "None found."

echo "--- Empty catch blocks ---"
grep -rnE --include="*.ts" --include="*.tsx" 'catch\s*(\([^)]*\))?\s*\{\s*\}' "$TARGET" || echo "None found."

echo "--- Hardcoded hex colors in component CSS ---"
grep -rnE --include="*.css" '#[0-9a-fA-F]{3,8}' "$TARGET" || echo "None found."

echo "==> Running npm run verify..."
npm run verify
