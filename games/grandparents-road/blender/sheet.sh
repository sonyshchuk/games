#!/bin/bash
# blender/sheet.sh world out cols size [names] [view]
cd "$(dirname "$0")"; /Applications/Blender.app/Contents/MacOS/Blender -b --python-exit-code 1 --python kitsheet.py -- $1.py /private/tmp/claude-501/s/206645542520/scratchpad/$2.png $3 $4 "$5" ${6:-three} 2>&1 | grep "PROP\|Error\|line\|bad\|ngon"
