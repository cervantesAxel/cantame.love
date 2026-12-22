#!/usr/bin/env bash
# Creates a season. Run it from anywhere; it needs the same database configuration as the API
# (config/application.properties or environment variables).
#
#   SEASON_SLUG=san-valentin-2027 \
#   SEASON_STARTS_AT=2027-01-10T00:00:00-06:00 \
#   SEASON_RECEIVING_ENDS_AT=2027-02-13T00:00:00-06:00 \
#   SEASON_OPENS_AT=2027-02-14T00:00:00-06:00 \
#   scripts/create-season.sh            # development, through Maven
#   scripts/create-season.sh --prod     # runs the built jar (./mvnw package first)
set -euo pipefail
cd "$(dirname "$0")/.."

ARGS="--spring.profiles.active=cli --app.cli.command=create-season"

if [[ "${1:-}" == "--prod" ]]; then
  JAR="$(ls target/*.jar 2>/dev/null | head -n 1 || true)"
  [[ -n "$JAR" ]] || { echo "No jar in target/. Run ./mvnw package first." >&2; exit 1; }
  # shellcheck disable=SC2086
  exec java -jar "$JAR" $ARGS
else
  exec ./mvnw -q spring-boot:run -Dspring-boot.run.arguments="$ARGS"
fi
