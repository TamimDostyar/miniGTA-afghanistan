#!/bin/sh
set -eu
clip(){
 ffmpeg -loglevel error -y -ss "$2" -i "$1" -t "$3" -map_metadata -1 -af "highpass=f=83,loudnorm=I=-18:TP=-2:LRA=8,afade=t=in:d=0.02,afade=t=out:st=$(awk -v a="$3" 'BEGIN {print a-.075}'):d=0.075" -ar 44100 -ac 1 -b:a 128k "public/audio/$4.mp3"
}
clip 'tools/recordings/Can’t you see?.m4a' 1.5 1.22 bump
clip tools/recordings/come_over.m4a 0.53 3.22 twice
clip tools/recordings/salaam_o_beyadar.m4a 0.83 2.3 greeting
clip tools/recordings/Taxi-asking-for-downtown.m4a 0.95 3.88 taxi
clip tools/assets/horn.ogg 0.245 0.98 horn
clip tools/assets/horn.ogg 5.95 1.89 impatient
clip tools/assets/engine.ogg 14.89 1.85 ignition
clip tools/assets/engine.ogg 17.5 2.93 idle
clip tools/assets/engine.ogg 11.29 1.44 door
clip tools/assets/metal.ogg 0.76 0.94 crash
clip tools/assets/metal.ogg 1.72 1.58 spill
ffmpeg -loglevel error -y -i tools/assets/market.ogg -filter_complex '[0]highpass=f=205,lowpass=f=2500,asplit=4[a][b][c][d];[a]atrim=0:14,asetpts=PTS-STARTPTS[a1];[b]atrim=37:51,asetpts=PTS-STARTPTS[b1];[c]atrim=57:71,asetpts=PTS-STARTPTS[c1];[d]atrim=87:101,asetpts=PTS-STARTPTS[d1];[a1][b1][c1][d1]amix=inputs=4,loudnorm=I=-20:TP=-3:LRA=5,afade=t=in:d=0.3,afade=t=out:st=13.6:d=0.4' -ar 44100 -b:a 160k public/audio/market.mp3
