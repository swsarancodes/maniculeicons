#!/bin/sh
# Tile the rendered stills (sorted by time) into one contact sheet: video/out/sheet.png
cd "$(dirname "$0")/out/stills" || exit 1
ls t*.png | sort -t t -k2 -g | awk '{print "file \x27" $0 "\x27"}' > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -vf "scale=640:-1,tile=${1:-3}x${2:-2}:padding=6:color=0x333333" -frames:v 1 ../sheet.png
