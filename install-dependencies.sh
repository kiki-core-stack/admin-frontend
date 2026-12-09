#!/usr/bin/env bash

set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -P -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "${SCRIPT_DIR}"

. ./.env.development.local
export PNPM_CONFIG_REGISTRY

pnpm i
./modify-files-permissions.sh
