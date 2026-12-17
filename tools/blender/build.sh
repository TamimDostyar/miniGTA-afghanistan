#!/bin/sh
set -e
"${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" -b --factory-startup -t 3 --python-exit-code 1 -P tools/blender/tailor.py
