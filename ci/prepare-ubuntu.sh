#!/usr/bin/env bash
# Keep Ubuntu's signed packages; avoid the throttled Azure mirror on hosted runners.
set -euo pipefail
for source in /etc/apt/apt-mirrors.txt /etc/apt/sources.list /etc/apt/sources.list.d/ubuntu.sources; do
  if [[ -f "$source" ]]; then
    sudo sed -i 's@http://azure.archive.ubuntu.com/ubuntu@https://archive.ubuntu.com/ubuntu@g;s@https://azure.archive.ubuntu.com/ubuntu@https://archive.ubuntu.com/ubuntu@g' "$source"
  fi
done

# Playwright needs Ubuntu's signed packages, not Microsoft's extra SDK feed.
# A 403 from that unrelated feed otherwise aborts apt update before any test.
# Only disable dedicated Microsoft feeds on this disposable CI runner; retain
# Ubuntu sources and signature checking. Do not change application permissions.
for source in /etc/apt/sources.list.d/*.list /etc/apt/sources.list.d/*.sources; do
  if [[ -f "$source" ]] && grep -q 'packages.microsoft.com' "$source" && ! grep -q 'ubuntu.com' "$source"; then
    sudo mv "$source" "$source.stromscript-disabled"
  fi
done
