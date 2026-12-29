#!/bin/sh
set -e
corepack enable
corepack pnpm i --frozen-lockfile
corepack pnpm run build
