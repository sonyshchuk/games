#!/bin/bash
# blender/build.sh [part ...]: exports the parts (all of them without arguments) to blender/export, then compresses them for the game.
cd "$(dirname "$0")"; B=/Applications/Blender.app/Contents/MacOS/Blender; mkdir -p export tex; export EXPORT=1
run() { $B -b --factory-startup --python-exit-code 1 --python "$1" 2>&1 | grep "clips\|OVER\|!\|Error\|props\|TOTAL" ; }
for p in ${@:-mom dad solomiia pigs elders animals car world things stops home lviv}; do run $p.py & done; wait
