#!/bin/zsh
# After editing any .aseprite file here: export every sprite to PNG, rebuild the game data and the local preview.
# Zone colour: paint with pure magenta #FF00FF (tile, pupils...) and it becomes each zone's colour in the game.
set -e
cd "$(dirname "$0")"
ASE=/Applications/Aseprite.app/Contents/MacOS/aseprite
for f in *.aseprite; do "$ASE" -b "$f" --save-as "${f%.aseprite}.png"; done
cd ../..
/opt/anaconda3/bin/python _art/swapgame/build.py _art/swapgame/us-states.geojson | tail -1
python3 -c "import _build_preview as b; b.build()" > /dev/null && rm -rf __pycache__
echo "rebuilt: reload http://127.0.0.1:8771/research/"
