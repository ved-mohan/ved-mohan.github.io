-- Pixel sprites for the vedm.dev swap game. Run:
--   /Applications/Aseprite.app/Contents/MacOS/aseprite -b --script make_sprites.lua
-- Writes <name>.aseprite (editable source) and <name>.png next to this script.
-- Edit the grids below (or open the .aseprite files directly) and re-run tools/sprites_to_js.py.
local dir = app.fs.filePath(debug.getinfo(1, "S").source:sub(2))

local P = {
  ["o"] = {37, 37, 45},    -- outline
  ["k"] = {27, 27, 32},    -- tire
  ["g"] = {154, 154, 154}, -- rim
  ["l"] = {90, 90, 96},    -- landing gear / drawbar
  -- 53' trailer (slate)
  ["b"] = {150, 190, 228}, ["B"] = {92, 142, 196}, ["d"] = {64, 104, 148},
  -- 28' twins (ochre)
  ["y"] = {214, 161, 94}, ["Y"] = {185, 122, 51}, ["e"] = {142, 92, 34},
  -- tractor (site accent purple)
  ["q"] = {141, 125, 176}, ["P"] = {107, 91, 140}, ["p"] = {79, 66, 104}, ["w"] = {207, 224, 238},
  -- avatars: Z/z are placeholders the game recolours per zone (hat and body)
  ["Z"] = {255, 0, 255}, ["z"] = {170, 0, 170}, ["F"] = {242, 221, 196}, ["t"] = {110, 198, 255}, ["m"] = {150, 62, 48}, ["r"] = {242, 160, 150}, ["G"] = {255, 210, 74}, ["h"] = {196, 150, 40}, ["K"] = {154, 150, 162}, ["H"] = {122, 82, 48}, ["j"] = {201, 164, 106}, ["n"] = {44, 40, 56}, ["c"] = {30, 27, 38}, ["u"] = {84, 58, 42}, ["f"] = {201, 164, 106}, ["E"] = {236, 236, 214}, ["M"] = {46, 42, 56}, ["s"] = {58, 54, 70}, ["S"] = {96, 92, 108},
  -- depot
  ["R"] = {138, 133, 120}, ["W"] = {236, 232, 222}, ["D"] = {155, 150, 138},
}

