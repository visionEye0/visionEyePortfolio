#!/usr/bin/env bash
# Renders resume.html to the PDF the portfolio's "Download résumé" button serves.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../public/Pranav-Krishna-Resume.pdf"
google-chrome --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf="$out" "file://$here/resume.html" 2>/dev/null
pdfinfo "$out" | grep -E '^Pages'
