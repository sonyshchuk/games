#!/bin/bash
# blender/shot.sh car out three,back [filter] [action:frame]
cd "$(dirname "$0")"; /Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 --python look.py -- $1.py /private/tmp/claude-501/s/206645542520/scratchpad/$2.png "$3" "$4" "$5" 2>&1 | grep -v "^Fra\|Saved\|^$\|addon\|quit\|hash\|Deprec\|w=bpy" | tail -${6:-12}
