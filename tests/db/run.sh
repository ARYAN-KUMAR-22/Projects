#!/usr/bin/env bash
# Runs the database security tests and the sync integration test against a local PostgreSQL.
# Usage: PGHOST=... PGPORT=... PGUSER=postgres npm run test:db
set -euo pipefail
cd "$(dirname "$0")/../.."
for db in saathi_rls saathi_it; do
  psql -qc "drop database if exists $db" -c "create database $db" postgres
  psql -q -v ON_ERROR_STOP=1 -d "$db" -f tests/db/supabase_stub.sql -f supabase/migrations/*.sql
done
psql -q -v ON_ERROR_STOP=1 -d saathi_rls -f tests/db/rls_test.sql 2>&1 | grep -E 'PASS|FAIL|ERROR'
H="${PGHOST:-localhost}"; U="${PGUSER:-postgres}"; P="${PGPORT:-5432}"
if [[ "$H" == /* ]]; then URL="postgres://$U@localhost:$P/saathi_it?host=$H"; else URL="postgres://$U@$H:$P/saathi_it"; fi
PG_TEST_URL="$URL" npx vitest run src/lib/sync.pg.test.ts
