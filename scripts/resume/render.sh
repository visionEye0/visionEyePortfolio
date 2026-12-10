#!/usr/bin/env bash
# Renders resume.html to the PDF the portfolio's "Download résumé" button serves.
# Fails if the resume no longer fits on one page or if any font is embedded as Type 3.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../../public/Pranav-Krishna-Resume.pdf"
google-chrome --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 \
  --print-to-pdf="$out" "file://$here/resume.html" 2>/dev/null

pages="$(pdfinfo "$out" | awk '/^Pages:/ {print $2}')"
if [ "$pages" != "1" ]; then
  echo "resume runs to $pages pages: trim content until it fits on one" >&2
  exit 1
fi
if pdffonts "$out" | grep -q "Type 3"; then
  echo "a font was embedded as Type 3, which ATS parsers can mangle" >&2
  exit 1
fi
echo "ok: 1 page, fonts:"
pdffonts "$out" | awk 'NR>2 {print "  " $1}'
