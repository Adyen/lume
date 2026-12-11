#!/usr/bin/env bash
set -euo pipefail

target="${1:-vue3}"
shift || true

if [[ "$target" != "vue2" && "$target" != "vue3" ]]; then
    echo "Usage: $0 <vue2|vue3> [--update-snapshots | playwright args...]" >&2
    exit 1
fi

repo_dir="$(cd -- "$(dirname "$0")/.." >/dev/null 2>&1 && pwd -P)"
worktree_id="$(printf '%s' "$repo_dir" | shasum -a 256 | cut -c1-12)"
container_name="lume-visual-tests-${worktree_id}"
playwright_image="${PLAYWRIGHT_IMAGE:-mcr.microsoft.com/playwright:v1.52.0-noble}"
pnpm_version="$(node -p "require('${repo_dir}/package.json').packageManager.split('@')[1]")"

ensure_container() {
    if docker ps -a --filter="name=^/${container_name}$" --filter "status=exited" -q | grep -q .; then
        docker start "$container_name" >/dev/null
    elif ! docker ps -a --filter="name=^/${container_name}$" --filter "status=running" -q | grep -q .; then
        mkdir -p "${repo_dir}/.pnpm-docker/node_modules"
        docker run -d \
            --name "$container_name" \
            --ipc=host \
            -v "${repo_dir}:${repo_dir}" \
            -v "${repo_dir}/.pnpm-docker/node_modules:${repo_dir}/node_modules" \
            -w "$repo_dir" \
            "$playwright_image" \
            sleep infinity >/dev/null

        docker exec -e CI=true -w "$repo_dir" "$container_name" bash -lc "
            npm i -g pnpm@${pnpm_version}
            pnpm config set store-dir ${repo_dir}/.pnpm-docker/.store
            pnpm install --frozen-lockfile
            pnpm --filter='./packages/vue3' exec playwright install chromium
        "
    fi
}

ensure_container

if [[ "${1:-}" == "--update-snapshots" ]]; then
    shift
    docker exec -e CI=true -e LUME_TEST_TYPE=visual -w "$repo_dir" "$container_name" \
        pnpm --filter="./packages/${target}" run e2e:ci:update "$@"
else
    docker exec -e CI=true -e LUME_TEST_TYPE="${LUME_TEST_TYPE:-all}" -w "$repo_dir" "$container_name" \
        pnpm --filter="./packages/${target}" run e2e:ci "$@"
fi
