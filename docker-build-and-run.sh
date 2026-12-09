#!/usr/bin/env bash

set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -P -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "${SCRIPT_DIR}"

# Load environments
. ./.env.production.local

# Build and run
DOCKER_IMAGE_REF="${DOCKER_IMAGE_NAME:?must be set}:${DOCKER_IMAGE_TAG:-latest}"
docker build \
    -t "${DOCKER_IMAGE_REF}" \
    --build-arg "PNPM_CONFIG_REGISTRY=${PNPM_CONFIG_REGISTRY:?must be set}" \
    --pull \
    .

docker stop "${DOCKER_CONTAINER_NAME:?must be set}" || true
docker rm "${DOCKER_CONTAINER_NAME:?must be set}" || true
docker run \
    -d \
    -e NITRO_CLUSTER_WORKERS="${NITRO_CLUSTER_WORKERS:?must be set}" \
    -p "${DOCKER_CONTAINER_EXPOSE_HOST:?must be set}:${DOCKER_CONTAINER_EXPOSE_PORT:?must be set}:3000" \
    -v "${DOCKER_CONTAINER_STATIC_DIR_BIND_PATH:?must be set}:/static" \
    --name "${DOCKER_CONTAINER_NAME:?must be set}" \
    --restart=always \
    "${DOCKER_IMAGE_REF}"
