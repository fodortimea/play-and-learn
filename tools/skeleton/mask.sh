#!/bin/bash
# Step 2 of the skeleton-art skill: BODY and BONES masks from a skeletal diagram
# (light bones inside a dark body outline, white background).
# usage: mask.sh <creature-id> <source.png> <crop WxH+X+Y> [flop]
#   crop = the side view only (no other views); flop = mirror so the head faces left.
# writes $SKELETON_WORK/<id>/body.png and bones.png (white = inside), same size.
set -euo pipefail
ID=$1; SRC=$2; CROP=$3; FLOP=${4:-}
W=${SKELETON_WORK:-/private/tmp/skeleton-work}/$ID
mkdir -p "$W"; cd "$W"
MIN=${MIN_BLOB:-100000}   # px: blobs below this (labels, scale bars) vanish, holes below it are filled
magick "$SRC" -crop "$CROP" +repage ${FLOP:+-flop} -colorspace Gray -threshold 50% light.png
# body = dark ink closed by 3 px, tiny blobs removed and enclosed holes (the light bones) filled
magick light.png -negate -morphology Close Disk:3 -define connected-components:area-threshold=$MIN \
  -define connected-components:mean-color=true -connected-components 8 -threshold 50% body.png
# bones = light pixels inside the body; only specks under 20 px are dropped (real bones are ~120 px)
magick light.png body.png -compose multiply -composite -define connected-components:area-threshold=20 \
  -define connected-components:mean-color=true -connected-components 8 -threshold 50% bones.png
magick identify body.png bones.png
