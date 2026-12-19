#!/bin/sh
cd "$(dirname "$0")"
for i in 0 1 2 3; do
  [ -f seg_$i.mp4 ] && continue
  S=$((i*382)); N=955; [ $i -eq 3 ] && N=952
  ffmpeg -y -loglevel error -framerate 12 -start_number $S -i frames/f%05d.jpg -frames:v $N -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=1080:1920:flags=lanczos,format=yuv420p" -an -c:v libx264 -preset medium -crf 18 seg_$i.tmp.mp4 && mv seg_$i.tmp.mp4 seg_$i.mp4
  echo "seg $i done $(date +%T)" >> enc.log
done
echo ALLDONE >> enc.log
