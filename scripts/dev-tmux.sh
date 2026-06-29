#!/usr/bin/env bash
# Runs the KiraFaraid dev server with auto-restart. Meant to be launched inside
# a tmux session so it survives SSH disconnects:
#   tmux new-session -d -s kirafaraid 'bash scripts/dev-tmux.sh'
#   tmux attach -t kirafaraid     # watch it    (Ctrl-b d to detach)
set -u
cd "$(dirname "$0")/.." || exit 1
LOG=".omc/dev.log"
mkdir -p .omc
echo "[dev-tmux] starting $(date)" | tee -a "$LOG"
while true; do
  npm run dev 2>&1 | tee -a "$LOG"
  echo "[dev-tmux] server exited ($(date)) — restarting in 2s" | tee -a "$LOG"
  sleep 2
done
