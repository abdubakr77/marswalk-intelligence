#!/usr/bin/env bash
# Checks the final render against EXPORT_SETTINGS.md.
# Usage: bash scripts/check_output.sh [out/marswalk-intelligence-60s.mp4]
set -euo pipefail
F="${1:-out/marswalk-intelligence-60s.mp4}"
echo "== streams (expected: h264 High 1920x1080 30/1 yuv420p; aac 48000 Hz stereo)"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels,bit_rate \
  -show_entries format=duration,bit_rate -of default=noprint_wrappers=1 "$F"
echo "== video frame count (expected 1800)"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$F"
echo "== fast-start (moov atom must come before mdat)"
python3 - "$F" <<'PY'
import struct, sys
with open(sys.argv[1], 'rb') as f:
    order = []
    while True:
        h = f.read(8)
        if len(h) < 8: break
        size, kind = struct.unpack('>I4s', h)
        if size == 1: size = struct.unpack('>Q', f.read(8))[0]; f.seek(size - 16, 1)
        else: f.seek(size - 8, 1)
        order.append(kind.decode('latin1'))
print(' '.join(order), '->', 'fast-start OK' if order.index('moov') < order.index('mdat') else 'moov AFTER mdat')
PY
echo "== loudness (expected about -16 LUFS integrated, true peak below -1.0 dBTP)"
ffmpeg -hide_banner -nostats -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):"
