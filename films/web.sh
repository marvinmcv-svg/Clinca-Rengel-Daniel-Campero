#!/bin/sh
# Web copies and posters: films/web.sh <folder with finished mp4s> <output folder>
set -e; mkdir -p "$2"
poster() { case $1 in marca*) echo 12.6;; estetica) echo 5.6;; rehabilitacion) echo 5.2;; implantes) echo 5.2;; endodoncia) echo 5.4;; periodoncia) echo 5.4;; cirugia) echo 5;; como-llegar) echo 4.2;; salvar-un-diente) echo 2;; *) echo 3;; esac; }
for f in "$1"/*.mp4; do n=$(basename "$f" .mp4); case $n in marca) W=1920;; *) W=1080;; esac
  ffmpeg -v error -y -i "$f" -vf "scale=$W:-2:flags=lanczos" -c:v libx264 -preset slow -crf ${CRF:-24} -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2/$n.mp4"
  ffmpeg -v error -y -ss "$(poster "$n")" -i "$f" -frames:v 1 -vf "scale=$W:-2:flags=lanczos" -quality 82 "$2/$n.webp"
done
