#!/usr/bin/env bash
# Creates a season with the dates and times you give, for when the yearly season (create-season.sh) is not what
# you need: a short season to try the whole flow, one that opens in a few minutes.
#
#   SEASON_OPENS_AT="2027-01-05 18:30" \
#   SEASON_RECEIVING_ENDS_AT="2027-01-05 18:00" \
#   scripts/create-custom-season.sh
#
# Variables (a date is "2027-01-05 18:30", read in the time zone of application-cli.properties, or with an
# offset: "2027-01-05T18:30-06:00"):
#   SEASON_OPENS_AT            required   when the serenades open
#   SEASON_RECEIVING_ENDS_AT   required   when dedications stop arriving
#   SEASON_STARTS_AT           optional   default: now
#   SEASON_SLUG                optional   default: "<name>-<opening date and time>", e.g. san-valentin-20270105-1830
#
# It needs the same database configuration as the API (config/application.properties or environment variables).
# Running it twice with the same slug changes nothing. Restart the API afterwards so it arms the opening timer.
#
#   scripts/create-custom-season.sh            # development, through Maven
#   scripts/create-custom-season.sh --prod     # runs the built jar (./mvnw package first)
set -euo pipefail
cd "$(dirname "$0")/.."

ARGS="--spring.profiles.active=cli --app.cli.command=create-custom-season"

if [[ "${1:-}" == "--prod" ]]; then
  JAR="$(ls target/*.jar 2>/dev/null | head -n 1 || true)"
  [[ -n "$JAR" ]] || { echo "No jar in target/. Run ./mvnw package first." >&2; exit 1; }
  # shellcheck disable=SC2086
  exec java -jar "$JAR" $ARGS
else
  exec ./mvnw -q spring-boot:run -Dspring-boot.run.arguments="$ARGS"
fi
