#!/bin/bash
set -e

cd "$(dirname "$0")"

if [ ! -f api/Kinoria.Api.csproj ] || [ ! -f web/package.json ]; then
  echo "Project files are missing. Run this script from a complete Kinoria checkout." >&2
  exit 1
fi

(cd api && dotnet restore)
(cd web && npm install)

echo "Setup complete."
echo "API: cd api && dotnet run --urls http://127.0.0.1:5050"
echo "Web: cd web && npm start"
