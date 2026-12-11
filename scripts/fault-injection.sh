#!/bin/sh
set -eu

if [ -z "${BASE_URL:-}" ]; then
  echo "BASE_URL is required. Example: BASE_URL=http://localhost:8080/ npm run test:faults" >&2
  exit 2
fi

export FAULT_RUN=1
unset BUG

REPORT_FILE=test-report/fault-injection.md
INJECTION_ERROR='Fault injection error'
TAB=$(printf '\t')

read_catalog() {
  node --no-warnings --input-type=module -e "
import { FAULTS } from './tests/faults/catalog.ts';
for (const fault of FAULTS) {
  console.log([fault.id, fault.widget, fault.killedBy].join('\t'));
}
"
}

failed_test_listed() {
  printf '%s\n' "$1" | awk -v suffix=" › $2" '
    { sub(/[ \t─]+$/, "") }
    length($0) >= length(suffix) && substr($0, length($0) - length(suffix) + 1) == suffix { found = 1 }
    END { exit found ? 0 : 1 }
  '
}

classify_run() {
  exit_code=$1
  output=$2
  killed_by=$3
  if [ "$exit_code" -eq 0 ]; then
    echo survived
  elif printf '%s\n' "$output" | grep -qF "$INJECTION_ERROR"; then
    echo broken
  elif failed_test_listed "$output" "$killed_by"; then
    echo killed
  else
    echo killed-by-other-test
  fi
}

echo "Control run without BUG"
if ! npx playwright test; then
  echo "Control run failed: fix the suite before injecting faults" >&2
  exit 1
fi

CATALOG=$(read_catalog)
total=0
killed=0
rows=''

while IFS="$TAB" read -r id widget killed_by; do
  total=$((total + 1))
  exit_code=0
  output=$(BUG="$id" npx playwright test "tests/$widget.spec.ts" 2>&1) || exit_code=$?
  result=$(classify_run "$exit_code" "$output" "$killed_by")
  if [ "$result" = killed ]; then
    killed=$((killed + 1))
  else
    printf '%s\n' "$output" >&2
  fi
  printf '%-22s %-10s %s\n' "$result" "$widget" "$id"
  rows="$rows| $widget | \`$id\` | $killed_by | $result |
"
done <<EOF
$CATALOG
EOF

mkdir -p "$(dirname "$REPORT_FILE")"
{
  echo '# Fault injection'
  echo
  echo "Result: $killed/$total killed"
  echo
  echo '| Widget | Fault | Killed by | Result |'
  echo '|---|---|---|---|'
  printf '%s' "$rows"
} > "$REPORT_FILE"

echo "Fault injection: $killed/$total killed. Report: $REPORT_FILE"
[ "$killed" -eq "$total" ]
