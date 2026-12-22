#!/usr/bin/env bash
# Creates the season of the year: it starts the moment you run this and opens on the next 14 of February.
#
# What it creates is configured in src/main/resources/application-cli.properties (name, day, time, time zone and
# how long before the opening dedications stop). It needs the same database configuration as the API
# (config/application.properties or environment variables). Running it twice changes nothing.
#
#   scripts/create-season.sh            # development, through Maven
#   scripts/create-season.sh --prod     # runs the built jar (./mvnw package first)
#
# With --prod the properties are read from the jar: to change them without rebuilding, put the same lines in
# config/application-cli.properties next to the jar, or use APP_CLI_SEASON_* environment variables.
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
