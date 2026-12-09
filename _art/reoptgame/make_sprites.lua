-- Pixel sprites for the vedm.dev ReOpt-LLM toy ("ASK THE MODEL"). Run (Windows):
--   "C:\Program Files\Aseprite\Aseprite.exe" -b --script make_sprites.lua
-- Writes <name>.aseprite (editable source) and <name>.png next to this script, then run build.py.
-- Existing .aseprite files are hand-edited sources: only overwritten with --script-param force=1
local dir = app.fs.filePath(debug.getinfo(1, "S").source:sub(2))

local P = {
  o = {37, 37, 45},      -- outline
  k = {18, 16, 26},      -- screen black
  w = {242, 236, 223},   -- cream
  G = {154, 150, 162}, s = {96, 92, 108},              -- greys (deterministic parts)
  b = {127, 176, 240}, B = {63, 127, 216}, d = {42, 90, 168},   -- LLM agents: poster blue
  y = {255, 210, 74}, Y = {196, 150, 40},              -- yellow
  r = {255, 106, 85}, g = {99, 217, 119},              -- red / green
  F = {242, 221, 196}, H = {84, 58, 42},               -- skin / hair
  P = {107, 91, 140}, q = {141, 125, 176},             -- site purple
  O = {196, 135, 58},                                  -- ochre
  e = {255, 150, 160},                                 -- pencil eraser
}

local BOT = {
  "..oooooooooooo..",
  ".obbbbbbbbbbbbo.",
  ".oBBBBBBBBBBBBo.",
  ".oBwwkBBBBwwkBo.",
  ".oBwwkBBBBwwkBo.",
  ".oBBBBBBBBBBBBo.",
  ".oBBBkkkkkkBBBo.",
  ".oddddddddddddo.",
  "..oooooooooooo..",
  "...oBBBBBBBBo...",
  "..odddddddddo...",
}
local function bot(top) local t = {} for _, r in ipairs(top) do t[#t + 1] = r end for _, r in ipairs(BOT) do t[#t + 1] = r end t[#t] = "..oddddddddddo.." return t end

local SPRITES = {
  -- Agent 1: Patch Planner (pencil antenna)
  planner = bot({ ".......e........", ".......y........", ".......y........", "......oYo.......", "................" }),
  -- the registrar who sends the requests
  registrar = {
    ".....oooooo.....",
    "....oHHHHHHo....",
    "...oHHHHHHHHo...",
    "..oHHFFFFFFHHo..",
    "..oHFFFFFFFFHo..",
    "..oFokoFFokoFo..",
    "..oFFFFFFFFFFo..",
    "..oFFFFFFFFFFo..",
    "...oFFrrrrFFo...",
    "....oFFFFFFo....",
    ".....oFFFFo.....",
    "...ooPPPPPPoo...",
    "..oPPPwwwwPPPo..",
    ".oPPPPwwwwPPPPo.",
    ".oPPPPPwwPPPPPo.",
    ".oPPPPPPPPPPPPo.",
  },
  -- status icons (one colour; the page draws them in the text colour)
  icon_check = {
    "......w",
    ".....ww",
    "w...ww.",
    "ww.ww..",
    ".www...",
    "..w....",
  },
  icon_cross = {
    "ww...ww",
    ".ww.ww.",
    "..www..",
    ".ww.ww.",
    "ww...ww",
    ".......",
  },
}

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
