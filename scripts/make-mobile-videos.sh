#!/usr/bin/env sh
# Makes the small copies of the background loops that phones and low-power devices play.
# Run it after `npm run media` whenever a video changes. Needs ffmpeg.
set -e
mkdir -p public/video/m
for f in public/video/*.mp4; do
  n=$(basename "$f")
  # the light-shaft overlay is skipped on phones, so it needs no small copy
  [ "$n" = "sunbeams.mp4" ] && continue
  ffmpeg -loglevel error -y -i "$f" -vf "scale=720:-2" -c:v libx264 -preset veryfast -crf 33 -pix_fmt yuv420p -an -movflags +faststart "public/video/m/$n"
done
echo "Small copies written to public/video/m"
