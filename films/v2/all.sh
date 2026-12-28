#!/bin/sh
# Renders the whole second batch: films/v2/all.sh <work folder>. Safe to stop and start again: finished pictures are kept.
set -e; D=$1; R=$(dirname "$0")/render.mjs; mkdir -p "$D/out/en"
film() { [ -f "$D/out/$2" ] || node "$R" film "$1" "$D" "$D/out/$2"; }
for s in estetica rehabilitacion implantes endodoncia periodoncia cirugia; do node "$R" plate "servicios&s=$s" "$D"; film "servicios&s=$s" $s.mp4; film "servicios&s=$s&l=en" en/$s.mp4; done
for v in "" "&v=1"; do n=marca; [ -n "$v" ] && n=marca-vertical; node "$R" plate "marca$v" "$D"; film "marca$v" $n.mp4
  mkdir -p "$D/$n-en"; for i in $(seq 491 702); do [ -f "$D/$n-en/$i.webp" ] || cp "$D/$n/$i.webp" "$D/$n-en/"; done # the 32 teeth carry no text
  node "$R" plate "marca$v&l=en" "$D"; film "marca$v&l=en" en/$n.mp4; done
