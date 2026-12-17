#!/usr/bin/env bash
set -euo pipefail

# Google Colab runner for "The Lost Train of Munnar" (Kundala Valley Railway)
# MODE=preview (default): runs all checks + renders the 5 key preview frames + 5-panel preview sheet
# MODE=audit: runs picture depth audit over the whole film (out/audit.jsonl)
# MODE=final: renders full 1080x1920 30fps MP4 with mixed audio

MODE="${MODE:-preview}"
echo "=== Kundala Valley Railway | Colab Runner (MODE=$MODE) ==="

# 1. System dependencies (Node 20, pnpm, Chrome/WebGL/ANGLE libs, ffmpeg)
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - >/dev/null
  sudo apt-get install -y nodejs >/dev/null
fi
if ! command -v pnpm >/dev/null 2>&1; then
  npm install -g pnpm >/dev/null
fi
sudo apt-get update -qq && sudo apt-get install -y -qq \
  ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \
  libgbm1 libasound2t64 libpango-1.0-0 libcairo2 \
  libgl1 libegl1 libgles2 libvulkan1 mesa-vulkan-drivers >/dev/null 2>&1 || true

# 2. Install JS dependencies
pnpm config set dangerously-allow-all-builds true >/dev/null 2>&1 || true
pnpm install --no-frozen-lockfile

# 3. Build cues & mixed audio track (-14 LUFS)
node tools/run-ts.mjs tools/dump_cues.ts
node tools/run-ts.mjs tools/camspeed.ts
python3 tools/mix.py .

# 4. Run geometry, overlap & acting checks
node tools/run-ts.mjs tools/cam_check.ts
node tools/run-ts.mjs tools/overlap_check.ts
node tools/run-ts.mjs tools/facecheck.ts

# 5. Bundle once
mkdir -p out/stills
BUNDLE_DIR="out/bundle"
npx remotion bundle src/index.ts --out-dir="$BUNDLE_DIR"

# 6. Auto-detect working WebGL renderer (prefer angle/egl on GPU, swangle on CPU)
GL_FLAG=""
CANDIDATES=("--gl=swangle" "--gl=angle" "--gl=angle-egl" "--gl=swiftshader")
if nvidia-smi >/dev/null 2>&1; then
  CANDIDATES=("--gl=angle" "--gl=angle-egl" "--gl=swangle" "--gl=swiftshader")
fi

for cand in "${CANDIDATES[@]}"; do
  echo "Testing WebGL renderer: $cand"
  if npx remotion still "$BUNDLE_DIR" Film "out/stills/p_probe.jpg" --frame=95 "$cand" --image-format=jpeg --jpeg-quality=92 >/dev/null 2>&1; then
    GL_FLAG="$cand"
    echo "WebGL renderer working: $GL_FLAG"
    break
  fi
done

if [ -z "$GL_FLAG" ]; then
  echo "ERROR: No working WebGL renderer found. Running verbose check:"
  npx remotion still "$BUNDLE_DIR" Film "out/stills/p_probe.jpg" --frame=95 --gl=swangle --log=verbose
  exit 1
fi

if [ "$MODE" = "preview" ]; then
  # 5 key preview frames from the final timeline:
  #   1. f95   (3.17s)  S1 Drone aerial over Munnar tea valley & buried rail
  #   2. f710  (23.67s) S4 1902 Bullock-drawn Ewing monorail on mountain cart road
  #   3. f960  (32.00s) S5 Ewing system wheel mechanism close-up (small rail wheel + big road wheel)
  #   4. f1310 (43.67s) S7 1908 Steam narrow-gauge locomotive crossing river bridge
  #   5. f1785 (59.50s) S9 1924 Great Flood of '99 storm & landslide hitting bridge
  FRAMES=(95 710 960 1310 1785)
  LABELS=("1_S1_DroneTeaValley_f95" "2_S4_BullockMonorail_f710" "3_S5_EwingWheels_f960" "4_S7_1908SteamBridge_f1310" "5_S9_1924FloodSlide_f1785")
  for i in "${!FRAMES[@]}"; do
    f="${FRAMES[$i]}"
    lbl="${LABELS[$i]}"
    echo "Rendering preview frame $((i+1))/5: $lbl..."
    if [ "$f" = "95" ] && [ -f "out/stills/p_probe.jpg" ]; then
      cp "out/stills/p_probe.jpg" "out/stills/preview_${lbl}.jpg"
    else
      npx remotion still "$BUNDLE_DIR" Film "out/stills/preview_${lbl}.jpg" --frame="$f" "$GL_FLAG" --image-format=jpeg --jpeg-quality=92
    fi
  done

  python3 - <<'PY'
import glob, os
from PIL import Image, ImageDraw
files = sorted(glob.glob("out/stills/preview_*.jpg"))
cols, rows = 5, 1
tw, th = 540, 960
sheet = Image.new("RGB", (cols * tw, rows * th), (16, 20, 28))
draw = ImageDraw.Draw(sheet)
for idx, fp in enumerate(files[:5]):
    im = Image.open(fp).resize((tw, th), Image.Resampling.LANCZOS)
    x = idx * tw
    sheet.paste(im, (x, 0))
    label = os.path.basename(fp).replace("preview_", "").replace(".jpg", "")
    draw.rectangle([x + 12, 12, x + 360, 46], fill=(0, 0, 0))
    draw.text((x + 20, 22), label, fill=(255, 255, 255))
sheet.save("out/preview_5_sheet.jpg", quality=92)
print("Saved out/preview_5_sheet.jpg")
PY
  echo "5 PREVIEW FRAMES READY: out/preview_5_sheet.jpg & out/stills/preview_*.jpg"

elif [ "$MODE" = "audit" ]; then
  GL="${GL_FLAG#--gl=}" COMP=Film node tools/audit.mjs 0 2280
  echo "AUDIT COMPLETE: out/audit.jsonl"

else
  OUT_MP4="out/KundalaValley_Railway_v1.mp4"
  npx remotion render "$BUNDLE_DIR" Film "$OUT_MP4" "$GL_FLAG" --crf=17 --codec=h264 --audio-codec=aac --audio-bitrate=256k
  ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name -of default=noprint_wrappers=1 "$OUT_MP4"
  ffmpeg -nostats -i "$OUT_MP4" -af ebur128=peak=true -f null - 2>&1 | tail -n 12
  echo "FINAL RENDER READY: $OUT_MP4"
fi
