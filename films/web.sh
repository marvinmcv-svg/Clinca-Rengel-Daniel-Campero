#!/bin/sh
# Web copies and posters: films/web.sh <folder with finished mp4s> <output folder>
set -e; mkdir -p "$2"
poster() { case $1 in marca*) echo 12.6;; estetica) echo 2.6;; rehabilitacion) echo 4.4;; implantes) echo 4.2;; endodoncia) echo 3;; periodoncia) echo 3;; *) echo 3;; esac; }
for f in "$1"/*.mp4; do n=$(basename "$f" .mp4); case $n in marca) W=1600;; marca-vertical) W=720;; *) W=864;; esac
  ffmpeg -v error -y -i "$f" -vf "scale=$W:-2:flags=lanczos" -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2/$n.mp4"
  ffmpeg -v error -y -ss "$(poster "$n")" -i "$f" -frames:v 1 -vf "scale=$W:-2:flags=lanczos" -quality 80 "$2/$n.webp"
done
