#!/bin/bash
set -e

cd "$(dirname "$0")"

if [ ! -f web/package.json ]; then
  echo "Frontend files are missing. Run this script from a complete Kinoria checkout." >&2
  exit 1
fi

(cd web && npm ci)

echo "Setup complete."
echo "Web: cd web && npm start"