local SPRITES = {
  trailer53 = {
    ".oooooooooooooooooooooooooo.",
    "obbbbbbbbbbbbbbbbbbbbbbbbbbo",
    "oBBBBBBBBBBBBBBBBBBBBBBBBBBo",
    "oBBBBBBBBBBBBBBBBBBBBBBBBBBo",
    "oBBBBBBBBBBBBBBBBBBBBBBBBBBo",
    "oBBBBBBBBBBBBBBBBBBBBBBBBBBo",
    "oddddddddddddddddddddddddddo",
    ".oooooooooooooooooooooooooo.",
    "..kkk.kkk...........l.......",
    "..kgk.kgk...........l.......",
    "..kkk.kkk..........lll......",
  },
  twins28 = {
    ".oooooooooo.....oooooooooo..",
    "oyyyyyyyyyyo...oyyyyyyyyyyo.",
    "oYYYYYYYYYYo...oYYYYYYYYYYo.",
    "oYYYYYYYYYYo...oYYYYYYYYYYo.",
    "oYYYYYYYYYYo...oYYYYYYYYYYo.",
    "oYYYYYYYYYYo...oYYYYYYYYYYo.",
    "oeeeeeeeeeeo...oeeeeeeeeeeo.",
    ".oooooooooo.....oooooooooo..",
    "..kkk...kkklllll.kkk....l...",
    "..kgk...kgk......kgk....l...",
    "..kkk...kkk......kkk...lll..",
  },
  cab = {
    "...oooooo.......",
    "..oPPwwwPo......",
    "..oPPwwwwPo.....",
    "..oPPPPPPPoooo..",
    "oooPPPPPPPqqqqo.",
    "oPPPPPPPPPPPPPPo",
    "oppppppppppppppo",
    ".oooooooooooooo.",
    "..kkk.....kkk...",
    "..kgk.....kgk...",
    "..kkk.....kkk...",
  },
  order = {
    "..oooo..",
    ".oqPPqo.",
    "oWWWWWWo",
    "oWllllWo",
    "oWWWWWWo",
    "oWllllWo",
    "oWWWWWWo",
    "oWlllWWo",
    "oWWWWWWo",
    "oooooooo",
  },
  face_happy = {
    "ZZZZZZZZZZZZZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZKKEEEKKEEEKKZZ",
    "ZZKKEZEKKEZEKKZZ",
    "ZZKKKKKKKKKKKKZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKMKKKKKKMKZZZ",
    "ZZZKKMMMMMMKKZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZsssKKKKsssZZZ",
    "ZZssSSSSSSSSssZZ",
    "ZssssssssssssssZ",
  },
  face_ok = {
    "ZZZZZZZZZZZZZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZKKEEEKKEEEKKZZ",
    "ZZKKEZEKKEZEKKZZ",
    "ZZKKKKKKKKKKKKZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKMMMMMMKKZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZsssKKKKsssZZZ",
    "ZZssSSSSSSSSssZZ",
    "ZssssssssssssssZ",
  },
  face_sad = {
    "ZZZZZZZZZZZZZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZKKEEEKKEEEKKZZ",
    "ZZKKEZEKKEZEKKZZ",
    "ZZKKKKKKKKtKKKZZ",
    "ZZZKKKKKKKKKKZZZ",
    "ZZZKKMMMMMMKKZZZ",
    "ZZZKMKKKKKKMKZZZ",
    "ZZZZKKKKKKKKZZZZ",
    "ZZZZZKKKKKKZZZZZ",
    "ZZZsssKKKKsssZZZ",
    "ZZssSSSSSSSSssZZ",
    "ZssssssssssssssZ",
  },
  -- dispatcher looks, drawn over the face (transparent elsewhere)
  acc_west = {
    "....HHHHHHHH....",
    "...HHHHHHHHHH...",
    "...HHHHHHHHHH...",
    "...jjjjjjjjjj...",
    "HHHHHHHHHHHHHHHH",
    "H..............H",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  },
  acc_central = {
    "....nnnnnnnn....",
    "...n........n...",
    "..n..........n..",
    "..n..........n..",
    ".cc..........cc.",
    ".cc..........cc.",
    ".cc..........cc.",
    "..c.............",
    "..c.............",
    "...c............",
    "....G...........",
    "................",
    "................",
    "................",
    "................",
    "................",
  },
  acc_east = {
    "................",
    ".....uuuuuu.....",
    "....uuuuuuuu....",
    "...uuuuuuuuuu...",
    "...ffffffffff...",
    "...f...ff...f...",
    "...f...ff...f...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  },
  lock = {
    "..ggg..",
    ".g...g.",
    ".g...g.",
    "ooooooo",
    "oGGGGGo",
    "oGGoGGo",
    "ohhohho",
    "ooooooo",
  },
  depot = {
    ".....ooo.....",
    "...ooRRRoo...",
    ".ooRRRRRRRoo.",
    "oRRRRRRRRRRRo",
    "ooooooooooooo",
    "oWWWWWWWWWWWo",
    "oWDDDDDDDDWWo",
    "oWDlDlDlDDWWo",
    "oWDDDDDDDDWWo",
    "ooooooooooooo",
  },
}

-- Existing .aseprite files are hand-edited sources: never overwrite them unless run with
--   --script-param force=1
local force = app.params and app.params["force"] == "1"
for name, rows in pairs(SPRITES) do
  local w, h = #rows[1], #rows
  if app.fs.isFile(app.fs.joinPath(dir, name .. ".aseprite")) and not force then goto continue end
  local spr = Sprite(w, h, ColorMode.RGB)
  local img = spr.cels[1].image
  for y = 1, h do
    local row = rows[y]
    assert(#row == w, name .. " row " .. y .. " has width " .. #row .. ", expected " .. w)
    for x = 1, w do
      local c = P[row:sub(x, x)]
      if c then img:drawPixel(x - 1, y - 1, app.pixelColor.rgba(c[1], c[2], c[3], 255)) end
    end
  end
  spr:saveAs(app.fs.joinPath(dir, name .. ".aseprite"))
  spr:saveCopyAs(app.fs.joinPath(dir, name .. ".png"))
  spr:close()
  ::continue::
end
